"""Real browser input checks for the isolated gameplay hypothesis, not ASTRA combat."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect
from browser_probe import probe

ARTIFACT = Path(__file__).parent / 'labs' / 'ASTRA_Gameplay_Lab.html'


def exercise(page):
    expect(page.locator('#moves')).to_have_text('剩余行动 4/4')
    expect(page.locator('#mark')).to_be_disabled()
    for i in range(4):
        page.locator(f'[data-i="{i}"]').click()
    expect(page.locator('#score')).to_have_text('消灭 4/6')
    page.locator('#b').click()
    page.locator('#mark').click()
    page.locator('[data-i="0"]').click()
    expect(page.locator('#link')).to_be_disabled()
    page.keyboard.press('q')
    expect(page.locator('#moves')).to_have_text('剩余行动 3/4')
    page.locator('[data-i="0"]').click()
    expect(page.locator('#moves')).to_have_text('剩余行动 3/4')
    page.locator('[data-i="1"]').click()
    page.keyboard.press('q')
    expect(page.locator('#score')).to_have_text('消灭 5/6')
    page.locator('#attack').click()
    page.locator('[data-i="5"]').click()
    expect(page.locator('#score')).to_have_text('消灭 6/6')
    expect(page.locator('#compare')).to_contain_text('A 4 / B 6')
    page.locator('#scene').select_option('1')
    page.locator('#mark').click()
    for i in range(3):
        page.locator(f'[data-i="{i}"]').click()
    page.locator('#link').click()
    expect(page.locator('#score')).to_have_text('消灭 6/6')
    page.locator('#reset').click()
    expect(page.locator('#moves')).to_have_text('剩余行动 4/4')
    expect(page.locator('#score')).to_have_text('消灭 0/6')
    page.locator('#scene').select_option('2')
    page.locator('#mark').click()
    page.locator('[data-i="0"]').click()
    page.locator('[data-i="1"]').click()
    page.locator('#link').click()
    page.locator('#attack').click()
    page.locator('[data-i="2"]').click()
    expect(page.locator('#score')).to_have_text('消灭 3/5')
    maxima = page.evaluate('scenes.map(p=>[optimum(p,false),optimum(p,true)])')
    assert maxima == [[4,6],[4,6],[4,4]], maxima
    return dict(control=4, line=6, triangle=6, sparse_bad_link=3,
                maxima=maxima, invalid_link_and_duplicate_preserve_budget=True,
                restart=True)


if __name__ == '__main__':
    report = probe(ARTIFACT, exercise, scenario_id='gameplay-lab-ab',
                   executable=os.getenv('CHROMIUM_PATH'), mode=os.getenv('LAB_MODE', 'memory'))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(0 if report['status'] == 'PASS_IN_SCOPE' else 1)
