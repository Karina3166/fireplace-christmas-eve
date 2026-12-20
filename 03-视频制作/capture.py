from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,sys,time,subprocess,os

DEMO=Path(__file__).resolve().parent
PROJECT=DEMO.parent/'01-工程源码'
ROOT=DEMO.parent
sys.path.insert(0,str(PROJECT))
from dev.gesture_test import browser_path
def find_encoder():
    import shutil
    executable = shutil.which('ffmpeg')
    if executable:
        return executable
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
FF = find_encoder()
FPS=30
DURATION=38
CLOCK=r"""(()=>{
 let now=100, next=1, pending=new Map();
 let seed=93284712;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 Object.defineProperty(performance,'now',{value:()=>now});
 window.requestAnimationFrame=fn=>{pending.set(next,fn);return next++};
 window.cancelAnimationFrame=id=>pending.delete(id);
 window.stepDemo=ms=>{
   now+=ms; const run=[...pending.values()];pending.clear();
   for(const f of run) f(now);
 };
})();"""
STYLE=r"""
<style>
#cardView header,#found,#guide,#enterTree,#audioDock,#toast,#treeIntroTip,#treeUI{visibility:hidden!important}
#letterView .close,#restore{visibility:hidden}
#letterView .paper {width:min(1140px,79vw);filter:drop-shadow(0 25px 42px #080403d9)}
#film-type{position:fixed;z-index:80;inset:0;pointer-events:none;color:#ffedc9;
font-family:SnowSerif,Georgia,serif;text-shadow:0 4px 21px #090502,0 2px 8px #0d0703}
#film-type .veil{position:absolute;inset:0;background:linear-gradient(90deg,#0d0806bb,transparent 66%),linear-gradient(#0d0806b0,transparent 42%);}
#film-type section{position:absolute;left:5.2%;top:6.5%}
#film-type .eyebrow{font:19px Georgia,serif;letter-spacing:.33em;text-transform:uppercase;color:#f2c98e}
#film-type h1{font:500 64px/1.24 SnowSerif,Georgia,serif;letter-spacing:.13em;margin:17px 0 16px}
#film-type h2{font:500 34px/1.22 SnowSerif,Georgia,serif;letter-spacing:.16em;margin:0;color:#ffdf9f}
#film-type .rule{width:80px;height:1px;background:#eac391;margin:19px 0}
#film-type .end section{top:auto;bottom:12%}
#film-type .end h1{font-family:SnowHand,SnowSerif,serif;font-size:90px;letter-spacing:.06em}
#film-type .watermark{position:absolute;left:5.2%;bottom:6.5%;font:13px Georgia,serif;letter-spacing:.28em;color:#f2d7b0}
#film-type .chapter{position:absolute;inset:0;background:linear-gradient(#10080570,transparent 20%)}
.film-ripple{position:fixed;z-index:112;box-sizing:border-box;border:2px solid #ffe6ac;border-radius:50%;
 width:30px;height:30px;pointer-events:none;}
</style>"""
CAM=r"""
window.demoRoom={
 frame(cx,cy,z){
  autoRide=false; zoom=goalZoom=z;
  const range=1-1/z;
  ax=px=clamp(cx-600,-596*range,596*range);
  ay=py=clamp(cy-337.5,-334*range,334*range);
 },
 touch(name){
  const item=items.find(o=>o.name===name);
  if(!item)throw Error('Missing item '+name);
  const [x,y]=screenPoint(item.obj);
  activate(item,x,y);
  return [x,y];
 }
};
"""
HUD=r"""
()=>{
 const film=document.createElement('div');
 film.id='film-type';document.body.append(film);
 window.showType=(mode,caption,alpha)=>{
  const key=mode+caption;
  if(film.dataset.mode!==key){
   film.dataset.mode=key;
   if(mode==='start')film.innerHTML='<div class="veil"></div><section><div class="eyebrow">Christmas Eve</div><h1>壁炉边的平安夜</h1><div class="rule"></div><div style="font-size:19px;letter-spacing:.18em">互动圣诞小屋</div></section>';
   else if(mode==='end')film.innerHTML='<div class="end"><div class="veil" style="background:linear-gradient(90deg,#0d0806bb,transparent 55%)"></div><section><div class="eyebrow">Merry Christmas</div><h1>圣诞快乐</h1><div class="rule"></div><div class="eyebrow" style="font-size:14px">壁炉边的平安夜</div></section></div>';
   else if(mode==='chapter')film.innerHTML='<div class="chapter"></div><section><h2>'+caption+'</h2></section>';
   else film.replaceChildren();
  }
  film.style.opacity=alpha;
 };
 window.touchDemo=name=>{
  const p=demoRoom.touch(name);
  if(name==='圣诞贺卡'){
   for(const a of document.querySelector('.art').getAnimations()){a.pause();a.currentTime=0;}
   return;
  }
  const n=document.createElement('div');n.className='film-ripple';document.body.append(n);
  n.style.left=p[0]-15+'px';n.style.top=p[1]-15+'px';n.dataset.when=performance.now();
 };
 window.paintFilm=()=>{
  for(const n of document.querySelectorAll('.film-ripple')){
   const p=(performance.now()-Number(n.dataset.when))/330;
   if(p>1)n.remove();else{n.style.opacity=(1-p)*.72;n.style.transform='scale('+(.48+p*1.49)+')';}
  }
 };
}"""
def edit_html():
 source=ROOT/'打开圣诞小屋.html'
 s=source.read_text('utf8')
 anchor='requestAnimationFrame(tick);\n})();'
 assert anchor in s
 s=s.replace(anchor,'requestAnimationFrame(tick);\n'+CAM+'\n})();',1)
 s=s.replace('</head>',STYLE+'</head>',1)
 path=DEMO/'shoot.html'
 path.write_text(s,'utf8')
 return path

