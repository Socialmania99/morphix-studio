"""Controlled Chromium UI and stylesheet fixture; Chrome extension APIs mocked."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':420,'height':580}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'src/options.html').read_text().split('<script src=')[0]+'</body></html>');page.add_style_tag(path=str(root/'src/ui.css'));page.add_style_tag(path=str(root/'src/dashboard.css'))
 page.evaluate('''globalThis.data={state:{version:1,global:{},sites:{},paused:false}};let registered=[];globalThis.chrome={storage:{local:{get:async()=>data,set:async x=>Object.assign(data,x)}},tabs:{query:async()=>[{id:1,url:'https://example.com'}],sendMessage:async()=>({ok:true}),reload:async()=>{}},permissions:{contains:async()=>!!registered.length,request:async()=>true},scripting:{getRegisteredContentScripts:async()=>registered,registerContentScripts:async x=>{registered=x},unregisterContentScripts:async()=>{registered=[]},executeScript:async()=>[]},runtime:{openOptionsPage:()=>{}}};''')
 for f in ['core.js','target.js','popup.js','inspector.js']:page.add_script_tag(path=str(root/'src'/f))
 page.wait_for_function("!document.querySelector('#apply').disabled")
 page.locator('#tab-style').click();assert page.locator('#font option').count()==184
 page.locator('#fontSearch').fill('jetbrains');assert page.locator('#font option').count()==5
 page.locator('#font').select_option('JetBrains Mono');assert 'JetBrains Mono' in page.locator('#fontPreview').evaluate('e=>e.style.fontFamily')
 page.locator('#fontSearch').fill('no match');assert page.locator('#font').input_value()=='JetBrains Mono'
 page.locator('#theme').select_option('dark');page.locator('#strength').select_option('force');page.locator('#gradient').check();assert page.locator('#gradientControls').is_visible()
 page.locator('#gradientHex').fill('#112233');assert page.locator('#gradientStart').input_value()=='#112233'
 page.locator('#stopEnd').click();page.locator('#gradientHex').fill('#445566');assert page.locator('#gradientEnd').input_value()=='#445566'
 page.locator('#gradientAngle').fill('72');assert '72deg' in page.locator('#gradientPreview').evaluate('e=>e.style.background')
 page.locator('#apply').click();page.wait_for_function("data.state.sites['example.com']?.gradientEnd==='#445566'")
 saved=page.evaluate("data.state.sites['example.com']");assert saved['font']=='JetBrains Mono' and saved['gradientAngle']==72 and saved['gradientStart']=='#112233'
 page.locator('#scope').evaluate("e=>{e.value='global';e.dispatchEvent(new Event('change'))}");page.locator('#scope').evaluate("e=>{e.value='site';e.dispatchEvent(new Event('change'))}");assert page.locator('#font').input_value()=='JetBrains Mono';assert page.locator('#gradientEnd').input_value()=='#445566'
 for mode in ['light','dark']:
  page.evaluate('(mode)=>document.documentElement.dataset.ui=mode',mode);assert page.locator('#gradientControls').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert page.locator('main').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
 page.locator('#gradientHue').fill('180');assert page.locator('#gradientEnd').input_value()!='#445566'
 page.locator('#gradientSwatches button').nth(2).click();assert page.locator('#gradientEnd').input_value()=='#ee2233'
 page.locator('#gradientValue').fill('50');assert page.locator('#gradientEnd').input_value()!='#ee2233'
 page.locator('#gradientReset').click();assert page.locator('#gradientStart').input_value()=='#17191d' and page.locator('#gradientEnd').input_value()=='#3939b3'
 # actual CSS rendering in a separate document, not just string checks
 css=page.evaluate('(p)=>WM.css(p)',saved);fixture=b.new_page();fixture.set_content('<main><p style="font-family:Arial!important">Sample</p></main>');style=fixture.add_style_tag(content=css);assert 'linear-gradient(72deg' in fixture.locator('html').evaluate('e=>getComputedStyle(e).backgroundImage')
 # Fixture author-origin CSS cannot beat inline !important; verify normal stylesheet cascade.
 fixture.locator('p').evaluate("e=>e.removeAttribute('style')");assert 'JetBrains Mono' in fixture.locator('p').evaluate('e=>getComputedStyle(e).fontFamily');style.evaluate('e=>e.remove()');assert fixture.locator('html').evaluate('e=>getComputedStyle(e).backgroundImage')=='none'
 assert not errors,errors
 print('PASS: 184 choices, search, font preview, both gradient stops, angle, save/reopen scope, light/dark overflow, colour bar, presets, brightness, reset, CSS rendering and removal (mocked APIs)');b.close()
