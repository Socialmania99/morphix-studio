"""Controlled Chromium regressions: shadow roots, force conflicts, dynamic components and cleanup."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<my-widget id="open"></my-widget><my-widget id="closed"></my-widget><my-widget id="late"></my-widget><p>Ordinary text</p>')
 page.add_script_tag(path=str(root/'src/core.js'))
 page.evaluate('''globalThis.closedRoot=document.querySelector('#closed').attachShadow({mode:'closed'});const a=document.querySelector('#open').attachShadow({mode:'open'});for(const r of [a,closedRoot])r.innerHTML='<style>#block{background:#fff!important;color:#000!important} #para{color:#000!important}</style><div id="block"><p id="para" style="color:#000!important;font-size:20px">Text <a href="#link"><strong>Link</strong></a></p><div id="inline" style="background-color:rgb(255,255,255)!important;color:rgb(0,0,0)!important">Inline conflict</div></div>';globalThis.testState={global:{theme:'dark',strength:'force',customPalette:true,accent:'#bb86fc',size:150}};globalThis.chrome={dom:{openOrClosedShadowRoot:el=>el.id==='closed'?closedRoot:el.shadowRoot},runtime:{id:'test',sendMessage:async()=>({ok:true}),onMessage:{addListener(fn){globalThis.refreshHandler=fn}}},storage:{local:{get:async()=>({state:testState})},onChanged:{addListener(){}}}};''')
 page.add_style_tag(content=page.evaluate('WM.css(testState.global)')).evaluate("e=>e.id='theme'")
 page.add_script_tag(path=str(root/'src/content.js'))
 page.wait_for_function("[document.querySelector('#open').shadowRoot,closedRoot].every(r=>getComputedStyle(r.querySelector('#para')).color==='rgb(229, 231, 235)' && getComputedStyle(r.querySelector('#inline')).backgroundColor==='rgb(23, 25, 29)' && getComputedStyle(r.querySelector('strong')).color==='rgb(187, 134, 252)' && getComputedStyle(r.querySelector('#para')).fontSize==='30px')")
 # Add new shadow content without changing the light DOM, and check monitoring.
 page.evaluate("document.querySelector('#late').attachShadow({mode:'open'}).innerHTML='<p style=font-size:16px>Late shadow</p>'")
 page.wait_for_function("getComputedStyle(document.querySelector('#late').shadowRoot.querySelector('p')).fontSize==='24px'",timeout=8000)
 # Simulate a component replacing a patched inline style while WebMorph is active.
 page.evaluate("closedRoot.querySelector('#inline').style.setProperty('background-color','#f0f0f0','important')")
 page.wait_for_function("getComputedStyle(closedRoot.querySelector('#inline')).backgroundColor==='rgb(23, 25, 29)'")
 page.evaluate('''async()=>{testState.global={theme:'original'};document.querySelector('#theme').textContent='';await new Promise(r=>refreshHandler({type:'wm-refresh',force:true},{id:'test'},r))}''')
 assert page.evaluate("[document.querySelector('#open').shadowRoot,closedRoot].every(r=>r.adoptedStyleSheets.length===0 && getComputedStyle(r.querySelector('#para')).color==='rgb(0, 0, 0)' && getComputedStyle(r.querySelector('#para')).fontSize==='20px')")
 assert page.evaluate("getComputedStyle(closedRoot.querySelector('#inline')).backgroundColor==='rgb(240, 240, 240)'")
 assert not errors,errors
 print('PASS: open/closed-root fixture, author and inline important conflicts, link colours, dynamic shadow attachment, font scaling, latest site style restoration')
 b.close()
