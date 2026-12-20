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

 v.evaluate('''()=>{
 const orig=THREE.Object3D.prototype.updateMatrix;
 window.trainMax=0;window.lids={};window.current={};
 THREE.Object3D.prototype.updateMatrix=function(){
  if(this.name==='Polar Express'){window.trainNow=this.rotation.z;window.trainMax=Math.max(trainMax,trainNow)}
  if(this.name?.endsWith('礼盒')){lids[this.name]=Math.max(lids[this.name]||0,-this.rotation.x);current[this.name]=this.rotation.x}
  return orig.call(this)
 }
 }''')
 v.wait_for_timeout(1600)
 v.screenshot(path=w/'winter.png')
 v.click('#musicBtn')
 assert v.evaluate('!musicOn && bgm.paused && effectsOn')
 def fire(points):
  v.evaluate('''pts=>{
    const c=document.getElementById('home'),r=c.getBoundingClientRect();
    for(const [x,y] of pts){
     const ev={clientX:r.left+x*r.width/1200,clientY:r.top+y*r.height/675,pointerId:1};

     c.dispatchEvent(new PointerEvent('pointerdown',ev));c.dispatchEvent(new PointerEvent('pointerup',ev))
    }
   }''',points)
 fire([[688,345],[766,346],[841,350],[518,589],[868,528],[950,599],[550,500],[457,484],[881,604],[479,531]])
 assert v.evaluate('!!effectsBus && bgm.paused')
 v.wait_for_function('trainNow>.209',timeout=45000)
 v.screenshot(path=w/'mechanics.png')
 print(v.locator('#score').inner_text())
 v.click('#muteBtn')
 assert v.evaluate('!effectsOn&&!effectsBus&&bgm.paused')
 v.click('#musicBtn')
 v.wait_for_timeout(500)
 assert v.evaluate('!effectsOn&&musicOn&&!bgm.paused')
 v.wait_for_function('trainMax>.25 && trainNow===0 && Object.values(current).every(v=>v===0)',timeout=50000)
 print(v.evaluate('({trainMax,trainNow,lids})'),flush=True)
 assert v.evaluate('Object.keys(lids).length===6 && Object.values(lids).every(v=>v>1.8)')
 v.screenshot(path=w/'parked.png')
 v.mouse.move(683,400)
 v.mouse.wheel(0,-350)
 v.wait_for_timeout(1100)
 v.evaluate('window.trainMax=0')
 v.wait_for_timeout(1400)
 scale=v.locator('#home').bounding_box()['width']/1200
 v.mouse.click(683+(484-600)*scale*1.419,400+(523-337.5)*scale*1.419)
 v.mouse.move(37,100)
 v.wait_for_function('trainNow>.246',timeout=30000)
 v.screenshot(path=w/'running.png')
 v.reload()
 assert v.evaluate('musicOn&&!effectsOn')
 print('PASS')
 b.close()
