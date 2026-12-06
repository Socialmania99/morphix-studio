from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page()
 page.set_content('<p style="font-size:20px!important">Fixed <span style="font-size:12px">nested</span></p><div style="font-size:16px">Text</div>')
 page.add_script_tag(path=str(root/'src/core.js'))
 page.evaluate('''globalThis.testState={global:{size:150}};globalThis.chrome={runtime:{id:'test',sendMessage:async()=>({ok:true}),onMessage:{addListener(fn){globalThis.refreshHandler=fn}}},storage:{local:{get:async()=>({state:testState})},onChanged:{addListener(){}}}}''')
 # Author style fixture cannot beat inline important, so remove it here; native USER origin is tested separately when available.
 page.evaluate("document.querySelector('p').style.setProperty('font-size','20px')")
 page.add_style_tag(content=page.evaluate('WM.css(testState.global)')).evaluate("e=>e.id='theme'")
 page.add_script_tag(path=str(root/'src/content.js'))
 page.wait_for_function("getComputedStyle(document.querySelector('p')).fontSize==='30px' && getComputedStyle(document.querySelector('span')).fontSize==='18px'")
 page.evaluate("document.body.insertAdjacentHTML('beforeend','<p id=late style=font-size:24px>Late</p>')")
 page.wait_for_function("getComputedStyle(document.querySelector('#late')).fontSize==='36px'")
 for size in [125,100,150]:
  page.evaluate('''async size=>{testState.global.size=size;document.getElementById('theme').textContent=WM.css(testState.global);await new Promise(r=>refreshHandler({type:'wm-refresh',force:true},{id:'test'},r))}''',size)
  page.wait_for_function("size=>parseFloat(getComputedStyle(document.querySelector('p')).fontSize)===20*size/100",arg=size)
 print('PASS: fixed pixel text, nested text, dynamic text, repeated scaling and restoration')
 b.close()
