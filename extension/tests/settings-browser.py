"""Controlled settings page and opt-out/explicit manual override checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':375,'height':720});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content((root/'src/options.html').read_text().split('<script src=')[0]+'</body></html>');page.add_style_tag(path=str(root/'src/ui.css'));page.add_style_tag(path=str(root/'src/dashboard.css'))
 page.evaluate('''globalThis.data={state:{version:1,global:{},sites:{'example.com':{theme:'dark'}},paused:false},uiTheme:'dark'};globalThis.chrome={storage:{local:{get:async()=>data,set:async x=>Object.assign(data,x)}}};''')
 page.evaluate("document.querySelector('#content').hidden=true;document.querySelector('#profilesTab').hidden=false");
 for f in ['core.js','options.js']:page.add_script_tag(path=str(root/'src'/f))
 page.wait_for_function("document.querySelector('#profiles').textContent.includes('example.com')");assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('#profiles button').click();page.wait_for_function("!data.state.sites['example.com']")
 page.locator('#file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{not-json'});page.wait_for_function("document.querySelector('#backupMessage').textContent!=='Profile deleted.'");assert page.evaluate('Object.keys(data.state.sites).length===0')
 backup={'version':1,'global':{'theme':'dark'},'sites':{'example.com':{'size':140}},'paused':False}
 page.locator('#file').set_input_files({'name':'valid.json','mimeType':'application/json','buffer':json.dumps(backup).encode()});page.wait_for_function("data.state.sites['example.com']?.size===140");assert 'Backup imported' in page.locator('#backupMessage').inner_text()
 with page.expect_download() as download:page.locator('#export').click()
 assert download.value.suggested_filename=='webmorph-backup.json'
 page.locator('#clear').click();page.wait_for_function('data.state.paused&&Object.keys(data.state.sites).length===0');assert not errors,errors
 # Actual page controller logic with an opted-out origin and mocked privileged APIs.
 other=browser.new_page();other.set_content('<p>Content</p>');other.add_script_tag(path=str(root/'src/core.js'))
 other.evaluate('''globalThis.sent=[];globalThis.testState={global:{theme:'dark'}};globalThis.chrome={runtime:{id:'test',sendMessage:async m=>{sent.push(m);return {ok:true}},onMessage:{addListener(fn){globalThis.refreshHandler=fn}}},storage:{local:{get:async()=>({state:testState,autoOptOuts:{[location.protocol+'//'+location.hostname+'/*']:true}})},onChanged:{addListener(){}}}}''')
 other.add_script_tag(path=str(root/'src/content.js'));other.wait_for_function('sent.some(m=>m.suspend===true)');assert other.evaluate('sent.every(m=>m.suspend===true)')
 other.evaluate("new Promise(r=>refreshHandler({type:'wm-refresh',force:true},{id:'test'},r))");assert other.evaluate('sent.some(m=>m.force===true&&!m.suspend)')
 print('PASS: options layout, deletion, invalid/valid backup import, export, clear, site opt-out and explicit manual override')
 browser.close()
