"""Local Chromium smoke tests for responsive site and interactive playground."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil, os, base64, re
site=Path(__file__).resolve().parents[1]/'docs'
def load(page, filename):
 html=(site/filename).read_text()
 html=html.replace('<link rel="stylesheet" href="assets/site.css">','<style>'+(site/'assets/site.css').read_text()+'</style>')
 html=html.replace('<script src="assets/site.js" defer></script>','')
 def embed(m):
  data=base64.b64encode((site/m.group(1)).read_bytes()).decode();return 'src="data:image/png;base64,'+data+'"'
 html=re.sub(r'src="(assets/[^"]+\.png)"',embed,html)
 page.set_content(html,wait_until='load')
 if filename!='404.html': page.add_script_tag(content='(()=>{'+(site/'assets/site.js').read_text()+'})();')
 page.evaluate('window.scrollTo(0,0)')

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium') or None,args=['--no-sandbox']); page=browser.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce'); errors=[]; failed=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.on('response',lambda r:failed.append(r.url) if r.status>=400 else None)
 for width in [1440,1024,768,390,320]:
  page.set_viewport_size({'width':width,'height':960});
  for f in sorted(site.glob('*.html')):
   load(page,f.name);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,f.name,page.evaluate('document.documentElement.scrollWidth'));assert page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0||i.loading==="lazy")'),f.name
   if f.name=='index.html' and width<=768:
    page.locator('#nav-toggle').click();assert page.locator('#nav-links').is_visible();page.locator('#nav-toggle').click();assert not page.locator('#nav-links').is_visible()
 page.set_viewport_size({'width':1440,'height':960});load(page,'index.html');page.locator('[data-mode=dark]').click();assert page.locator('#demo-page').evaluate("e=>getComputedStyle(e).backgroundColor")== 'rgb(28, 32, 52)';page.locator('[data-mode=gradient]').click();assert 'linear-gradient' in page.locator('#demo-page').evaluate('e=>getComputedStyle(e).backgroundImage');page.locator('#color-a').fill('#eeccaa');assert '#EECCAA'==page.locator('#color-a-value').inner_text();page.locator('#demo-font').select_option('Georgia, serif');assert 'Georgia' in page.locator('#demo-page').evaluate('e=>getComputedStyle(e).fontFamily');page.locator('#demo-scale').fill('135');assert page.locator('#scale-value').inner_text()=='135%';page.locator('#demo-reset').click();assert page.locator('#scale-value').inner_text()=='100%';assert page.locator('[data-mode=light]').get_attribute('aria-pressed')=='true';page.locator('.faq summary').first.click();assert page.locator('.faq').first.get_attribute('open') is not None
 if os.environ.get('WM_SCREENSHOTS'):
  dest=Path(os.environ['WM_SCREENSHOTS']);dest.mkdir(parents=True,exist_ok=True);load(page,'index.html');page.screenshot(path=str(dest/'desktop.png'),full_page=True);page.set_viewport_size({'width':390,'height':844});load(page,'index.html');page.screenshot(path=str(dest/'mobile.png'),full_page=True)
 assert not errors,errors;assert not failed,failed;browser.close()
print('PASS: 7 pages × 5 viewport widths in controlled Chromium fixtures; no horizontal overflow; mobile navigation, gradient and font demo, reset, FAQ and JavaScript errors checked.')
