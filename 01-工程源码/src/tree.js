/* 星尘圣诞树。每一点都有空间位置、光色、相位和离散终点。
   树冠、螺旋、光晕和地面涟漪均由加色混合的光点组成。 */
let renderer,scene,camera,starScene=false,ice;
let time=0,frame=0,orbitA=0,yawOff=0,pitchOff=0,camR=13.6,camRT=13.6;
let dragging=false,lx=0,ly=0;
const SCATTER_SEC=.82, RETURN_SEC=1.68;
let stage='tree',scat=0,scatTarget=0,stageLockUntil=0;
let treeIntroPlayed=false,treeIntroDone=null,birthTime=0;
let coolTarget=0;
const gentleMotion=matchMedia('(prefers-reduced-motion: reduce)');
function lightCrown(){
  if(!starScene || stage!=='tree' || gentleMotion.matches || ice.age.value<.45)return;
  ice.age.value=0;
}
function tapCrown(x,y){
  if(!starScene || stage!=='tree' || scat>.08 || !ice.star.visible)return;
  const p=ice.star.position.clone().project(camera);
  const cx=(p.x+1)*innerWidth/2,cy=(1-p.y)*innerHeight/2;
  if(Math.hypot(x-cx,y-cy)<Math.max(32,innerHeight*.058*13.6/camR)){lightCrown();skyRide.call()}
}
$('colorBtn').onclick=()=>{
  coolTarget=1-coolTarget;
  $('colorBtn').setAttribute('aria-pressed',String(!!coolTarget));
  $('colorBtn').querySelector('span').textContent=coolTarget?'鎏金':'冰蓝';
  document.body.classList.toggle('moonlight',!!coolTarget);
};
function smooth(a,b,x){
  const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);
}

