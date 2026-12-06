"""Browser fixtures for broad automation, site opt-out, UI overflow and settings actions.
These use mocked extension APIs. Native Chrome permission and startup are separate.
"""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':440,'height':580});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'src/options.html').read_text().split('<script src=')[0]+'</body></html>');page.add_style_tag(path=str(root/'src/ui.css'));page.add_style_tag(path=str(root/'src/dashboard.css'));page.locator('.logo').evaluate('(e,src)=>e.src=src','data:image/png;base64,'+base64.b64encode((root/'icons/48.png').read_bytes()).decode())
 page.evaluate('''globalThis.data={state:{version:1,global:{},sites:{},paused:false}};globalThis.regs=[];globalThis.requests=[];globalThis.allowed=true;globalThis.permission=false;globalThis.chrome={storage:{local:{get:async()=>data,set:async x=>Object.assign(data,x)}},tabs:{query:async()=>[{id:1,url:'https://example.com'}],sendMessage:async()=>({ok:true}),reload:async()=>{}},permissions:{contains:async()=>permission,request:async x=>{requests.push(x);if(allowed)permission=true;return allowed;}},scripting:{getRegisteredContentScripts:async x=>regs.filter(r=>!x?.ids||x.ids.includes(r.id)),registerContentScripts:async x=>{for(const r of x){if(regs.some(s=>s.id===r.id))throw Error('duplicate registration');regs.push(r);}},unregisterContentScripts:async x=>{regs=regs.filter(r=>!x.ids.includes(r.id));},updateContentScripts:async x=>{for(const r of x)Object.assign(regs.find(s=>s.id===r.id),r)},executeScript:async()=>[{result:{load:800,resources:3,types:{script:2,img:1},bytes:1024,checks:[true,false,true,true,true],links:4,images:1,headings:2,https:true}}]},runtime:{openOptionsPage:()=>{}}};''')
 for f in ['core.js','target.js','popup.js','inspector.js','diagnostics.js']:page.add_script_tag(path=str(root/'src'/f))
 page.wait_for_function("!document.querySelector('#apply').disabled")
 page.locator('#tab-advanced').click();page.evaluate('allowed=false');page.locator('#allSites').click();page.wait_for_function("document.querySelector('#message').textContent.includes('not granted')");assert page.evaluate('regs.length===0')
 page.evaluate('allowed=true');page.locator('#allSites').click();page.wait_for_function("document.querySelector('#allSites').getAttribute('aria-pressed')==='true'")
 assert page.evaluate("regs.length===1&&regs[0].allFrames&&regs[0].persistAcrossSessions&&regs[0].matches.length===2")
 page.locator('#tab-content').click();page.locator('#remember').uncheck();page.wait_for_function("data.autoOptOuts['https://example.com/*']===true&&!document.querySelector('#autoInject').checked")
 page.locator('#remember').check();page.wait_for_function("!data.autoOptOuts['https://example.com/*']&&document.querySelector('#autoInject').checked")
 page.locator('#tab-advanced').click();page.locator('#allSites').click();page.wait_for_function("document.querySelector('#allSites').getAttribute('aria-pressed')==='false'");assert page.evaluate('regs.length===0')
 # Imported values outside preset options must survive opening and applying.
 page.evaluate("data.state.sites['example.com']={width:900,line:1.7,theme:'dark'}")
 page.locator('#tab-content').click();page.locator('#scope').select_option('global');page.locator('#scope').select_option('site')
 assert page.locator('#width').input_value()=='900' and page.locator('#line').input_value()=='1.7'
 page.locator('#size').fill('137');page.locator('#scope').select_option('global');page.locator('#scope').select_option('site');assert page.locator('#size').input_value()=='137'
 for width in (420,440,480):
  page.set_viewport_size({'width':width,'height':580})
  for theme in ('light','dark'):
   page.evaluate('(mode)=>document.documentElement.dataset.ui=mode',theme)
   for name in ['content','advanced','style','network','analytics']:
    page.locator('#tab-'+name).click();assert page.locator('#'+name).is_visible();assert page.locator('main section:visible').count()==1
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,theme,name)
    assert page.evaluate("document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1"),(width,theme,name,'main overflow')
    assert page.evaluate("document.querySelector('.bottom-tabs').getBoundingClientRect().bottom<=innerHeight+1"),(width,theme,name,'bottom navigation')
   page.locator('#searchToggle').click();page.locator('#search').fill('link');assert page.locator('#searchResults button').count()>=1;page.keyboard.press('Escape');assert page.locator('#searchBox').is_hidden()
 page.set_viewport_size({'width':440,'height':580});page.evaluate("document.documentElement.dataset.ui='dark'");page.locator('#tab-content').click();page.screenshot(path='/tmp/webmorph-quality-dark.png')
 page.evaluate("document.documentElement.dataset.ui='light'");page.locator('#tab-style').click();page.screenshot(path='/tmp/webmorph-quality-light.png')
 assert not errors,errors
 print('PASS: all-site permission rejection/grant, registration, per-site opt-out and re-enable, disable, five tabs at 420/440/480px in light/dark, search and fixed navigation')
 browser.close()
