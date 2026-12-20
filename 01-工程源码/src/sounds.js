// Trimmed CC0 field recordings. Samples are embedded as 32 kHz mono PCM.
const recordings=__RECORDINGS__,recordingCredits=__RECORDING_CREDITS__;
const takes=new Map();
let ac,trainVoice=null;
function recordedBuffer(key){
 if(takes.has(key))return takes.get(key);
 const samples=atob(recordings[key]),buf=ac.createBuffer(1,samples.length/2,32000);
 const out=buf.getChannelData(0);
 for(let i=0;i<out.length;i++){
  const word=samples.charCodeAt(2*i)|(samples.charCodeAt(2*i+1)<<8);
  out[i]=((word<<16)>>16)/32768
 }
 takes.set(key,buf);return buf
}
function stopLocomotive(){
 if(!trainVoice)return;
 trainVoice.stop();trainVoice=null
}
document.addEventListener('leave-cabin',stopLocomotive);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLocomotive()});
function playFoley(name,location){
 if(!effectsOn)return;
 ac??=new AudioContext();ac.resume().catch(()=>{});
 if(!effectsBus){
  effectsBus=ac.createGain();effectsBus.gain.value=.83;
  const limit=ac.createDynamicsCompressor();limit.threshold.value=-10;limit.ratio.value=5;
  limit.attack.value=.004;limit.release.value=.16;
  effectsBus.connect(limit).connect(ac.destination)
 }
 const now=ac.currentTime;
 function cue(key,delay=0,volume=1){
  const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner();
  src.buffer=recordedBuffer(key);gain.gain.value=volume;
  pan.pan.value=clamp((location-.5)*.92,-.5,.5);
  src.connect(gain).connect(pan).connect(effectsBus);
  src.onended=()=>{if(src===trainVoice)trainVoice=null;src.disconnect();gain.disconnect();pan.disconnect()};
  src.start(now+delay);return src
 }
 if(name==='小火车'){
  stopLocomotive();
  trainVoice=cue('train',0,.82);
  return
 }
 if(name.endsWith('礼盒')){
  const i=['金礼盒','缎带礼盒','星光礼盒','雪花礼盒','红礼盒','松绿礼盒'].indexOf(name);
  cue(['flap','box','paper'][i%3],0,.85);cue('lid',4.03,.61);return
 }
 if(name.endsWith('窗帘')){
  cue(panels[+(name==='右窗帘')].target?'draw':'rail');return
 }
 if(['桌上蜡烛','左烛台','右烛台'].includes(name)){
  cue(active[name]?'strike':'blow',0,.84);return
 }
 switch(name){
  case '圣诞贺卡':cue('page');break;
  case '热可可':cue('stir',0,.69);cue('ceramic',1.29);break;
  case '姜饼':cue('crunch');break;
  case '胡桃木桌':cue('knock');break;
  case '阅读椅':cue('chair');break;
  case '窗外的月亮':case '雪夜窗景':
   if(panels.some(p=>p.pos<.85))cue('rail',0,.62);
   cue('sleigh',.58);break;
  case '窗台烛光':cue('strike');break;
  case '落地灯':case '屋檐灯串':cue('switch');break;
  case '小熊诺尔':cue('cloth',.12,.67);cue('soft',1.87,.58);break;
  case '水晶球':cue('glass');break;
  case '炉边藏书':cue('book');break;
  case '壁炉':cue('fire',0,heat>.99?.65:1.16);break;
  case '编织地毯':cue('soft');break;
  case '条纹袜':cue('soft',0,.48);cue('bell',.38);break;
  case '拐杖糖袜':case '松绿袜':cue('cloth',0,.57);break;
  case '圣诞花环':case '圣诞树':case '金星挂饰':cue('jingle',.04,.84);break;
  case '树顶星星':case '吊星':cue('bell',.07,.82);break;
 }
}
