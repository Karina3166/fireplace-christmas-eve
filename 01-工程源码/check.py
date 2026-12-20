from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent/'dev'))
from gesture_test import browser_path
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser_path(),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
 v=b.new_page(viewport={'width':1366,'height':800})
 v.context.set_offline(True)
 v.on('pageerror',lambda e:print('ERROR',str(e)[:230],flush=True))
 v.on('console',lambda m:print(m.type,m.text[:250],flush=True) if m.type=='error' else None)
 v.goto((w/'index.html').as_uri())
 def snap(n):
  v.wait_for_timeout(950);v.screenshot(path=w/(n+'.png'));print(n,flush=True)
 snap('home')
 if len(sys.argv)<2:quit()
 v.click('#found')
 snap('menu')
 v.get_by_text('圣诞贺卡',exact=True).first.click()
 v.wait_for_timeout(1200)
 snap('card')
 v.keyboard.press('Escape')
 v.click('#enterTree')
 v.click('#treeIntro')
 snap('dust')
 v.click('#scatterBtn')
 v.wait_for_function('scat>.99')
 snap('album')
 v.click('#backCard')
 v.wait_for_selector('#cardView.show')
 print('PASS')
 b.close()
