"""ASTRA-specific scenario for the Studio browser probe. Not a full-run test."""
import argparse
import json
import sys
from pathlib import Path
from playwright.sync_api import expect

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'studio'))
from browser_probe import probe


def exercise(page):
    expect(page.locator('#start-screen')).to_be_visible()
    page.locator('#start-button').click()
    expect(page.locator('#hud')).to_be_visible()
    expect(page.locator('#start-screen')).to_be_hidden()
    timer = page.locator('#timer')
    page.wait_for_function("document.querySelector('#timer').textContent !== '00:00'")
    page.keyboard.press('F3')
    expect(page.locator('#debug-stats')).to_be_visible()
    stats = page.locator('#debug-stats').inner_text()
    assert 'CALLS' in stats and 'TRI' in stats, stats
    page.keyboard.press('Escape')
    expect(page.locator('#pause-screen')).to_be_visible()
    paused_at = timer.inner_text()
    page.wait_for_timeout(1250)
    assert timer.inner_text() == paused_at, 'displayed simulation clock advanced during pause'
    page.locator('#resume-button').click()
    expect(page.locator('#pause-screen')).to_be_hidden()
    page.wait_for_function("(previous) => document.querySelector('#timer').textContent !== previous", arg=paused_at)
    return dict(start='observed', clock_progress='observed', pause_clock_stable='observed',
                resume_clock_progress='observed', renderer_stats_text=stats,
                movement_effect='NOT_TESTED', full_run='NOT_TESTED', art='NOT_TESTED')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('artifact', type=Path)
    parser.add_argument('--chromium')
    parser.add_argument('--screenshot')
    parser.add_argument('--mode', choices=['file', 'memory'], default='file')
    args = parser.parse_args()
    report = probe(args.artifact, exercise, scenario_id='astra-start-clock-pause-resume',
                   executable=args.chromium, screenshot=args.screenshot, mode=args.mode,
                   viewport=(1440, 900))
    print(json.dumps(report, indent=2))
    sys.exit(0 if report['status'] == 'PASS_IN_SCOPE' else 1)
