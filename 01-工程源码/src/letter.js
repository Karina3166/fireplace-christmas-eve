function showCard(){ $('cardView').classList.add('show') }
(()=>{
const T=THREE,C=$('home'),F=$('fx'),ctx=F.getContext('2d'),r=new T.WebGLRenderer({canvas:C,alpha:false,antialias:true});
const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const map=document.createElement('canvas');map.width=1200;map.height=675;
const m=map.getContext('2d'),mask=new T.CanvasTexture(map);
mask.generateMipmaps=false;mask.minFilter=T.LinearFilter;
const loader=new T.TextureLoader(),sources=['__ROOM__','__SURPRISES__'];
const mats=sources.map(s=>loader.load(s));const lamps=__LAMPS__;
const outdoors=document.createElement('canvas'),ride=new T.CanvasTexture(outdoors);
ride.minFilter=T.LinearFilter;ride.generateMipmaps=false;let team;
const U={ride:{value:ride},drape:{value:new T.Vector4()},glowLamp:{value:0},sceneMap:{value:mats[0]},other:{value:mats[1]},mask:{value:mask},t:{value:0},heat:{value:1},lens:{value:new T.Vector3(0,0,1)}};
const mat=new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`varying vec2 v;uniform sampler2D ride;uniform vec4 drape;uniform float glowLamp;uniform sampler2D sceneMap,other,mask;uniform float t,heat;uniform vec3 lens;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 u){
 vec2 a=floor(u),b=fract(u);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
float fbm(vec2 a){return .55*noise(a)+.27*noise(a*2.08)+.13*noise(a*4.25)+.05*noise(a*8.9);}
vec3 burn(vec2 p){
 float h=p.y;
 vec2 q=vec2(p.x*4.,h*2.1-t*2.25);
 float curl=fbm(q*.79+vec2(0,t*.34));
 q.x+=h*(curl-.5)*2.74;
 float f=fbm(q+vec2(0,1.5*curl));
 float height=(.92-.59*pow(abs(p.x),1.4))*heat;
 float a=height*(.69+1.7*(f-.5))-h;
 float edge=smoothstep(-.04,.04,a);
 vec3 fire=mix(vec3(1.,.216,.012),vec3(1.,.745,.107),smoothstep(.01,.28,a));
 fire=mix(fire,vec3(1.,.99,.71),smoothstep(.31,.66,a));
 return (fire*edge+vec3(.74,.19,.008)*exp(-abs(a)*8.)*.44)*smoothstep(-.085,.015,h)*(1.-smoothstep(.83,1.,abs(p.x)));
}
vec3 curtain(vec3 c,vec2 p,float side,float pull,float speed){
 float h=(p.y-mix(151.,134.,side))/mix(206.,222.,side);
 float x=mix(p.x-911.+h*9.,1164.-p.x-h*14.,side);
 float width=mix(53.,69.,side)*(1.-.61*pull);
 float sway=sin(4.7*h+t*1.35+side)*1.5*h-speed*h*h*5.;
 float hem=width*(.87+.14*h+.041*sin(5.*h+side))+sway;
 float u=(x-sway*h)/hem;
 float a=u*23.56+1.4*sin(h*3.2+u*4.)+.8*sin(13.*u+side)+.25*h*sin(h*7.+t);
 float f=sin(a)+.17*sin(a*2.+.4);
 float edge=min(x,hem-x+f*1.4);
 float dist=min(edge,min((1.-h)*206.+2.7*f,h*206.));
 c*=1.-.5*smoothstep(-24.,4.,dist);
 if(dist< -1.)return c;
 float s=.44+.34*f+.15*cos(a*2.-.3)+.14*noise(vec2(u*21.,h*2.));
 s*=.86+.19*sin(4.*h)+.07*cos(6.*a+2.*h);
 vec3 fabric=vec3(.089,.024,.032)+vec3(.53,.055,.07)*s;
 fabric+=vec3(.23,.14,.105)*pow(max(0.,cos(a-.57)),9.)*(.95-.53*h);
 fabric+=vec3(.39,.24,.19)*exp(-abs(hem-x)*.12)*(.7+.3*f);
 float seam=min(abs(hem-x-4.),abs(hem-x-8.)+ .24);
 seam=min(seam,abs((1.-h)*206.+2.7*f-6.));
 fabric=mix(fabric,vec3(.92,.64,.29)*(.52+.52*s),1.-smoothstep(.34,1.15,seam));
 fabric+=.048*(hash(floor(p*2.))-.5);
 return mix(c,fabric,smoothstep(-1.,.7,dist));
}
vec3 glassView(vec3 c,vec2 p){
 float x=p.x,y=p.y;
 float l=928.-.044*y,r=1153.-.065*y;
 float frame=min(min(x-l,r-x),min(y-(232.-x*.067),303.+.031*x-y));
 frame=min(frame,abs(y-262.+.018*x)-4.);
 frame=min(frame,min(min(abs(x-963.5+.043*y)-2.7,abs(x-1033.5+.051*y)-2.9),abs(x-1109.+.056*y)-2.8));
 if(frame>0.){
  vec4 sky=texture2D(ride,vec2((x-910.)/236.,1.-(y-87.)/320.));
  c=mix(c,sky.rgb,sky.a*smoothstep(0.,2.,frame));
 }
 vec3 fabric=curtain(curtain(c,p,0.,drape.x,drape.z),p,1.,drape.y,drape.w);return mix(c,fabric,smoothstep(0.,2.,y-226.+.079*x)*(1.-smoothstep(299.,312.,y)*(1.-smoothstep(915.,926.,x))));
}

void main(){
 vec2 uv=(v-.5)/lens.z+.5+lens.xy;
 vec2 p=vec2(uv.x,1.-uv.y)*vec2(1200,675);
 float k=texture2D(mask,uv).r;
 vec3 c=mix(texture2D(sceneMap,uv).rgb,texture2D(other,uv).rgb,k);
 vec3 haze=texture2D(sceneMap,uv,3.8).rgb;
 c+=pow(haze,vec3(3.5))*.17;
 vec2 a=(vec2(p.x-768.,435.+(p.x-768.)*.073-p.y))/vec2(86,62);
 float flick=.93+.068*sin(t*10.)+.077*sin(t*16.2)+.1*(noise(vec2(t*6.,0.))-.5);
 c*=1.+(flick*heat-.98)*.65*exp(-.24*dot(a,a));
 if(abs(a.x)<1.43 && a.y>-.23 && a.y<1.58){
  float opening=smoothstep(382.,395.,p.y)*smoothstep(674.,706.,p.x)*(1.-smoothstep(825.,861.,p.x));
  opening*=smoothstep(20.,33.,length(p-vec2(688,357)))*smoothstep(24.,36.,length(p-vec2(768,362)))*smoothstep(24.,38.,length(p-vec2(841,367)));
  vec3 fire=burn(a);
  c=mix(c,max(c,fire),opening);
 }
 c+=vec3(1.,.31,.036)*.54*flick*heat*exp(-1.45*dot(a-vec2(0,.27),a-vec2(0,.27)));
 if(p.x>892.&&p.y>125.&&p.y<374.){
  float backEdge=295.+.028*(p.x-1060.);
  float arm=max(p.y-311.,p.x-1059.+.25*(p.y-295.));
  float chair=smoothstep(-1.,.5,min(min(p.y-backEdge,arm),p.x-1039.+.20*(p.y-311.)));
  c=mix(glassView(c,p),c,chair);
 }
 c*=1.+glowLamp*exp(-length(p-vec2(215,278))*.011);
 float d=length((v-.5)*vec2(1.,.9));
 c*=1.-.46*smoothstep(.35,.76,d);
 c=mix(c,vec3(dot(c,vec3(.25,.68,.07))),.072);
 c=pow(max(vec3(0),c),vec3(1.06,1.045,.996))+vec3(.014,.009,.015);
 c+=.021*(hash(gl_FragCoord.xy+floor(t*19.))-.5);
 gl_FragColor=vec4(c,1.);
}`});
world.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
const {floor,cos,sin,PI}=Math,rng=Math.random,rnd=rand,pick=a=>a[Math.floor(rng()*a.length)];
let zoom=1,goalZoom=1,px=0,py=0,ax=0,ay=0,t=0,down=null,heat=1,snowfall=1;
const found=new Set();
const items=[],active={},levels={};
function entry(name,x,y,w,h,patch,ms=0){
 const obj={name,x,y,w,h,patch,ms,hit:-100};
 items.push({name,obj,act:()=>effect(obj)})
}
let autoRide=false,rideAge=90;
const panels=[0,0].map(()=>({pos:0,target:0,speed:0}));
entry('圣诞贺卡',253,432,146,102);
entry('热可可',123,472,97,81,[94,412,75,53],6);
entry('姜饼',361,466,68,33,[325,446,76,40],5);
entry('桌上蜡烛',349,413,23,79,[337,362,25,37]);
entry('胡桃木桌',230,553,370,91);
entry('阅读椅',1048,466,297,152);
entry('左窗帘',934,231,48,152);
entry('右窗帘',1133,216,60,154);
entry('窗外的月亮',985,201,31,32);
entry('雪夜窗景',1025,238,218,182);
entry('树顶星星',487,120,69,70,[[487,99],[598,335],[644,449],[330,449],[391,280]]);
entry('左烛台',668,273,54,60,[639,230,59,56]);
entry('右烛台',881,271,56,62,[850,233,58,58]);
entry('拐杖糖袜',688,345,61,70);
entry('松绿袜',766,346,64,70);
entry('条纹袜',841,350,64,73);
entry('圣诞花环',782,213,111,124);
entry('吊星',694,208,55,80);
entry('金星挂饰',888,200,57,77);
entry('落地灯',216,281,124,97);
entry('小熊诺尔',639,496,99,174);
entry('水晶球',779,519,92,92);
entry('炉边藏书',773,607,146,77);
entry('壁炉',767,396,292,202);
entry('小火车',464,533,137,46);
for(const [i,[x,y,w,h]] of [[868,528,83,63],[950,599,88,89],[518,589,81,82],[550,500,66,75],[457,484,69,49],[881,604,72,86]].entries()){
 entry(['红礼盒','松绿礼盒','雪花礼盒','缎带礼盒','星光礼盒','金礼盒'][i],x,y,w,h)
}
entry('编织地毯',465,566,342,40);
entry('圣诞树',486,314,277,340);
entry('窗台烛光',991,351,82,42);
entry('屋檐灯串',673,80,1050,114);

