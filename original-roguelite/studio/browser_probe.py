"""Offline browser delivery probe; not a game design or hardware oracle."""
from hashlib import sha256
from pathlib import Path
from time import monotonic


def probe(file, exercise, *, scenario_id, executable=None, viewport=(1280, 720), screenshot=None, mode="file"):
    """Exercise actual user inputs via a project-owned callback with assertions.

    The callback must return a nonempty observation dictionary. It is responsible
    for semantic assertions, not allowed to substitute synthetic state injection.
    No installs, network access, or writes to the artifact are performed here.
    """
    from playwright.sync_api import sync_playwright
    file = Path(file).resolve(strict=True)
    if not file.is_file() or file.suffix.lower() != '.html':
        raise ValueError('expected existing HTML artifact')
    if not callable(exercise) or not isinstance(scenario_id, str) or not scenario_id.strip():
        raise ValueError('explicit scenario and callback required')
    if screenshot and Path(screenshot).resolve() == file:
        raise ValueError('screenshot must not overwrite artifact')
    if mode not in ('file', 'memory'):
        raise ValueError('unknown loading mode')
    payload = file.read_bytes()
    digest = sha256(payload).hexdigest()
    origin = file.as_uri() if mode == 'file' else 'about:blank'
    report = dict(schema=1, scope='offline_browser_scenario', scenario=scenario_id, loading_mode=mode,
                  file_open='NOT_TESTED',
                  artifact=file.name, sha256=digest, viewport=list(viewport),
                  network=[], errors=[], observations={}, status='NOT_TESTED',
                  hardware_performance='NOT_TESTED', owner_acceptance='NOT_TESTED')
    start = monotonic()
    try:
        with sync_playwright() as p:
            opts = dict(headless=True)
            if executable:
                opts['executable_path'] = executable
            browser = p.chromium.launch(**opts)
            try:
                report['browser'] = browser.version
                context = browser.new_context(offline=True, service_workers='block',
                    viewport={'width': viewport[0], 'height': viewport[1]}, device_scale_factor=1)
                page = context.new_page()
                page.set_default_timeout(5000)
                def request(req):
                    # Offline single-file contract: no sibling files, HTTP or other external resources.
                    url = req.url
                    if url != origin and not url.startswith(('data:', 'blob:', 'about:')):
                        report['network'].append(url)
                context.on('request', request)
                page.on('pageerror', lambda err: report['errors'].append('pageerror: ' + str(err)))
                page.on('console', lambda msg: report['errors'].append('console: ' + msg.text)
                        if msg.type == 'error' else None)
                context.on('page', lambda other: report['errors'].append('unexpected extra page'))
                # Abort external loads even if network configuration changes.
                def route_request(route):
                    url = route.request.url
                    if url == origin or url.startswith(('data:', 'blob:', 'about:')):
                        route.continue_()
                    else:
                        route.abort()
                context.route('**/*', route_request)
                if mode == 'memory':
                    page.set_content(payload.decode('utf-8'), wait_until='load')
                else:
                    page.goto(origin, wait_until='load')
                    report['file_open'] = 'OBSERVED'
                observations = exercise(page)
                if not isinstance(observations, dict) or not observations:
                    raise AssertionError('scenario returned no observations')
                report['observations'] = observations
                # Drain browser events; semantic assertions must wait on conditions, not this grace period.
                page.wait_for_timeout(100)
                if screenshot:
                    page.screenshot(path=str(screenshot))
                context.close()
            finally:
                browser.close()
    except Exception as exc:
        report['errors'].append(type(exc).__name__ + ': ' + str(exc))
        if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(exc) and report['file_open'] == 'NOT_TESTED':
            report['status'] = 'BLOCKED' 
    if sha256(file.read_bytes()).hexdigest() != digest:
        report['errors'].append('artifact changed during probe')
    report['elapsed_s'] = round(monotonic() - start, 3)
    if report['status'] != 'BLOCKED':
        report['status'] = 'PASS_IN_SCOPE' if not report['errors'] and not report['network'] else 'FAIL'
    return report
