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


 v.evaluate('''()=>{
   window.poses=[];window.played=[];
   const matrix=THREE.Object3D.prototype.updateMatrix,start=AudioBufferSourceNode.prototype.start;
   THREE.Object3D.prototype.updateMatrix=function(){
    if(this.name==='Noel paw')poses.push(this.rotation.y);
    return matrix.call(this)
   };
   AudioBufferSourceNode.prototype.start=function(...args){played.push(this.buffer.duration);return start.apply(this,args)}
 }''')
 assert not v.locator('#hover').count()
 assert '书架' not in v.locator('#list').text_content()
 assert '35' in v.locator('#score').text_content()
 for x,y in [(134,85),(241,151),(322,238),(280,340)]:click(x,y)
 assert v.evaluate('played.length===0')
 click(640,472)
 v.wait_for_function('poses.some(x=>x< -1.3)')
 v.screenshot(path=w/'noel.png')
 assert not v.locator('#toast').inner_text()
 v.wait_for_function('poses.at(-1)===0')
 print('Bear wave',v.evaluate('Math.min(...poses)'),flush=True)
 click(486,523)
 v.wait_for_timeout(5200)
 assert v.evaluate('played.length===3&&Math.abs(played[2]-1.86)<.001')
 assert not v.locator('#toast').inner_text()
 print('PASS',flush=True)
 b.close()
