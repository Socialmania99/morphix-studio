"""Controlled browser fixture; mocks extension messaging, not a full extension test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page()
    page.set_content('''<style>.notice{background:#efebfd;padding:20px}.toc{background:#f5f6fa;padding:20px}.dark-ink{color:#111}</style><div class="notice"><p>White patch regression</p></div><details class="toc"><summary>On this page</summary></details><div class="dark-ink">Dark ink</div>''')
    page.add_script_tag(path=str(root/'src/core.js'))
    css=page.evaluate("WM.css({theme:'dark'})")
    page.add_style_tag(content=css).evaluate("e=>e.id='test-theme'")
    page.evaluate("""globalThis.testState={global:{theme:'dark'}}; globalThis.chrome={runtime:{id:'test',sendMessage:async()=>({ok:true}),onMessage:{addListener(fn){globalThis.refreshHandler=fn;}}},storage:{local:{get:async()=>({state:globalThis.testState})},onChanged:{addListener(){}}}}; globalThis.locationHostTest=true;""")
    page.add_script_tag(path=str(root/'src/content.js'))
    page.wait_for_function("document.querySelector('.notice').dataset.webmorphSurface==='dark'")
    page.wait_for_function("document.querySelector('.dark-ink').dataset.webmorphContrast==='light'")
    for selector in ['.notice','.toc']:
        assert page.locator(selector).evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(23, 25, 29)'
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<div class=notice id=late><p>Dynamic patch</p></div>')")
    page.wait_for_function("document.querySelector('#late').dataset.webmorphSurface==='dark'")
    print('PASS: pale notice, table of contents, dark text, dynamically inserted surface')
    for theme in ['light','dark','original','dark']:
        result=page.evaluate("""async theme=>{testState.global.theme=theme;document.getElementById('test-theme').textContent=WM.css(testState.global);return await new Promise(resolve=>refreshHandler({type:'wm-refresh',force:true},{id:'test'},resolve));}""",theme)
        assert result['ok']
        if theme=='dark':
            page.wait_for_function("document.querySelector('.notice').dataset.webmorphSurface==='dark'")
        else:
            assert not page.locator('[data-webmorph-surface],[data-webmorph-contrast]').count()
    print('PASS: repeated dark/light/original/dark refresh and marker restoration')
    browser.close()
