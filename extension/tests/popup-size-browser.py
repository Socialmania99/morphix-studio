"""Regression: compact home retains intrinsic width under provisional viewport."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':180,'height':300})
 page.set_content((root/'src/popup.html').read_text().split('<script src=')[0]+'</body></html>')
 for f in ['ui.css','quick.css']:page.add_style_tag(path=str(root/'src'/f))
 for mode in ['light','dark']:
  page.evaluate('(m)=>document.documentElement.dataset.ui=m',mode)
  assert page.locator('body').evaluate('e=>e.offsetWidth')==360
  assert page.locator('html').evaluate('e=>e.offsetWidth')==360
 page.set_viewport_size({'width':360,'height':560})
 for mode in ['light','dark']:
  page.evaluate('(m)=>document.documentElement.dataset.ui=m',mode)
  assert page.locator('body').evaluate('e=>e.scrollHeight')<560
  assert page.locator('header').evaluate('e=>e.scrollWidth<=e.clientWidth')
  assert page.locator('main').evaluate('e=>e.scrollWidth<=e.clientWidth')
 b.close()
print('PASS: 360px intrinsic popup width, content height, header and main overflow in both themes')
