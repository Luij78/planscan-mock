import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080/'
OUT = 'screenshots-shots'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    errs = []
    def page(w, h, mobile=False):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        return pg
    d = page(1280, 900)
    d.goto(BASE); d.wait_for_timeout(1200); d.screenshot(path=f'{OUT}/01-dashboard-desktop.png')
    d.goto(BASE + '#/property/p1'); d.wait_for_timeout(800); d.screenshot(path=f'{OUT}/02-floorplan-2d-desktop.png')
    d.click('text=3D'); d.wait_for_timeout(500); d.screenshot(path=f'{OUT}/03-floorplan-3d-desktop.png')
    d.goto(BASE + '#/property/p2'); d.wait_for_timeout(600); d.screenshot(path=f'{OUT}/04-townhome-desktop.png')
    d.goto(BASE + '#/property/p3'); d.wait_for_timeout(600); d.click('text=3D'); d.wait_for_timeout(400); d.screenshot(path=f'{OUT}/05-condo-3d.png')
    d.goto(BASE + '#/settings'); d.wait_for_timeout(500); d.screenshot(path=f'{OUT}/06-settings-desktop.png', full_page=True)
    d.goto(BASE + '#/plans'); d.wait_for_timeout(500); d.screenshot(path=f'{OUT}/07-plans-desktop.png', full_page=True)
    m = page(390, 844, True)
    m.goto(BASE); m.wait_for_timeout(1000); m.screenshot(path=f'{OUT}/10-dashboard-mobile.png')
    m.goto(BASE + '#/scan'); m.wait_for_timeout(500); m.screenshot(path=f'{OUT}/11-newscan-address-mobile.png')
    m.fill('input', '1850 Saw'); m.wait_for_timeout(300); m.click('.suggest button'); m.click('text=Townhome'); m.click('text=Continue to scan'); m.wait_for_timeout(600)
    m.screenshot(path=f'{OUT}/12-scan-tips-mobile.png')
    m.click('text=Got it, start scan'); m.wait_for_timeout(9000); m.screenshot(path=f'{OUT}/13-scan-running-mobile.png')
    m.goto(BASE + '#/property/p1'); m.wait_for_timeout(700); m.screenshot(path=f'{OUT}/14-viewer-mobile.png', full_page=True)
    print('errors:', errs)
    b.close()