function buildTree(){
  const T=THREE;
  let seed=25122026;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const r=(a,b)=>a+(b-a)*rnd(),gauss=()=>rnd()+rnd()+rnd()-1.5;
  const sin=Math.sin,cos=Math.cos, pow=Math.pow;
  const tree=new T.Group();scene.add(tree);
  const clock={value:0},spread={value:0},sz={value:720},rise={value:1},cool={value:0};
  const age={value:3};
  const common={t:clock,spread,rise,scaleH:sz,cool,age};
  // 开场和散开共享同一组极坐标。星尘沿树心的半径飞出，镜头转动时背光层会自然退暗。
  const commonVertex=`
    attribute vec4 info;
    attribute vec3 goal;
    uniform float t,spread,scaleH,rise,cool,age;
    varying vec3 tint;
    varying float energy;
    varying float shell;
    varying float phase;
    vec2 turn(vec2 v,float a){return vec2(v.x*cos(a)+v.y*sin(a), v.y*cos(a)-v.x*sin(a));}
    void main(){
      float base=info.x;
      float light=info.y;
      float seed=info.z;
      float hue=info.w;
      phase=seed;
      vec3 p=position;
      float h=clamp(p.y/8.45,0.,1.);
      float pulse=.5+.5*sin(seed*37.+t*(1.11+fract(8.*seed)*1.72));
      float scatter=1.-pow(1.-spread,2.65);
      float tip=rise*1.35-.15;
      float gather=1.-smoothstep(0.,1.,(tip-h+.055+seed*.065)/.34);
      float moving=max(gather,scatter);
      float flash=1.-smoothstep(0.,.105,abs(h-tip+.20));
      vec3 cold=mix(vec3(.14,.42,1.),vec3(.56,.94,1.),smoothstep(.02,.65,hue));
      cold=mix(cold,vec3(.98,.86,1.),smoothstep(.6,.98,hue));
      vec3 gold=mix(vec3(1.,.38,.09),vec3(1.,.77,.33),smoothstep(.0,.46,hue));
      gold=mix(gold,vec3(1.,.965,.81),smoothstep(.41,.9,hue));
      tint=mix(gold,cold,cool);
      shell=0.;
      #if TYPE==0 || TYPE==1
        // 以原作的锥形星云为主体，折入细小的波纹，避免整片光点同步闪灭
        p.xz=turn(p.xz,t*.018+sin(seed*32.+t*.53)*.026);
        p.y+=sin(17.*seed+t*.69)*.031;
        float ripple=.55+.45*cos(8.5*p.y+atan(p.x,p.z)*2.-t*.85);
        light*=(.55+.45*pulse)*(.78+.33*ripple);
        base*=.90+.2*pulse;
        if(seed>.908)tint=mix(vec3(.39,.73,1.),vec3(1.,.74,.43),cool);
        if(seed<.035)tint=vec3(1.,.42,.48);
      #elif TYPE==2 || TYPE==3
        // 流星尾迹沿一条弧线依次点亮
        p.xz=turn(p.xz,-.089*t);
        float train=pow(.5+.5*cos(38.*h-2.2*t),8.);
        light*=.74+.44*pulse+.52*train;
        base*=1.+train*.22;
        tint=mix(mix(vec3(1.,.54,.13),vec3(1.,.935,.64),hue),
                 mix(vec3(.12,.59,1.),vec3(.73,.97,1.),hue),cool);
      #elif TYPE==4
        // 宝石色散光
        if(hue<.14)tint=vec3(1.,.11,.15);
        else if(hue<.26)tint=vec3(.06,.72,1.);
        else if(hue<.34)tint=vec3(.61,.24,1.);
        else if(hue<.44)tint=vec3(.13,1.,.74);
        else if(hue<.60)tint=vec3(1.,.40,.23);
        tint=mix(tint,cold,.67*cool);
        light*=.68+.45*pulse;
      #elif TYPE==5
        light*=.035+1.44*pow(pulse,6.);
        base*=.61+.55*pulse;
      #elif TYPE==13
        float arc=t*.28;
        p.xz=turn(p.xz,arc);
        float fire=pow(.5+.5*sin(18.4*h-2.*t),12.);
        light*=(.21+.96*fire)*(.63+.42*pulse);
        base*=1.+.38*fire;
        tint=mix(vec3(1.,.73,.37),vec3(.51,.83,1.),cool);
      #elif TYPE==7
        tint=mix(mix(vec3(.60,.22,.048),vec3(1.,.87,.51),hue),cold,cool);
        if(seed<.33)tint=mix(vec3(.13,.66,.87),vec3(.65,.42,.99),cool);
        light*=.68+.52*pulse;
      #elif TYPE==8 || TYPE==9
        tint=mix(mix(vec3(1.,.44,.08),vec3(1.,.98,.85),hue),cold,cool);
        light*=.84+.28*pulse;
      #elif TYPE==10 || TYPE==11
        if(hue<.14)tint=vec3(1.,.20,.17);
        else if(hue<.36)tint=vec3(.06,.53,1.);
        else if(hue<.56)tint=vec3(.08,1.,.78);
        else if(hue<.86)tint=vec3(1.,.55,.13);
        else tint=vec3(.99,.37,.51);
        tint=mix(tint,cold,.81*cool);
        light*=.8+.33*pulse;
      #elif TYPE==12
        light*=.4+.77*pulse;
      #elif TYPE==6
        p.xz=turn(p.xz,.06*t);
        gather=0.;moving=scatter;
        light*=smoothstep(0.,.15,rise)*(.53+.61*pulse);
      #endif
      // 散开时所有层使用同一个中心，镜头固定，径向飞行与照片星空分开绘制。
      vec3 origin=vec3(0.,3.81,0.);
      #if TYPE==14
        gather=0.;
        shell=1.;
        vec3 dest=goal;
        dest.y+=.08*sin(12.56*seed+t)+.48*sin(3.14159+6.28*seed);
        p=mix(origin,dest,scatter);
        float q=.5+.5*sin(t*(1.3+fract(seed*6.28)*2.)+31.4*seed);
        tint=mix(vec3(.23,.85,1.),vec3(1.,.81,.54),smoothstep(.1,.75,hue));
        if(seed>.58)tint=vec3(.18,.61,1.);
        if(seed>.78)tint=vec3(.72,.62,1.);
        light=(.23+.77*q*q)*.315*smoothstep(.06,.65,spread);
        base=mix(.012,.052,fract(seed*67.))*.78;
      #else
        if(spread>0.){
          vec3 v=p-origin;
          vec3 dir=normalize(v+.36*normalize(goal-origin));
          float distanceOut=(4.5+seed*12.+2.*hue)*scatter;
          p+=dir*distanceOut;
          light*=(1.+.74*sin(3.14159*min(1.,spread*5.)))*(1.-smoothstep(.02,.68,spread));
          base*=1.-.56*smoothstep(.01,.60,spread);
        }
      #endif
      // 入场时从冰面向上收拢成形，远端保留一道彗尾
      if(gather>0.){
        p.xz=turn(p.xz,3.85*gather)*(1.+gather*1.21);
        p.y-=3.35*gather;
        p.xz+=goal.xz*.13*gather;
        light*=(1.-gather)*(1.+1.8*flash);
      }

      vec4 view=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*view;
      float nearZ=dot(normalize(vec2(cameraPosition.x,cameraPosition.z)),p.xz);
      float front=smoothstep(-.74,.82,nearZ/max(.25,length(p.xz)));
      #if TYPE==2 || TYPE==3
        light*=.105+.895*front;
      #elif TYPE==13
        light*=.35+.65*front;
      #elif TYPE>=7 && TYPE!=14
        light*=.031+.969*smoothstep(-.43,.44,nearZ/max(.25,length(p.xz)));
      #elif TYPE!=6
        light*=mix(.26+.74*front,1.,shell);
      #endif
      #if TYPE!=6
        if(age<2.4){
          float halo=1.-smoothstep(.0,.15,abs(h-(1.09-.63*age)));
          light*=1.+.56*halo;
          base*=1.+.09*halo;
        }
      #endif
      energy=light;
      gl_PointSize=clamp(scaleH*base/max(3.,-view.z),1.12,160.);
    }`;
  const commonFragment=`
    varying vec3 tint;
    varying float energy;
    varying float shell;
    varying float phase;
    void main(){
      vec2 xy=gl_PointCoord*2.-1.;
      float d=length(xy);
      if(d>1.)discard;
      float spot;
      vec3 c=tint;
      #if TYPE==4
        spot=.6*exp(-6.7*d)+.43*exp(-54.*d*d)+.78*(1.-smoothstep(.07,.158,d));
        c+=.8*(1.-smoothstep(.01,.082,d));
      #elif TYPE==11
        spot=.36*pow(1.-d,1.64)+.28*(1.-smoothstep(.34,.62,d));
      #elif TYPE==5 || TYPE==12
        vec2 q=abs(xy);
        float crossRay=exp(-61.*min(q.x,q.y))+.50*exp(-76.*abs(q.x-q.y));
        spot=crossRay*pow(1.-d,1.6)+.71*exp(-6.2*d)+.84*exp(-135.*d*d);
        c+=vec3(.20,.22,.35)*exp(-20.*d*d);
      #elif TYPE==3
        spot=.79*pow(1.-d,3.);
      #else
        spot=mix(1.-smoothstep(.0,1.,d),exp(-3.2*d*d),.45);
        if(shell>.01)spot=mix(spot,1.-smoothstep(.04,1.,d),shell);
      #endif
      float a=spot*energy;
      gl_FragColor=vec4(c*a,a*a*shell);
    }`;
  const additive={transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation};
  function field(type,count,place){
    const pos=new Float32Array(3*count),info=new Float32Array(4*count),goal=new Float32Array(3*count);
    for(let i=0;i<count;i++){
      const [a,y,radius,size,light,hue]=place(i,count);
      pos[3*i]=sin(a)*radius;pos[3*i+1]=y;pos[3*i+2]=cos(a)*radius;
      info.set([size,light,rnd(),hue],4*i);
      const d=r(7.6,15.2),u=r(-1,1),az=rnd()*TAU;
      goal.set([d*cos(az)*Math.sqrt(1-u*u),4.4+u*d*.78,d*sin(az)*Math.sqrt(1-u*u)],3*i);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setAttribute('goal',new T.BufferAttribute(goal,3));
    g.setAttribute('info',new T.BufferAttribute(info,4));
    const m=new T.ShaderMaterial({...additive,defines:{TYPE:type},uniforms:common,
      vertexShader:commonVertex,fragmentShader:commonFragment});
    const mesh=new T.Points(g,m);mesh.frustumCulled=false;tree.add(mesh);
    if(type===0){
      const ring=new T.Points(g,new T.ShaderMaterial({...additive,defines:{TYPE:14},uniforms:common,
        vertexShader:commonVertex,fragmentShader:commonFragment}));
      ring.frustumCulled=false;ring.name='photoDust';tree.add(ring);
    }
  }
  // 锥面轮廓沿用原来的 1.08 次方曲线，交错的远近粒子保留透光的空隙。
  const H=8.36;
  const R=h=>3.26*pow(Math.max(0,1-h),1.08)+.035;
  field(0,26000,(i)=>{
    const h=1-pow(rnd(),.584);
    const a=(i%16)/16*TAU+h*TAU*4.2+r(-.27,.27);
    const wave=.045*sin(a*3-h*40)+.045*sin(h*58+a);
    const d=R(h)*(.44+.47*Math.sqrt(rnd())+wave);
    const size=.018+.036*pow(rnd(),2);
    return [a,.17+H*h+gauss()*.065,d,size,r(.29,.79),rnd()];
  });
  field(1,15800,(i)=>{
    const h=1-pow(rnd(),.60),a=i*.618*TAU+r(-.29,.29);
    const th=h*TAU*8.35-a*.95;
    const d=R(h)*(1.005+.052*cos(th)+gauss()*.13);
    return [a,.14+H*h+.07*sin(th),d,r(.012,.032),r(.08,.38),rnd()];
  });
  // 每一圈都由三股有粗细变化的金粉组成，中间留出夜色
  function path(t){
    const a=TAU*(3.97*t-.194)+.09*sin(t*22);
    const y=.33+(H-.23)*t+.085*sin(2*a+.3)*(1-t);
    return [a,y,R(t)*(1.07+.032*cos(2.3*a))+.052];
  }
  field(2,12300,(i,n)=>{
    const t=1-pow(1-i/n,.65),[a,y,d]=path(t);
    const width=(1-.59*t)*(.7+.48*sin(a*1.6));
    const offset=((i%3)-1)*.076*sin(41*t)+gauss()*(i%5?.038:.22)*width;
    return [a,y+offset,d+offset*.44+r(-.02,.02),r(.018,.045),r(.26,.65),rnd()];
  });
  field(3,1850,(i,n)=>{
    const [a,y,d]=path(i/n);return [a,y,d,.22+rnd()*.23,r(.026,.095),r(.15,.49)];
  });
  field(4,288,()=>{
    const h=(1-pow(rnd(),.54))*.972;
    return [rnd()*TAU,.25+H*h,R(h)*r(.94,1.075),r(.22,.67)*(1-h*.32),r(.61,1.25),rnd()];
  });
  field(5,480,()=>{
    const h=1-pow(rnd(),.58);
    return [rnd()*TAU,.12+H*h,R(h)*r(.93,1.18)+rnd()*.13,r(.23,.73),r(.59,1.25),r(.34,.94)];
  });
  // 脚下星尘向外晕开，几条细密的同心圆在缓缓旋转
  field(6,10400,(i,n)=>{
    const a=rnd()*TAU,u=i%5;
    let d=u<2?Math.sqrt(rnd())*r(4,6):[0,0,3.72,4.31,5.27][u]+gauss()*(i%3?.027:.12);
    return [a,.012+rnd()*.052,d,r(.009,.046),r(.06,.34)*(u===4?.58:1),rnd()];
  });
  // 一颗伸展的星芒由单独的光学光斑和金色切面星拼合
  adornStardust({field,rnd,r,gauss,R,H});
  field(13,4900,(i,n)=>{
    const h=i/n,a=TAU*(.08+h*2.65);
    const spark=i%4!==0;
    const u=spark?.058:.29;
    return [a,.14+8.46*h+gauss()*u,R(h)+(.21+.86*(1-h))+.24*sin(25*h)+gauss()*u,
      r(.009,.040)+(i%23===0?.035:0),r(.29,1.14),rnd()];
  });
  const star=makeCrown(T,additive,common);
  scene.add(star);star.position.set(0,8.87,0);
  const cascade=makeCascade(T,additive,common,r,gauss);
  tree.add(cascade);
  return {tree,star,clock,spread,sz,rise,cool,cascade,age};
}

function makeCrown(T,additive,uniforms){
  const crown=new T.Group();
  const tex=canvasTex(640,640,(c,w,h)=>{
    c.translate(320,320);
    function point(i){
      const a=i*Math.PI/5-Math.PI/2;
      return [Math.cos(a)*(i%2?122:298),Math.sin(a)*(i%2?122:298)];
    }
    for(let i=0;i<10;i++){
      const a=point(i),b=point(i+1);
      const g=c.createLinearGradient(0,0,...(i%2?b:a));
      g.addColorStop(0,i%2?'#fff6b9':'#fffdf0');
      g.addColorStop(.54,i%2?'#ffa639':'#fff1a8');
      g.addColorStop(1,'#fffdea');
      c.beginPath();c.moveTo(0,0);c.lineTo(...a);c.lineTo(...b);c.closePath();
      c.fillStyle=g;c.fill();c.lineWidth=3;c.strokeStyle='#ffed99';c.stroke();
    }
    c.beginPath();c.moveTo(...point(0));
    for(let i=1;i<=10;i++)c.lineTo(...point(i));
    c.lineWidth=10;c.strokeStyle='#fffbd1';c.stroke();
  });
  const common={...uniforms,starMap:{value:tex},shimmer:{value:0}};
  const vertexShader=`varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const fragmentShader=`varying vec2 st;
    uniform sampler2D starMap;
    uniform float t,cool,shimmer;
    void main(){
      vec2 p=abs(st);float d=length(p);
      vec3 glow=mix(vec3(1.,.55,.145),vec3(.27,.69,1.),cool);
      float x=exp(-150.*p.y)*exp(-3.5*p.x);
      float y=exp(-190.*p.x)*exp(-5.*p.y);
      float k=exp(-100.*abs(p.x-p.y))*exp(-7.*d);
      float brightness=.22*exp(-4.*d)+.44*exp(-11.*d)+.98*exp(-22.*d);
      brightness+=(.6*x+.52*y+.40*k)*(.94+.22*sin(t*2.2));
      vec3 c=glow*brightness*(1.+1.7*shimmer);
      vec2 uv=st*2.93+.5;
      vec4 sampleStar=texture2D(starMap,clamp(uv,0.,1.));
      vec3 starColor=mix(sampleStar.rgb,sampleStar.bgr,cool);
      c=mix(c,starColor+.10*glow,sampleStar.a);
      gl_FragColor=vec4(c*(1.-smoothstep(.7,1.,d)),0.);
    }`;
  const m=new T.ShaderMaterial({...additive,uniforms:common,vertexShader,fragmentShader});
  const star=new T.Mesh(new T.PlaneGeometry(5.93,5.93),m);crown.add(star);
  crown.userData.flash=common.shimmer;return crown;
}

/* 一次渲染粒子，第二次合成柔光与倒影。在照片模式保留原有的透明散射效果。 */
function starlightPass(){
  const T=THREE,high=renderer.capabilities.isWebGL2;
  const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false,
    minFilter:high?T.LinearMipmapLinearFilter:T.LinearFilter,generateMipmaps:high});
  const u={source:{value:rt.texture},t:ice.clock,base:{value:.2},reveal:ice.spread};
  const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
    defines:{MIPS:high?1:0},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D source;uniform float t,base,reveal;varying vec2 v;
      float hash(float a){return fract(sin(a)*43758.545);}
      void main(){
        vec4 original=texture2D(source,v);
        vec3 lit=original.rgb;
        float photo=smoothstep(.37,.98,reveal);
        #if MIPS==1
          vec3 glow=texture2D(source,v,2.4).rgb*.24+texture2D(source,v,4.1).rgb*.21+texture2D(source,v,6.1).rgb*.145;
          lit+=glow*vec3(1.,.87,.83);
        #endif
        float d=base-v.y;
        if(d>0. && reveal<1.){
          float n=sin(v.y*593.+v.x*9.+t*.64)+sin(852.*v.y+v.x*5.-t)+hash(floor(v.y*760.)*.17);
          vec2 p=vec2(v.x+n*(.0016+.009*d),base+d*1.5+.0045*n);
          vec3 reflection=texture2D(source,p,1.3).rgb;
          lit+=reflection*.32*(1.-smoothstep(.0,.185,d));
        }
        vec3 c=mix(lit,pow(max(original.rgb,vec3(0.)),vec3(.47)),photo);
        gl_FragColor=vec4(c,mix(max(c.r,max(c.g,c.b))*.75,original.a,photo));
      }`});
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
  const q=new T.Vector3();
  return {target:rt,render(){
    renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);
    q.set(0,.0,0).project(camera);u.base.value=(q.y+1)*.5-.051;
    renderer.render(post,flat);
  }};
}
function initThree(){
  if(renderer){starScene=true;return}
  renderer=new THREE.WebGLRenderer({canvas:$('stage'),alpha:true,antialias:false,powerPreference:'high-performance'});
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,120);
  ice=buildTree();ice.pass=starlightPass();
  const resize=()=>{
    const ar=innerWidth/Math.max(1,innerHeight),narrow=clamp((.86-ar)/.4,0,1);
    camera.aspect=ar;
    const zoom=Math.max(12.72,(8.6-1.5*narrow)/ar);
    camera.fov=Math.atan(zoom/27.2)*360/Math.PI;
    camera.updateProjectionMatrix();
    ice.tree.scale.set(1-.20*narrow,1,1-.20*narrow);
    const ratio=Math.min(2.65,Math.max(devicePixelRatio,1.40),Math.sqrt(2950000/(innerWidth*innerHeight)));
    renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);
    ice.pass.target.setSize(renderer.domElement.width,renderer.domElement.height);
    ice.sz.value=renderer.domElement.height*13.6/zoom;
  };
  resize();addEventListener('resize',resize);bindTreeInput();starScene=true;
}
function updateTree(dt){
  if(scat===scatTarget)time+=dt;frame++;
  const q=treeIntroDone?clamp((performance.now()-birthTime)/4600,0,1):1;
  if(treeIntroDone && q>=.81 && !ice.lit){ice.lit=true;lightCrown()}
  if(treeIntroDone&&q>=1)treeIntroDone();
  const rise=smooth(0,.91,q);
  camR+=(camRT-camR)*Math.min(1,dt*3.2);
  const oldSpread=scat;
  scat+=Math.sign(scatTarget-scat)*Math.min(Math.abs(scatTarget-scat),dt/(scatTarget?SCATTER_SEC:RETURN_SEC));
  if(oldSpread!==scat)$('town').style.setProperty("--town",1-smooth(.09,.67,scat));
  if(oldSpread>.07 && scat<=.07)lightCrown();
  ice.age.value=scatTarget?3:Math.min(3,ice.age.value+dt);
  const e=smooth(0,1,scat);
  if(scat===scatTarget)orbitA+=dt*.052;
  const angle=orbitA+yawOff-1.7*(1-rise);
  const pitch=(1-e)*Math.max(.65,3.58+pitchOff+Math.sin(time*.13)*.13)+e*5.1;
  const zoom=camR+3.35*(1-rise);
  camera.position.set(Math.sin(angle)*zoom,pitch,Math.cos(angle)*zoom);
  camera.lookAt(0,3.81+.51*e,0);camera.updateMatrixWorld();
  ice.clock.value=time; ice.spread.value=scat; ice.rise.value=rise;
  for(const layer of ice.tree.children) layer.visible=layer.name==="photoDust"?scat>0:scat<.7;
  ice.cascade.visible=ice.age.value<3;
  ice.cool.value+=(coolTarget-ice.cool.value)*(1-Math.exp(-3.8*dt));
  ice.star.quaternion.copy(camera.quaternion);
  ice.star.scale.setScalar(Math.max(.0001,smooth(.68,.83,q)*(1-smooth(0,.29,scat))*(1.+.028*Math.sin(2.2*time))));
  ice.star.userData.flash.value=Math.max(Math.exp(-Math.pow((q-.83)/.037,2)),1-smooth(.03,.64,ice.age.value));
  ice.star.visible=scat<.3&&q>.68;
  updateFocus(dt);updateCards(dt);ice.pass.render();skyRide.update(dt,q,scat);
}
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.15,(now-(loop.last||now))/1000);
  loop.last=now;
  if(starScene&&!document.hidden)updateTree(dt);
}
requestAnimationFrame(loop);