def timecode(t):
 return min(1,max(0,t))

DRAW=r"""({t,hud,x,y,z,label,alpha})=>{
 if(z)demoRoom.frame(x,y,z);
 showType(hud,label,alpha);
 stepDemo(1000/30);
 if(t>=23&&t<26){
  for(const a of document.querySelector('.art').getAnimations()){a.pause();a.currentTime=Math.max(0,(t-23.22)*1000)}
 }
 paintFilm();
}"""
EVENTS={
  3.4:('touch','小火车'),
  8.03:('touch','雪花礼盒'),
  9.57:('touch','小熊诺尔'),
  12.83:('touch','拐杖糖袜'),
  13.10:('touch','松绿袜'),
  13.40:('touch','条纹袜'),
  15.60:('touch','雪夜窗景'),
  23.23:('touch','圣诞贺卡'),
  26.00:('tree',None),
  31.13:('scatter',None),
  34.53:('restore',None)
}
def stage(t):
 z=x=y=0
 hud='none';label='';alpha=1
 if t<3.06:
  z=1.016+.047*timecode(t/3);x=597+24*t/3;y=339
  hud='start';alpha=min(timecode(t/.46),timecode((2.92-t)/.55))
 elif t<7.80:
  z=1.59;x=549+6*timecode((t-3)/4.6);y=486+2*timecode((t-3)/4.6)
  hud='chapter';label='轨道上的小火车';alpha=min(timecode((t-3.06)/.24),timecode((7.72-t)/.40))
 elif t<12.63:
  z=1.56;x=587+15*timecode((t-7.8)/5);y=464
  hud='chapter';label='树下拆礼物';alpha=min(timecode((t-7.80)/.3),timecode((12.55-t)/.4))
 elif t<15.4:
  z=1.68;x=786;y=339
  hud='chapter';label='壁炉边的圣诞袜';alpha=min(timecode((t-12.63)/.24),timecode((15.40-t)/.32))
 elif t<23:
  if t<15.60:z=1;x=600;y=337.5
  hud='chapter';label='窗外响起了铃声';alpha=min(timecode((t-15.7)/.31),timecode((22.92-t)/.40))
 elif t<26:
  z=1.40;x=457;y=394
 elif t<31.13:
  hud='chapter';label='星尘圣诞树';alpha=min(timecode((t-27.0)/.45),timecode((30.8-t)/.44))
 elif t<34.5:
  hud='chapter';label='星尘散开，祝福浮现';alpha=min(timecode((t-31.45)/.35),timecode((34.45-t)/.4))
 else:
  hud='end';alpha=timecode((t-35.57)/.9)
 return locals() | {'t':t}

def main():
 a=argparse.ArgumentParser()
 a.add_argument('--quick',action='store_true')
 a.add_argument('--software',action='store_true')
 a.add_argument('--width',type=int,default=1920)
 o=a.parse_args()
 height=o.width*9//16
 out=DEMO/('preview.mp4' if o.quick else 'picture.mp4')
 path=edit_html()
 with sync_playwright() as pw:
  opts=['--mute-audio','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling',
        '--disable-renderer-backgrounding','--no-default-browser-check','--enable-webgl']
  opts+=['--use-angle=swiftshader'] if o.software else ['--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu']
  browser=pw.chromium.launch(executable_path=browser_path(),headless=True,args=opts)
  context=browser.new_context(viewport={'width':o.width,'height':height},device_scale_factor=1,offline=True)
  context.add_init_script(CLOCK)
  page=context.new_page()
  errors=[]
  page.on('pageerror',lambda ex:errors.append(str(ex)))
  page.goto(path.as_uri(),wait_until='load',timeout=60000)
  page.evaluate(HUD)
  page.evaluate("async()=>await document.fonts.ready.then(()=>true)")
  print(page.evaluate("""()=>{
    const gl=$('home').getContext('webgl2')||$('home').getContext('webgl');
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    return gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
  }"""),flush=True)
  page.evaluate("()=>{for(let i=0;i<18;i++)stepDemo(33.33)}")
  page.wait_for_timeout(750)
  cdp=context.new_cdp_session(page)
  event_frames={round(k*FPS):v for k,v in EVENTS.items()}
  command=[str(FF),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS if not o.quick else 6),
      '-c:v','mjpeg','-i','pipe:0','-vf','format=yuv420p','-c:v','libx264','-threads','6','-preset','veryfast','-crf','16',
      '-movflags','+faststart',str(out)]
  encoder=subprocess.Popen(command,stdin=subprocess.PIPE)
  start=time.monotonic()
  try:
   for i in range(DURATION*FPS):
    t=i/FPS
    if i in event_frames:
     mode,key=event_frames[i]
     if mode=='touch':page.evaluate("n=>touchDemo(n)",key)
     elif mode=='tree':page.evaluate("()=>{$('letterView').close();$('enterTree').click();yawOff=-.18}")
     elif mode=='scatter':page.evaluate("()=>scatterOut()")
     elif mode=='restore':page.evaluate("()=>photoBack()")
    page.evaluate(DRAW,stage(t))
    if errors:raise RuntimeError(errors)
    if not o.quick or i%5==0:
     frame=base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':94,'fromSurface':True})['data'])
     encoder.stdin.write(frame)
    if i in {36,143,317,426,609,740,883,979,1118}:(DEMO/f'shot-{i:04d}.jpg').write_bytes(frame)
    if i%120==0:print(f'{t:.1f}s of {DURATION}s in {time.monotonic()-start:.1f}s',flush=True)
  finally:
   encoder.stdin.close()
   if encoder.wait()!=0:raise RuntimeError('Video encoding failed')
   browser.close()
if __name__=='__main__':main()

