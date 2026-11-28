import os
import tempfile
import unittest
from pathlib import Path
from playwright.sync_api import expect
from browser_probe import probe

# Deliberately tiny non-combat puzzle, NOT a new owner game or an ASTRA test.
FIXTURE = '''<!doctype html><meta charset=utf-8><link rel=icon href="data:,"><title>Switch puzzle</title>
<button id=start>Start</button><button id=reset>Restart</button><output id=state>ready</output>
<script>let pos=0,active=false;const s=document.querySelector('#state');
function begin(){pos=0;active=true;s.textContent='0/3'}
document.querySelector('#start').onclick=begin;document.querySelector('#reset').onclick=begin;
addEventListener('keydown',e=>{if(!active)return;if(e.key==='ArrowRight')pos++;else if(e.key==='ArrowLeft')pos=Math.max(0,pos-1);else return;
if(pos===3){active=false;s.textContent='won'}else{s.textContent=pos+'/3'}});</script>'''

def play(page):
    state=page.locator('#state')
    expect(state).to_have_text('ready')
    page.locator('#start').click(); expect(state).to_have_text('0/3')
    page.keyboard.press('ArrowLeft'); expect(state).to_have_text('0/3')
    for value in ('1/3','2/3','won'):
        page.keyboard.press('ArrowRight'); expect(state).to_have_text(value)
    page.keyboard.press('ArrowRight'); expect(state).to_have_text('won')
    page.locator('#reset').click(); expect(state).to_have_text('0/3')
    return {'win':'observed','restart':'observed','negative_boundary':'observed'}

class BrowserProbeTest(unittest.TestCase):
    def run_fixture(self, html, exercise=play):
        with tempfile.TemporaryDirectory() as td:
            path=Path(td)/'trial.html'; path.write_text(html,encoding='utf-8')
            return probe(path,exercise,scenario_id='switch-puzzle',executable=os.getenv('CHROMIUM_PATH'),mode='memory')
    def test_actual_input_win_restart(self):
        report=self.run_fixture(FIXTURE)
        self.assertEqual(report['status'],'PASS_IN_SCOPE',report)
        self.assertEqual(report['owner_acceptance'],'NOT_TESTED')
        self.assertEqual(report['file_open'],'NOT_TESTED')
        self.assertEqual(report['hardware_performance'],'NOT_TESTED')
    def test_incorrect_game_logic_fails(self):
        report=self.run_fixture(FIXTURE.replace('pos===3','pos===4'))
        self.assertEqual(report['status'],'FAIL',report)
        self.assertTrue(any('won' in e for e in report['errors']),report)
    def test_external_resource_fails(self):
        report=self.run_fixture(FIXTURE+'<img src="https://example.invalid/asset.png">')
        self.assertEqual(report['status'],'FAIL',report)
        self.assertTrue(report['network'],report)
    def test_runtime_error_fails(self):
        report=self.run_fixture(FIXTURE+'<script>throw Error("injected failure")</script>')
        self.assertEqual(report['status'],'FAIL',report)
        self.assertTrue(any('injected failure' in e for e in report['errors']),report)
    def test_empty_observation_fails(self):
        report=self.run_fixture(FIXTURE,lambda p:{})
        self.assertEqual(report['status'],'FAIL',report)

if __name__=='__main__': unittest.main()
