import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080/'
os.makedirs('/tmp/dl', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    pg = c.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '#/property/p1'); pg.wait_for_timeout(800)
    for k in ['PNG','JPG','SVG','PDF']:
        with pg.expect_download() as d: pg.click(f'.exports >> text={k}')
        dl = d.value; path = f'/tmp/dl/{dl.suggested_filename}'; dl.save_as(path); print(k, dl.suggested_filename, os.path.getsize(path))
    # new scan -> order -> processing -> ready
    pg.goto(BASE + '#/scan'); pg.fill('input','88 Test Ln'); pg.click('text=Condo'); pg.click('text=Continue to scan')
    pg.click('text=Got it, start scan')
    for i in range(10):
        if pg.locator('text=Scan complete').count(): break
        pg.click('text=Next room'); pg.wait_for_timeout(80)
    pg.wait_for_timeout(300); print('complete', pg.locator('text=Scan complete').count())
    pg.wait_for_selector('text=Scan uploaded', timeout=15000)
    pg.click('text=Choose a package'); pg.wait_for_timeout(300)
    pg.click('.pkg >> text=Pro 3D'); pg.click('.addon >> text=6-hour rush'); pg.screenshot(path='screenshots-shots/08-order-desktop.png')
    pg.click('text=Place order (demo)'); pg.wait_for_timeout(1500); pg.screenshot(path='screenshots-shots/09-processing-desktop.png')
    pg.wait_for_selector('text=Total living area', timeout=30000); print('ready ok')
    pg.click('text=Interactive tour'); pg.wait_for_timeout(300)
    pg.click('text=Area / GLA'); pg.wait_for_timeout(300); pg.screenshot(path='screenshots-shots/15-gla-desktop.png')
    print(errs); b.close()
