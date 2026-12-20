// Rig the same ellipsoids as the authored Blender plush. Coordinates are local to the toy.
const animateNoel=(()=>{
 const parts=__BEAR__, root=group(stage,.409,-.895,.047*.89);
 root.rotation.z=-.306;root.scale.setScalar(.789*.89);
 const neck=group(root,0,0,.668),paw=group(root,.27,-.08,.602);
 neck.name='Noel neck';paw.name='Noel paw';
 const eyes=[],swatches=new Map();
 const tones={c27b44:0xba723a,ffdfa2:0xffe1ad,fff0d4:0xffefd4,c21d27:0xb0181d,'291318':0x221415,ed9e73:0xb65239,dc7959:0xde805b};
 let seed=4453;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const tufts=new Map();
 for(const [i,[code,x,z,y,w,h,d,angle]] of parts.entries()){
  const isHead=(i>=2&&i<=20&&![5,6,7,13,14,15].includes(i))||i>=49;
  const anchor=isHead?neck:i===15?paw:root;
  const center=V(x,-y,z).sub(anchor===root?V():anchor.position);
  if(!swatches.has(code)){
   const m=new T.MeshPhongMaterial({color:tones[code]??parseInt(code,16),shininess:7,specular:0x17100a});
   if(code==='291318'){m.shininess=75;m.specular.setHex(0x794936)}
   if(code==='fff6cd')m.emissive.setHex(0xffe4ba);
   swatches.set(code,m)
  }
  const part=ball(anchor,swatches.get(code),center.x,center.y,center.z,w,d,h);
  part.rotation.y=-angle;
  if([8,9,16,17].includes(i))eyes.push([part,h]);

  if(!['c27b44','ffdfa2','fff0d4','c21d27','fff1c9'].includes(code))continue;
  if(!tufts.has(anchor))tufts.set(anchor,{pos:[],rgb:[]});
  const {pos,rgb}=tufts.get(anchor);
  const base=swatches.get(code).color;
  const count=Math.ceil(w*h*(i<21?59000:11000));
  for(let j=0;j<count;j++){
   const a=TAU*random(),b=random()*2-1,q=Math.sqrt(1-b*b);
   const n=V(q*cos(a),q*sin(a),b),v=n.clone().multiply(part.scale).applyQuaternion(part.quaternion).add(center);
   n.divide(part.scale).normalize().applyQuaternion(part.quaternion);
   const tip=v.clone().addScaledVector(n,.005+.012*random());
   tip.x+=.009*(random()-.5);tip.z-=.005;
   pos.push(v.x,v.y,v.z,tip.x,tip.y,tip.z);
   const gain=(.64+.5*random())*(.71+.24*n.z-.17*n.x-.08*n.y);
   for(const k of [.84,1.07])rgb.push(base.r*gain*k,base.g*gain*k*.88,base.b*gain*k*.73)
  }
 }
 for(const [anchor,{pos,rgb}] of tufts){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  anchor.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.53,depthWrite:false})))
 }
 return ()=>{
  const a=elapsed('小熊诺尔'),hold=ease(a/.63)-ease((a-2.32)/.82);
  neck.rotation.y=-.245*hold;
  neck.rotation.x=.14*hold+.07*hold*sin(a*5.5);
  neck.rotation.z=.225*hold;
  const lift=ease((a-.28)/.58)-ease((a-2.03)/.67);
  paw.rotation.y=-(1.53+.32*sin((a-.7)*10))*lift;
  paw.rotation.x=.45*lift;
  const shut=Math.exp(-((a-.44)**2)/.003)+Math.exp(-((a-2.45)**2)/.004);
  for(const [part,h] of eyes)part.scale.z=h*(1-.92*shut);

 }
})();
