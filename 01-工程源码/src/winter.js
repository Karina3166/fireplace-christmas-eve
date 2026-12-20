/* 天幕与雪花 */
(function snowfall(){
  const canvas=$('snow'),ctx=canvas.getContext('2d');
  let w,h,flakes=[],last=0;
  const sparkle=(x,y,size)=>{
    ctx.beginPath();
    ctx.moveTo(x,y-size*3);ctx.lineTo(x+size*.35,y-size*.38);
    ctx.lineTo(x+size*2.4,y);ctx.lineTo(x+size*.35,y+size*.38);
    ctx.lineTo(x,y+size*3);ctx.lineTo(x-size*.35,y+size*.38);
    ctx.lineTo(x-size*2.4,y);ctx.lineTo(x-size*.35,y-size*.38);
    ctx.closePath();ctx.fill();
  };
  function resize(){
    w=innerWidth;h=innerHeight;
    let ratio=Math.min(1.5,devicePixelRatio);
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio);
    flakes=Array.from({length:Math.min(480,Math.floor(w*h/3600)+68)},()=>({
      x:rand(0,w),y:rand(0,h),r:.37+Math.pow(Math.random(),3)*1.95,ph:rand(0,6.28),star:Math.random()<.086
    }));
  }
  function paint(t){
    requestAnimationFrame(paint);
    if(!starScene||t-last<33)return;
    const dt=Math.min(80,t-last)/1000;last=t;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#e8faff';
    for(const s of flakes){
      s.y+=(s.star?1:11+9*s.r)*dt;
      s.x+=dt*(4+6*Math.sin(t*.0007+s.ph));
      if(s.y>h+6){s.y=-4;s.x=rand(0,w)}
      if(s.x>w+4)s.x=-3;
      ctx.globalAlpha=(s.star?.62:.48)+.27*Math.sin(t*.0017+s.ph);
      if(s.star)sparkle(s.x,s.y,s.r+1);
      else{ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}
    }
  }
  resize();addEventListener('resize',resize);
  requestAnimationFrame(paint);
})();

function startTreeIntro(){
  const box=$('treeIntro');
  if(treeIntroPlayed || matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('treeUI').classList.add('show');return
  }
  treeIntroPlayed=true;birthTime=performance.now();
  treeIntroDone=()=>{
    treeIntroDone=null;box.classList.remove('show');
    $('treeUI').classList.add('show');
  };
  box.classList.add('show');box.onclick=treeIntroDone;
}
$('enterTree').onclick=()=>{
  document.dispatchEvent(new Event('leave-cabin'));
  try{initThree()}catch(err){
    console.error(err);toast('请用开启了硬件加速的 Chrome 或 Edge 查看圣诞树');return
  }
  document.body.classList.remove('reading');$('letterView').close();
  $('cardView').classList.remove('show');
  document.body.classList.add('tree-open');
  if(stage==='photo')photoBack();
  scat=scatTarget=0;yawOff=0;pitchOff=0;camR=camRT=13.6;orbitA=0;
  $('town').style.setProperty('--town',1);
  ice.age.value=3;
  startTreeIntro();skyRide.reset();
};
$('backCard').onclick=()=>{
  stopGesture(true);
  if(stage==='photo')photoBack();
  skyRide.cancel();starScene=false;dragging=false;
  for(const c of cards){c.el.style.opacity='0';c.el.style.pointerEvents='none'}
  photoHidden=true;scat=scatTarget=0;
  closeEditor();
  document.body.classList.remove('tree-open','scattered');
  $('treeUI').classList.remove('show');
  showCard(true);
};
loadPhotos();