function effect(o){

 o.hit=t;
 if(o.name.endsWith('窗帘')){
  const q=panels[+(o.name==='右窗帘')];q.target=1-q.target;return
 }
 if(o.name==='阅读椅'){autoRide=false;goalZoom=1.28;px=-44;py=58;heat=1.12;return}
 if(o.name==='落地灯'){active[o.name]=!active[o.name];return}
 if(o.name==='圣诞树')return;
 if(o.name==='圣诞贺卡'){readLetter();return}
 if(o.name==='壁炉'){heat=heat>.99?.43:1.12;return}
 if(['雪夜窗景','窗外的月亮'].includes(o.name)){
  panels.forEach(p=>p.target=1);rideAge=0;
  if(zoom<1.45||autoRide){px=345;py=-111;goalZoom=2.44;autoRide=true}
  return
 }
 if(o.patch)active[o.name]=o.ms?true:!active[o.name]
}
function aim(x,y){
 const rc=C.getBoundingClientRect();x=((x-rc.left)/rc.width-.5)*1200/zoom+600+ax;y=((y-rc.top)/rc.height-.5)*675/zoom+337.5+ay;
 return items.find(({obj:o},i)=>{
  if(i===5)return x>895&&x<1200&&y<548&&(y>397||x>1033&&y>296);
  if(i===6)return y>151&&y<309&&x>910&&x<958-29*panels[0].pos;
  if(i===7)return y>138&&y<301&&x>1097+37*panels[1].pos&&x<1160;
  if(o.name==='屋檐灯串'&&x<395)return false;
  if(o.name==='圣诞树')return y>146&&y<463&&Math.abs(x-486)<(y-140)*.445+22;
  return Math.abs(x-o.x)<o.w*.5&&Math.abs(y-o.y)<o.h*.5
 })
}
function resize(){
 const sc=Math.max(innerWidth/1200,Math.min(innerHeight/675,innerWidth*1.055/1200));
 const d=Math.min(devicePixelRatio*1.34,2560/(1200*sc));
 r.setPixelRatio(d);r.setSize(1200*sc,675*sc,false);
 F.width=1800;F.height=1013;
}
resize();addEventListener('resize',resize);
function screenPoint(o){
 const a=C.getBoundingClientRect();return [a.left+a.width*(.5+(o.x-600-ax)*zoom/1200),a.top+a.height*(.5+(o.y-337.5-ay)*zoom/675)]
}

