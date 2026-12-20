from pathlib import Path
from playwright.sync_api import sync_playwright
from dev.gesture_test import browser_path
import json,wave,base64
w=Path(__file__).resolve().parent
p=w/'assets'/'foley'
credits=json.loads((p/'credits.json').read_text('utf8'))
html=(w/'index.html').read_text('utf8')
for k in credits:
 with wave.open(str(p/(k+'.wav')),'rb') as f:
  assert base64.b64encode(f.readframes(f.getnframes())).decode() in html
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=browser_path(),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
 v=b.new_page(viewport={'width':1200,'height':675})
 v.context.set_offline(True)
 errors=[]
 v.on('pageerror',lambda e:errors.append(str(e)))
 v.goto((w/'index.html').as_uri())
 v.evaluate("""()=>{
 const orig=THREE.Object3D.prototype.updateMatrix,start=AudioBufferSourceNode.prototype.start;
 window.angles=[];window.events=[];window.lab='小火车';
 THREE.Object3D.prototype.updateMatrix=function(){
  if(this.name==='Polar Express')angles.push([performance.now(),this.rotation.z]);
  return orig.call(this)
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const buf=this.buffer,rec={start:performance.now(),key:lab,duration:buf.duration,rate:buf.sampleRate,loop:this.loop};
  events.push(rec);
  this.addEventListener('ended',()=>rec.end=performance.now());
  return start.apply(this,args)
 }
 }""")
 v.click('#musicBtn')
 v.mouse.click(486,523)
 v.wait_for_function('angles.some(p=>p[1]>.25)&&angles.at(-1)[1]===0',timeout=45000)
 result=v.evaluate("""()=>{
 const peak=angles.findIndex(x=>x[1]>.2559),back=angles.slice(peak).find(x=>x[1]<.255);
 return {events,back:back[0],peak:angles[peak][0]}
 }""")
 print(result,flush=True)
 assert len(result['events'])==1
 e=result['events'][0]
 assert abs(e['duration']-1.86)<.001 and e['end']<result['back'] and not e['loop']
 v.click('#muteBtn')
 v.mouse.click(235,554)
 assert v.evaluate('events.length===1 && !musicOn && !effectsOn')
 v.click('#muteBtn')
 result=v.evaluate("""async()=>{
 const buttons=Array.from(document.querySelectorAll('#list section button'));
 for(const el of buttons){
  if(el.textContent==='小火车')continue;
  lab=el.textContent;el.click();
  await new Promise(requestAnimationFrame);
  document.querySelector('#letterView').close()
 }
 return [buttons.map(el=>el.textContent),events.map(e=>e.key),events.map(e=>e.rate)]
 }""")
 names,played,rates=result
 print(len(names),'items',len(played),'starts',set(names)-set(played),errors)
 assert len(set(names))==35 and set(names)==set(played) and set(rates)=={32000} and not errors
 b.close()

