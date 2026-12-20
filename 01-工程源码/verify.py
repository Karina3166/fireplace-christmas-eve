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
 v.add_init_script('''{
 const orig=CanvasRenderingContext2D.prototype.translate;
 CanvasRenderingContext2D.prototype.translate=function(x,y){
  if(this.canvas.width===660&&this.canvas.height===900&&x>144&&x<165&&y>280)window.passing=true;
  return orig.call(this,x,y)
 }
 }''')
 v.goto((w/'index.html').as_uri())
 def snap(n):
  v.wait_for_timeout(950);v.screenshot(path=w/(n+'.png'));print(n,flush=True)

 v.wait_for_timeout(1700)
 def click(x,y):
  rc=v.locator('#home').bounding_box()
  v.mouse.click(rc['x']+rc['width']*x/1200,rc['y']+rc['height']*y/675)
  v.mouse.move(30,15)

 snap('winter')
 click(486,320)
 assert v.is_visible('#cardView')
 click(937,226)
 click(1124,221)
 v.wait_for_timeout(1200)
 click(995,204)
 v.wait_for_function('window.passing===true',timeout=40000)
 v.screenshot(path=w/'surprise.png')
 print(v.locator('#score').inner_text())
 v.keyboard.press('Escape')
 v.wait_for_timeout(2000)
 for x,y in [(766,343),(690,346),(841,350),(637,474),(775,523)]:click(x,y)
 snap('secrets')
 print(v.locator('#score').inner_text())
 click(253,423)
 v.wait_for_selector('#letterView[open]',timeout=4000)
 snap('inside')
 b.close()