/*__SOUNDS__*/
function glitter(x,y,n=21){
 for(let i=0;i<n;i++){
  const o=document.createElement('i');o.textContent=pick(['✦','✧','❄','⋆']);$('confetti').appendChild(o);
  o.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+rnd(10,27)+'px';
  const a=rng()*TAU,d=rnd(57,167);
  o.animate([{transform:'scale(.06)'},{transform:'translate('+sin(a)*d*.72+'px,'+(cos(a)*d*.77-25)+'px)',offset:.46},{transform:'translate('+sin(a)*d+'px,'+(cos(a)*d+30)+'px) rotate(94deg) scale(.28)',opacity:0}],{duration:rnd(630,1220)}).onfinish=()=>o.remove()
 }
}
function sync(){
 $('score').textContent='彩蛋  '+found.size+' / '+items.length;
 [...$('list').querySelectorAll('section button')].forEach((o,i)=>o.classList.toggle('done',found.has(items[i].name)))
}
const original=$('letterBody').textContent;
try{$('letterBody').textContent=localStorage.getItem('noel-letter')??original}catch{}
$('letterBody').oninput=()=>{try{localStorage.setItem('noel-letter',$('letterBody').innerText)}catch{}};
$('restore').onclick=()=>{$('letterBody').textContent=original;$('letterBody').oninput()};
for(let i=0;i<8;i++){
 const o=document.createElement('i');o.style.cssText='left:'+i*12+'%;width:17%;height:'+rnd(12,36)+'%';$('pinery').appendChild(o)
}
for(let i=0;i<63;i++){
 const o=document.createElement('b');o.textContent='✦';o.style.cssText='left:'+rnd(0,98)+'%;top:'+rnd(0,84)+'%;font-size:'+rnd(4,13)+'px';$('pinery').appendChild(o)
}
function readLetter(){$('letterView').showModal()}
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&&d.id==='letterView')d.close()}});
function activate(item,x,y){
 if(!item)return;
 $('guide').style.opacity=0;
 if(musicOn&&bgm.paused)bgm.play().catch(()=>{});
 const fresh=!found.has(item.name);
 if(t-item.obj.hit<(item.name==='小熊诺尔'?3.14:item.name==='小火车'?4.43:item.name.endsWith('礼盒')?4.4:item.name.endsWith('袜')?3.93:0))return;
 found.add(item.name);sync();
 try{playFoley(item.obj.name,x/innerWidth)}catch(error){console.warn('Audio playback',error)}
 item.act(item.obj);
 if(item.name==='炉边藏书'){
  const ticket=document.createElement('div');ticket.className='ticket';ticket.innerHTML='<small>✴　POLAR EXPRESS　✴</small><b>平安夜　→　北极站</b><small>12 / 24　　23:59　　№ 1225</small>';
  $('confetti').appendChild(ticket);setTimeout(()=>ticket.remove(),4200)
 }
 if(fresh&&found.size===items.length)celebrate();
}
let finale=false;
function celebrate(){
 if(starScene||$('letterView').open){finale=true;return}
 finale=false;
 for(let i=0;i<12;i++)setTimeout(()=>glitter(rnd(60,innerWidth-60),rnd(80,innerHeight-80),34),i*205);
 setTimeout(()=>toast('所有秘密都找到了，圣诞快乐！'),1400)
}
$('found').onclick=()=>{$('list').showModal()};
for(const item of items){
 const b=document.createElement('button');b.textContent=item.name;
 b.onclick=()=>{
  $('list').close();autoRide=false;zoom=goalZoom=1;px=py=ax=ay=0;
  requestAnimationFrame(()=>{const [x,y]=screenPoint(item.obj);activate(item,clamp(x,25,innerWidth-25),clamp(y,90,innerHeight-60))})
 };$('list').querySelector('section').appendChild(b)
}
sync();
C.onpointerdown=e=>{down=[e.clientX,e.clientY,px,py];C.setPointerCapture(e.pointerId)};
C.onpointermove=e=>{
 const x=e.clientX,y=e.clientY;

 if(down){autoRide=false;
  const scale=1200/C.clientWidth;
  if(Math.hypot(x-down[0],y-down[1])>5)goalZoom=Math.max(1.22,goalZoom);
  px=down[2]+(down[0]-x)*scale/goalZoom;py=down[3]+(down[1]-y)*scale/goalZoom;return
 }
 const it=aim(x,y);
 C.style.cursor=it?'pointer':'grab';
};
C.onpointercancel=()=>down=null;
C.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)activate(aim(e.clientX,e.clientY),e.clientX,e.clientY);down=null};
C.onwheel=e=>{
 autoRide=false;e.preventDefault();const old=goalZoom;goalZoom=clamp(old*Math.exp(-e.deltaY*.001),1,2.28);
 const move=(1/old-1/goalZoom)*1200/C.clientWidth;
 px+=(e.clientX-innerWidth/2)*move;py+=(e.clientY-innerHeight/2)*move
};
addEventListener('keydown',e=>{if(!starScene&&e.key==='Escape'){autoRide=false;px=py=0;goalZoom=1}});
const elapsed=name=>t-items.find(it=>it.name===name).obj.hit;
/*__TOYS__*/
function patch(dt){
 let changed=false;
 for(const {obj:o} of items){
  if(!o.patch)continue;
  if(o.ms&&t-o.hit>o.ms)active[o.name]=false;
  const a=levels[o.name]||0,b=+!!active[o.name],v=a+clamp(b-a,-dt*2.35,dt*2.35);levels[o.name]=v;
  if(v!==a)changed=true
 }
 if(!changed)return;
 m.clearRect(0,0,1200,675);m.fillStyle='white';
 for(const {obj:o} of items){
  if(!levels[o.name])continue;
  m.globalAlpha=levels[o.name]**2*(3-2*levels[o.name]);m.beginPath();
  if(Array.isArray(o.patch[0])){for(const v of o.patch)m.lineTo(...v);m.closePath()}
  else m.roundRect(...o.patch,5);
  m.fill()
 }
 mask.needsUpdate=true
}
const dust=Array.from({length:300},()=>[rng(),rng(),rng(),rng()]);
function light(x,y,s,alpha,c='255,158,49'){
 ctx.globalAlpha=clamp(alpha,0,1);const g=ctx.createRadialGradient(x,y,0,x,y,s);
 g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.26,'rgba('+c+',.35)');g.addColorStop(1,'rgba('+c+',0)');
 ctx.fillStyle=g;ctx.fillRect(x-s,y-s,2*s,2*s)
}
function flurry(x,y,w,h,v,n){
 for(const [a,b,c,d] of dust.slice(0,n)){
  const p=x+w*a+sin(t+27*c)*3,q=y+h*((b+t*v*(.23+.24*c))%1);
  ctx.globalAlpha=.34+d*.62;ctx.fillStyle='#e2f4ff';ctx.beginPath();ctx.arc(p,q,.37+d,0,TAU);ctx.fill()
 }
}
const steam=[];let lastPuff=-1;
function overlay(){
 const g=ctx,N=lamps.anchors;
 g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,1200,676);g.save();
 g.translate(600,337.5);g.scale(zoom,zoom);g.translate(-600-ax,-337.5-ay);
 g.globalCompositeOperation='lighter';
 const blue=active['树顶星星'],rush=elapsed('屋檐灯串')<5;
 for(let i=0;i<lamps.points.length;i++){
  const [u,v,s]=lamps.points[i],x=u*1200,y=v*675;
  if(x>362&&x<633&&y>130&&i%3!==0)continue;
  const f=.5+.5*sin(t*(rush?7:1.8)+i*53);
  light(x,y,9+s*490,.11+f*.29,blue&&x>405&&x<788?'95,163,255':'255,149,31')
 }
 light(486,119,94,.49+.076*sin(t*2),blue?'89,173,255':'255,171,33');
 light(486,119,29,.79);light(985,201,66,.29,'136,201,255');
 for(const [j,[x,y]] of [...N.lanterns,N.taper].entries()){
  const level=levels[j<3?'左烛台':j<6?'右烛台':'桌上蜡烛']||0;
  light(x*1200,y*675,34,(1-level)*(.49+.084*sin(t*8+j*11)))
 }
 for(let i=0;i<3;i++)light(971+i*21,342-(i%2)*18,23,.28+.09*sin(t*10+i)+.52*Math.exp(-elapsed('窗台烛光')*.6));
 const ageTree=elapsed('圣诞树');
 if(ageTree<5)for(const [a,b,c,d] of dust){
  let z=ageTree-b*2.3;if(z<0||z>2.4)continue;
  const h=Math.min(1,z*.87),theta=a*TAU+h*5;
  light(486+sin(theta)*(h*144+6)*(.5+c*.6),119+h*308+d*33+Math.max(0,z-1.15)*73,3+c*7,(1-z/2.4)*.86,blue?'129,209,255':'255,185,49')
 }
 for(const {obj:o} of items){
  const age=t-o.hit-.42;if(age<0||age>2.6||!o.name.endsWith('礼盒'))continue;
  const x=o.x,y=o.y-o.h*.36;
  light(x,y,49,.86*Math.exp(-age*1.3));
  for(const [a,b,c,d] of dust.slice(0,48)){
   const k=age-b*.3;if(k<0)continue;
   light(x+(c-.5)*k*85,y-(70+80*a)*k+58*k*k,2+5*d,(1-k*.63)*.45)
  }

 }

 for(let i=0;i<44;i++){
  const [a,b,c,d]=dust[i];const x=(a*1200+8*t)%1200,y=(b*675+675-t*(3+c*3)%675)%675;
  light(x,y,1.7+d*2.6,.09+.07*sin(t+a*47),'255,215,137')
 }
 const f=elapsed('水晶球');if(f<8){g.save();g.beginPath();g.arc(779,517,38,0,TAU);g.clip();flurry(739,477,80,84,1.44,88);light(779,517,44,.22);g.restore()}
 for(let i=0;i<28;i++){
  const u=(t*.368+i/28)%1;
  light(136+sin(u*6+t)*u*13,438-u*72,4+u*16,.052*(1-u),'218,226,238')
 }
 if(elapsed('小火车')<4.42&&t-lastPuff>.051){
  lastPuff=t;steam.push([t,...toys.stack])
 }
 while(steam.length&&t-steam[0][0]>1.24)steam.shift();
 for(const [birth,x,y] of steam){
  const u=(t-birth)/1.24;
  light(x+sin(birth*11+u*3)*u*9-14*u,y-63*u,4+u*16,.16*(1-u),'217,217,214')
 }
 for(const [p,b,c,d] of dust.slice(0,40)){
  const k=(b+t*(.28+d*.31))%1;
  light(720+98*p+8*sin(k*6+d*8),438-62*k,1+c*2.3,(1-k)*heat)
 }
 const spin=elapsed('圣诞花环');
 if(spin<5)for(let i=0;i<58;i++)light(783+44*cos(t*4-i*.044),210+44*sin(t*4-i*.044),11,.5*(1-i/58));
 for(const name of ['吊星','金星挂饰','编织地毯']){
  const age=elapsed(name);if(age>3.4)continue;
  for(let i=0;i<78;i++){
   const p=(age+i*.27)%3.4;
   if(name==='编织地毯')light(487+208*sin(p*1.47),532+47*cos(p*1.47),8,.57);
   else light((name==='吊星'?690:886)+sin(i*4)*112,108+p*144,5,.58)
  }
 }
 g.restore()
}
let last=0;
function tick(now){
 requestAnimationFrame(tick);if(starScene||document.hidden||now-last<20)return;
 if(finale&&!$('letterView').open)celebrate();const dt=Math.min(.09,(now-last)/1000);last=now;t+=dt;const k=1-Math.exp(-dt*10);
 if(!team)team=createSleigh(outdoors,true);
 {
  rideAge+=dt;team.windowFlight(rideAge-.52);
  const oc=outdoors.getContext('2d');
  for(const [a,b,c,d] of dust){oc.fillStyle='rgba(210,235,255,'+(.28+.6*d)+')';oc.beginPath();oc.arc(a*660+8*sin(t+9*c),900*((b+t*(.037+.062*c))%1),.7+2*d,0,TAU);oc.fill()}
  ride.needsUpdate=true
 }
 if(autoRide&&rideAge>8.76){autoRide=false;goalZoom=1;px=py=0}
 zoom+=(goalZoom-zoom)*(autoRide||rideAge<10.?1-Math.exp(-dt*2.3):k);
 for(const q of panels){
  for(let i=0;i<5;i++){q.speed+=((q.target-q.pos)*48-q.speed*11)*dt/5;q.pos+=q.speed*dt/5}
 }
 U.drape.value.set(panels[0].pos,panels[1].pos,panels[0].speed,panels[1].speed);

 U.glowLamp.value+=((active['落地灯']?-.76:0)-U.glowLamp.value)*k;

 const a=1-1/goalZoom;px=clamp(px,-600*a,600*a);py=clamp(py,-337*a,337*a);
 const f=1-1/zoom;
 ax=clamp(ax+(px-ax)*k,-598*f,598*f);ay=clamp(ay+(py-ay)*k,-336*f,336*f);
 if(autoRide||(rideAge>8.76&&rideAge<10.4&&goalZoom===1)){ax=580*f;ay=-187*f}
 U.lens.value.set(ax/1200,-ay/675,zoom);U.t.value=t;U.heat.value+=(heat-U.heat.value)*k;
 if(trainVoice&&elapsed('小火车')>=1.88)stopLocomotive();
 patch(dt);r.render(world,cam);toys.draw();overlay()
}
requestAnimationFrame(tick);
})();
