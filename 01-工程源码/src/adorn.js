/* 所有装饰最终都展开成空间粒子，形状在散开的过程中逐点解开。 */
function adornStardust({field,rnd,r,gauss,R,H}){
  const {sin,cos,atan2,hypot,sqrt,PI,pow}=Math;
  const tip=[],pearls=[],lace=[],fires=[],heart=[],needles=[],patina=[];
  function add(buf,a,y,d,x,z,sz,alpha,tone){
    buf.push([a+atan2(x,d+z),y,hypot(d+z,x),sz,alpha,tone]);
  }

  // 扇形分枝保留树层之间的暗隙，枝梢伸出锥面再回挑。
  const floors=[.43,1.45,2.42,3.33,4.22,5.07,5.82,6.48,7.10,7.64,8.04];
  for(let layer=0;layer<floors.length;layer++){
    const level=floors[layer],R0=R(level/H);
    const count=Math.round(6+R0*4.4),cur=layer*2.4+.30*sin(layer);
    for(let ii=0;ii<count;ii++){
      const a=cur+(ii+r(-.11,.11))*TAU/count;
      const y0=level+r(-.095,.095);
      const d=R0*(1.20+r(-.044,.06))+.046;
      const depth=Math.min(8.58-level,.52+.28*R0);
      const len=.18+.104*R0;
      const color=r(.32,.72),wind=r(-.24,.28);
      const curve=t=>depth*(pow(1-t,1.93)+.235*pow(t,7.2));
      const n=Math.ceil(22+R0*21);
      for(let j=0;j<n;j++){
        const t=j/n,dd=d*(.33+t*.67);
        const y=y0+curve(t);
        const aa=a+wind*(1-t);
        const emit=.20+.78*t;
        const x=r(-.015,.015);
        // 亮线被打断为细小的光点
        add(tip,aa,y+.03*gauss(),dd,x,0,r(.026,.051),r(.56,1.31)*emit,color+t*.31);
        if(j%3!==1||t<.2)continue;
        for(const side of [-1,1]){
          const elevation=r(.13,.74);
          const width=len*(1.09-.63*t)*r(.6,1);
          const b=4+(j%6);
          for(let k=0;k<b;k++){
            const u=(k+rnd())/b;
            const x=side*width*u;
            const z=.06+u*.12;
            const yy=y+width*(u*elevation-.20*sin(u*PI))+gauss()*.038;
            add(tip,aa,yy,dd,x,z,r(.023,.052),emit*r(.36,.84),color+.29*u);
          }
        }
      }
      if(ii%3===1)fires.push([a,y0+curve(.98),d,.24+rnd()*.14,.97,.83]);
    }
  }
  const palette=[.03,.27,.47,.68,.91];
  function pendant(style,a,y,d,sz,key){
    const dot=(x,b,z,size,energy,tone,buf=lace)=>add(buf,a,y+b*sz,d,x*sz,z*sz,size,energy,tone);
    const strand=(x1,y1,x2,y2,n,thick,light,hue,z=.012)=>{
      for(let j=0;j<n;j++){
        const t=j/n;
        dot(x1+(x2-x1)*t,y1+(y2-y1)*t,z,thick*r(.77,1.25),r(.67,1.12)*light,hue);
      }
    };
    // 细链和底部水滴
    strand(0,.47,0,.81,13,.022,.46,.5);
    dot(0,.51,0,.061,.86,.88);
    if(style===0){
      // 透光珐琅球由螺纹、赤道、渐变星粉和玻璃高光组成
      for(let j=0;j<174;j++){
        const x=r(-1,1),ang=r(0,TAU);
        const f=sqrt(1-x*x);
        dot(.47*f*sin(ang),.47*x,.47*f*cos(ang),r(.014,.036),r(.23,.68),key,patina);
      }
      for(let j=0;j<56;j++){
        const t=TAU*j/56;
        dot(.48*sin(t),.48*cos(t),0,r(.021,.033),.85,.62);
        dot(.48*sin(t),.066*cos(5*t),.48*cos(t),j%4?.026:.052,1.12,.77);
      }
      for(let k=0;k<6;k++)for(let j=0;j<=19;j++){
        const u=PI*j/19,az=TAU*k/6+.78*u;
        dot(.482*sin(u)*sin(az),.482*cos(u),.482*sin(u)*cos(az),.021,.57,.76);
      }
      dot(0,0,0,sz*1.65,.59,key,heart);
      dot(-.18, .28,.34,.18,.94,.82,fires);
      dot(.07,-.49,0,.085,.79,.86);
    }else if(style===1){
      // 五角星的轮廓与切面
      const star=(i,scale=1)=>{
        const az=PI*i/5,rr=(i%2?.243:.54)*scale;
        return [sin(az)*rr,cos(az)*rr];
      };
      for(let j=0;j<10;j++){
        const [x1,y1]=star(j),[x2,y2]=star(j+1);
        strand(x1,y1,x2,y2,13,.028,1.08,.60);
        strand(.71*x1,.71*y1,.71*x2,.71*y2,9,.017,.52,.33);
        for(let i=1;i<12;i++){
          const t=i/12;dot(x1*t,y1*t,.128*(1-t),.022,.52,.8);
        }
      }
      dot(0,0,.14,sz*1.35,.68,.69,heart);dot(0,0,.17, .28,.96,.68,fires);
    }else if(style===2){
      // 六瓣霜花，用对称分叉勾线
      for(let j=0;j<6;j++){
        const az=TAU*j/6,x=sin(az),dy=cos(az);
        strand(0,0,.5*x,.5*dy,17,.027,.96,.94);
        for(const side of [-1,1]){
          for(const k of [.19,.31]){
            const v=az+side*.86;
            strand(k*x,k*dy,k*x+.165*sin(v),k*dy+.165*cos(v),7,.026,.97,.89);
          }
          strand(.15*x,.15*dy,.22*sin(az+side*.52),.22*cos(az+side*.52),4,.016,.9,.95);
        }
        dot(.54*x,.54*dy,0,.042,.9,.78);
      }
      dot(0,0,.02,sz*1.23,.84,.29,heart);dot(0,0,.14,.33,.93,.85,fires);
    }else{
      for(let k=0;k<6;k++){
        const az=TAU*k/6;
        for(let j=0;j<=25;j++){
          const u=j/25,rad=.26*Math.min(u*3,(1-u)*1.5);
          dot(sin(az)*rad,.5-u,cos(az)*rad,.024,.77,.71);
        }
      }
      dot(0,.102,0,sz*1.26,.91,key,heart);dot(0,-.58,0,.091,.92,.53);
    }
  }
  // 用真实下垂的弧线串珠，挂件分层错落，绕树一周可看见不同的组合。
  const arrangements=[
    [1.64,11,.32,.59,[0,2,3,1,0,2,0,3,1,2,3]],
    [3.18,8,.02,.58,[1,0,2,0,3,2,1,0]],
    [4.65,6,.48,.54,[2,3,0,2,0,1]],
    [5.97,5,.10,.50,[0,2,0,1,3]],
    [7.13,3,.60,.365,[1,0,2]]
  ];
  for(let layer=0;layer<arrangements.length;layer++){
    const [level,n,off,h,types]=arrangements[layer];
    const arc=u=>level+.115*sin(2*u+.5+layer)+.09*cos(3*u);
    for(let j=0;j<n;j++){
      const a=off+j*TAU/n,step=TAU/n;
      const span=.16+h*.34;
      const N=Math.floor(step*R(level/H)/.015);
      for(let i=0;i<N;i++){
        const t=i/N,k=t-.5,az=a+k*step;
        const f=1-4*k*k;
        const y=arc(az)-span*f;
        const d=R((arc(az)-span)/H)*1.07+.15+.075*cos(k*TAU);
        pearls.push([az,y,d,i%5===0?.072:.022,i%5===0?1.21:.51,r(.54,.98)]);
        pearls.push([az,y+.114*f+.036,d+.028,i%4===0?.047:.019,i%4===0?.95:.41,r(.27,.67)]);
        if(i===0)fires.push([az,y,d,.49,1.39,.79]);
      }
      const size=h*r(.89,1.01);
      const sy=arc(a)-span;
      const d=R(sy/H)*1.07+.225;
      pendant(types[j],a,sy-.725*size,d,size,palette[(j+layer*2)%5]);
    }
  }
  for(let j=0;j<46;j++){
    const y=r(.84,7.62),a=j*2.4;
    const d=R(y/H)*1.1+.16;
    const h=r(.18,.60);
    for(let k=0;k<11;k++)needles.push([a,y-h*k/11,d,.027,.69,r(.46,.86)]);
    needles.push([a,y-h,d,.060,.80,.92]);
    if(j%2===0)fires.push([a,y-h,d,.23,1.,.82]);
  }
  // 宝石蝴蝶结。内外两层丝带用不同密度的金粉描出，末端分叉。
  function knot(a,y,d,s,shade){
    for(const side of [-1,1]){
      for(let i=0;i<180;i++){
        const u=i/180,b=sin(u*TAU),q=(1-cos(u*TAU))*.5;
        const x=side*(.032+.54*q), yy=q*.135+(.086+.17*q)*b;
        add(lace,a,y+yy*s,d,x*s,b*.06,.022,.8,.62);
        const z=r(.1,.95);
        add(patina,a,y+(q*.135+(.086+.17*q)*b*z)*s,d,x*s,b*.04,.027,.8,shade);
      }
      for(let i=0;i<155;i++){
        const u=rnd(),p=i%3?r(-1,1):i%2?1:-1;
        const x=(.028+.27*u+.04*sin(u*TAU)+p*(.045+.056*u))*side;
        const yy=-u*.57+.108*pow(u,6)*(1-Math.abs(p));
        add(i%3?patina:lace,a,y+yy*s,d,x*s,sin(u*TAU)*.052,.023,.86,i%3?shade:.71);
      }
    }
    fires.push([a,y,d,.32,1.38,.77]);
  }
  for(const [y,n,offset,h] of [[1.66,4,.03,.74],[3.22,3,-.35,.66],[4.74,3,.10,.56],[6.14,2,-.38,.41]]){
    for(let i=0;i<n;i++)knot(offset+TAU*i/n,y,R(y/H)*1.07+.36,h,i%2?.27:.04);
  }
  for(const [type,buf] of [[7,tip],[8,pearls],[9,lace],[10,patina],[11,heart],[12,fires],[8,needles]]){
    field(type,buf.length,i=>buf[i]);
  }
}

