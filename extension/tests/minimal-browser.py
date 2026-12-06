"""Controlled Chromium fixtures for minimal popup and full settings dashboard."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
mock='''globalThis.data={state:{version:1,global:{},sites:{},paused:false},uiTheme:'light'};globalThis.regs=[];globalThis.active=[];globalThis.rules=[];globalThis.failStatic=false;globalThis.opened=[];globalThis.applied=[];globalThis.allowed=true;globalThis.chrome={storage:{local:{get:async()=>data,set:async x=>Object.assign(data,x)}},runtime:{id:'test',getURL:p=>'https://wm-fixture.test/'+p,sendMessage:async m=>{try{return {ok:true,result:await WMBlockService.apply(m.type==='wm-blocking-toggle'?{...await WMBlockService.get(),enabled:m.enabled}:m.settings)}}catch(e){return {ok:false,error:e.message}}}},tabs:{query:async q=>q.active?[{id:5,url:'https://example.com'}]:[{id:5,url:'https://example.com'},{id:6,url:'https://another.example'}],get:async id=>({id,url:id===5?'https://example.com':'https://another.example'}),sendMessage:async(id,m)=>{applied.push(id);return {ok:true}},create:async o=>opened.push(o.url),reload:async()=>{}},permissions:{contains:async()=>allowed,request:async()=>allowed},scripting:{getRegisteredContentScripts:async q=>regs.filter(r=>!q?.ids||q.ids.includes(r.id)),registerContentScripts:async rs=>regs.push(...rs),unregisterContentScripts:async q=>{regs=regs.filter(r=>!q.ids.includes(r.id))},updateContentScripts:async rs=>rs.forEach(r=>Object.assign(regs.find(x=>x.id===r.id),r)),executeScript:async()=>[{result:{load:700,resources:3,types:{script:2,img:1},bytes:1024,checks:[true,true,true,true,true],links:4,images:2,headings:3,https:true}}]},declarativeNetRequest:{getEnabledRulesets:async()=>active,updateEnabledRulesets:async x=>{if(failStatic){failStatic=false;throw Error('test rejection')}active=active.filter(r=>!x.disableRulesetIds.includes(r)).concat(x.enableRulesetIds)},getDynamicRules:async()=>rules,updateDynamicRules:async x=>{rules=rules.filter(r=>!x.removeRuleIds.includes(r.id)).concat(x.addRules)}}};'''
def load(page, name, scripts, query=''):
    file=root/'src'/name
    page.set_content(file.read_text().split('<script src=')[0]+'</body></html>')
    page.evaluate(mock)
    page.add_style_tag(path=str(root/'src/ui.css'))
    page.add_style_tag(path=str(root/'src'/('quick.css' if name=='popup.html' else 'dashboard.css')))
    for f in scripts:
        if f=='target.js' and query:page.add_script_tag(content=(root/'src'/f).read_text().replace('location.search',repr(query)))
        else:page.add_script_tag(path=str(root/'src'/f))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':360,'height':500});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    load(page,'popup.html',['core.js','blocking.js','filter-catalog.js','blocking-service.js','quick.js'])
    page.wait_for_function("document.querySelector('#blockInfo').textContent==='Off · all websites'")
    page.locator('#blockToggle').check();page.wait_for_function("data.blocking?.enabled===true&&!document.querySelector('#blockToggle').disabled");assert page.evaluate('active.length')==6
    page.locator('#blockToggle').uncheck();page.wait_for_function("data.blocking?.enabled===false&&!document.querySelector('#blockToggle').disabled");assert page.evaluate('active.length===0&&rules.length===0&&data.blocking.lists.length===6')
    page.evaluate('failStatic=true');page.locator('#blockToggle').click();page.wait_for_function("document.querySelector('#message').textContent.includes('test rejection')&&!document.querySelector('#blockToggle').disabled");assert not page.locator('#blockToggle').is_checked();assert page.evaluate('!data.blocking.enabled&&active.length===0&&rules.length===0')
    page.locator('#theme').select_option('dark');page.wait_for_function("data.state.sites['example.com']?.theme==='dark'&&!document.querySelector('#theme').disabled");assert page.evaluate('regs.length===1&&applied.at(-1)===5')
    page.locator('#enabled').uncheck();page.wait_for_function("data.state.sites['example.com'].enabled===false&&!document.querySelector('#enabled').disabled")
    page.locator('#settings').click();assert page.evaluate("opened.at(-1).endsWith('options.html?tab=5')")
    for mode in ['light','dark']:
        page.evaluate('(m)=>document.documentElement.dataset.ui=m',mode);assert page.evaluate('document.body.offsetWidth===360&&document.documentElement.scrollWidth<=360');assert page.locator('header').evaluate('e=>e.scrollWidth<=e.clientWidth')
    assert not errors,errors
    dash=b.new_page(viewport={'width':1200,'height':800});dash.on('pageerror',lambda e:errors.append(str(e)))
    load(dash,'options.html',['core.js','target.js','popup.js','inspector.js','diagnostics.js','blocking-popup.js','blocking.js','filter-catalog.js','blocking-service.js','blocking-options.js','options.js','dashboard.js','dashboard-text.js'],'?tab=5')
    dash.wait_for_function("document.querySelector('#targetSite').value==='5'&&!document.querySelector('#apply').disabled")
    assert dash.locator('[role=tab]').count()==8
    dash.locator('#dashboardTextPlus').click();dash.wait_for_function('data.dashboardTextSize===110');assert dash.evaluate("getComputedStyle(document.body).fontSize")== '15.4px'
    dash.locator('#dashboardTextMinus').click();dash.wait_for_function('data.dashboardTextSize===100')
    for _ in range(4):dash.locator('#dashboardTextPlus').click()
    dash.wait_for_function('data.dashboardTextSize===140');assert dash.locator('#dashboardTextPlus').is_disabled()
    for mode in ['light','dark']:
        dash.evaluate('(m)=>document.documentElement.dataset.ui=m',mode)
        for width in [1200,700,420]:
            dash.set_viewport_size({'width':width,'height':800})
            assert dash.locator('header').evaluate('e=>e.scrollWidth<=e.clientWidth+1'), (mode,width)
    dash.set_viewport_size({'width':1200,'height':800})
    dash.evaluate("document.documentElement.style.removeProperty('--dashboard-text-scale')")
    dash.add_script_tag(path=str(root/'src/dashboard-text.js'));dash.wait_for_function("document.documentElement.style.getPropertyValue('--dashboard-text-scale')==='1.4'")
    dash.locator('#dashboardTextReset').click();dash.wait_for_function('data.dashboardTextSize===100')
    before=int(dash.locator('#size').input_value());dash.locator('#websiteTextPlus').click();assert int(dash.locator('#size').input_value())==before+5;dash.locator('#websiteTextMinus').click();assert int(dash.locator('#size').input_value())==before
    assert dash.evaluate('data.dashboardTextSize')==100

    for mode in ['light','dark']:
        dash.evaluate('(m)=>document.documentElement.dataset.ui=m',mode)
        for name in ['content','style','advanced','network','analytics','blocking','profilesTab','about']:
            dash.locator('#tab-'+name).click();assert dash.locator('#'+name).is_visible();assert dash.locator('main section:visible').count()==1;assert dash.evaluate('document.documentElement.scrollWidth<=innerWidth');assert dash.locator('main').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    dash.locator('#tab-blocking').click();assert not any(n in dash.locator('#blocking').inner_text().lower() for n in ['ublock','ubo –','/ubo']);dash.locator('#blockEnabled').check();dash.locator('#blockSave').click();dash.wait_for_function('data.blocking?.enabled===true')
    dash.locator('#tab-style').click();dash.locator('#theme').select_option('dark');dash.locator('#apply').click();dash.wait_for_function("data.state.sites['example.com']?.theme==='dark'");assert dash.evaluate('applied.at(-1)===5')
    assert not errors,errors
    print('PASS: minimal popup, global blocker toggle, preserved lists, rollback, quick theme, site enable, target dashboard, eight categories, light/dark layout and branded filter labels (mocked APIs).');b.close()
