"""Controlled Chromium fixture with mocked extension messaging."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page()
    page.set_content('''<p>Plain text <a href="#a">Link <strong>nested</strong></a></p><div role="link"><span>Role link</span></div><div class="notice" style="background:#efebfd"><a href="#b" data-webmorph-contrast="light">Marked link</a></div>''')
    page.add_script_tag(path=str(root/'src/core.js'))
    page.evaluate("""globalThis.testState={global:{theme:'dark',strength:'force',customPalette:true,accent:'#7722ee'}};globalThis.chrome={runtime:{id:'test',sendMessage:async()=>({ok:true}),onMessage:{addListener(fn){globalThis.refreshHandler=fn;}}},storage:{local:{get:async()=>({state:testState})},onChanged:{addListener(){}}}};""")
    page.add_style_tag(content=page.evaluate('WM.css(testState.global)')).evaluate("e=>e.id='test-theme'")
    page.add_script_tag(path=str(root/'src/content.js'))
    for strength,accent in [('force','#7722ee'),('adaptive','#7722ee'),('force','#ff5500')]:
        page.evaluate('''async ([strength,accent])=>{Object.assign(testState.global,{strength,accent});document.getElementById('test-theme').textContent=WM.css(testState.global);await new Promise(resolve=>refreshHandler({type:'wm-refresh',force:true},{id:'test'},resolve));}''',[strength,accent])
        page.wait_for_timeout(800)
        expected='rgb(119, 34, 238)' if accent=='#7722ee' else 'rgb(255, 85, 0)'
        for selector in ['a','a strong','[role=link]','[role=link] span','.notice a']:
            assert page.locator(selector).first.evaluate('e=>getComputedStyle(e).color')==expected,selector
        assert not page.locator('a[data-webmorph-contrast],a [data-webmorph-contrast]').count()
        assert page.locator('p').evaluate('e=>getComputedStyle(e).color')=='rgb(229, 231, 235)'
    print('PASS: exact custom link colour, nested text, role links, repeated changes and contrast scan')
    browser.close()