// 星顶点亮时，金粉沿各自的弧线滑下，照亮沿途的珠链。
function makeCascade(T,additive,uniforms,r,gauss){
  const g=new T.BufferGeometry(),position=[],drops=[],tail=[];
  for(let i=0;i<26;i++){
    const az=i*2.399963;
    const reach=r(2.4,4.85),height=r(-.26,.77),wait=r(.03,.36),speed=r(.98,1.32);
    const drift=r(-.32,.32);
    for(let j=0;j<120;j++){
      const t=j/120;
      const w=j<6?0:(.016+t*.135);
      position.push(az+gauss()*w,reach+gauss()*.13,height+gauss()*w);
      drops.push(wait+t*.61,speed,drift,t);
      tail.push(j===0?.46:r(.015,.055),r(.18,1),r(0,6.28));
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('drop',new T.Float32BufferAttribute(drops,4));
  g.setAttribute('spark',new T.Float32BufferAttribute(tail,3));
  const mat=new T.ShaderMaterial({...additive, uniforms,
    vertexShader:`attribute vec4 drop;attribute vec3 spark;
      uniform float age,scaleH,cool;
      varying float intensity;
      varying float glint;
      varying vec3 tint;
      void main(){
        float f=(age-drop.x)*drop.y*.50;
        float u=clamp(f,0.,1.);
        float phi=position.x+drop.z*u;
        float d=position.y*(1.-pow(1.-u,2.28));
        float y=8.87+position.z*4.*u*(1.-u)-8.5*u*u;
        vec4 p=modelViewMatrix*vec4(d*sin(phi),y,d*cos(phi),1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=max(1.,scaleH*spark.x/max(3.,-p.z));
        glint=step(.25,spark.x);
        intensity=smoothstep(0.,.095,f)*(1.-smoothstep(.54,1.,f))*(1.-drop.w);
        intensity*=mix(.73+.34*sin(u*34.+spark.z),1.46,glint);
        tint=mix(mix(vec3(1.,.44,.08),vec3(1.,.98,.74),spark.y),
          mix(vec3(.16,.53,1.),vec3(.95,1.,1.),spark.y),cool);
      }`,
    fragmentShader:`varying float intensity,glint;varying vec3 tint;
      void main(){
        vec2 q=abs(gl_PointCoord*2.-1.);
        float d=length(q);
        if(d>1.) discard;
        float a=1.-smoothstep(.0,1.,d);
        if(glint>.5) a=exp(-7.*d)+.8*exp(-62.*min(q.x,q.y))*(1.-d);
        gl_FragColor=vec4(tint*(a*intensity),0.);
      }`});
  const cascade=new T.Points(g,mat);
  cascade.visible=false;
  cascade.frustumCulled=false;
  return cascade;
}
