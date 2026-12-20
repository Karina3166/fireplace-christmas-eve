// The Blender camera looks along +Y with Z up. All motion is in scene units.
const toys=(()=>{
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(360/PI*Math.atan(36*9/32/21.3),16/9,.05,25);
 camera.position.set(2.23,-5.32,2.037);camera.up.set(0,0,1);camera.lookAt(-.542,.41,1.47);
 const V=(...p)=>new T.Vector3(...p);
 function put(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(p,...v)=>put(p,new T.Group(),...v);
 const mesh=(p,g,m,...v)=>put(p,new T.Mesh(g,m),...v);
 const paint=(color,shine=28,spec=0x321607)=>{
  const m=new T.MeshPhongMaterial({color,shininess:shine,specular:spec});
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 toyPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntoyPos=position;');
   shader.fragmentShader='varying vec3 toyPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float silk=sin(dot(toyPos,vec3(13.7,8.7,4.2)))*.072+.925;
    float fleck=fract(sin(dot(floor(toyPos*210.),vec3(11.37,21.32,41.93)))*12455.);
    diffuseColor.rgb*=silk+.145*fleck;
   `);
  };return m
 };
 const gold=paint(0xbe7622,47,0xefac66),ruby=paint(0x8e0810),pine=paint(0x0a321b),ivory=paint(0xdeb47f),ink=paint(0x251619),walnut=paint(0x54200b),light=new T.MeshBasicMaterial({color:0xffdf92});
 const invisible=new T.MeshBasicMaterial({colorWrite:false});
 function box(p,m,x,y,z,w,d,h){
  const o=mesh(p,new T.BoxGeometry(w,d,h),m,x,y,z);if(m===invisible)o.renderOrder=-2;return o
 }
 function ball(p,m,x,y,z,a,b=a,c=a){const o=mesh(p,new T.SphereGeometry(1,20,12),m,x,y,z);o.scale.set(a,b,c);return o}
 function tube(p,m,x,y,z,r,h,top=r){const o=mesh(p,new T.CylinderGeometry(top,r,h,32),m,x,y,z);o.rotation.x=PI/2;return o}
 function wire(p,m,points,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,r,8,false),m)}
 function star(p,m,size){
  const shape=new T.Shape();
  for(let i=0;i<=10;i++){const a=PI*i/5,r=size*(i%2?.48:1);shape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))}
  const o=mesh(p,new T.ExtrudeGeometry(shape,{depth:.017,bevelThickness:.01,bevelSize:.007,bevelSegments:2}),m);
  o.rotation.x=PI/2;return o
 }
 stage.add(new T.HemisphereLight(0xffdfbb,0x99512a,.44));
 put(stage,new T.DirectionalLight(0xffd8b2,.67),-3,-4,6);
 put(stage,new T.DirectionalLight(0xffae4a,.38),4,2,3);
 // The room depth is approximated only where the locomotive passes behind the desk.
 const fir=group(stage,-1.669,.34,0);fir.rotation.z=.44;fir.scale.setScalar(.84);
 const deskGeo=group(stage,-1.33,-2.643,0);deskGeo.rotation.z=1.08;deskGeo.scale.setScalar(.724);
 box(deskGeo,invisible,0,0,1.135,2.48,1.297,.118);
 box(deskGeo,invisible,0,0,.959,2.193,1.097,.285);
 box(deskGeo,invisible,.156,-.658,.899,.978,.029,.625);
 for(const x of [-.97,.97])for(const y of [-.463,.463]){
  tube(deskGeo,invisible,x,y,.49,.114,.96);
  for(const z of [.622,.851]){const cap=ball(deskGeo,invisible,x,y,z,.147,.147,.112);cap.renderOrder=-2}
 }
 for(const [x,y,z,a,b,c] of [[1.402,-1.155,.59,.24,.24,.24]]){
  const o=ball(stage,invisible,x,y,z,a,b,c);o.renderOrder=-2
 }

 const gifts=items.filter(i=>i.name.endsWith('礼盒'));
 const parcels=[[1.87,-.59,.465,.491,ruby,gold],[2.34,-.84,.431,.292,pine,gold],[.022,-1.838,.376,.314,ivory,ruby],[.79,-1.564,.571,.425,ruby,gold],[-.029,-1.623,.593,.542,pine,gold],[1.977,-1.098,.362,.301,paint(0xaa5926),ruby]];
 const lids=parcels.map(([x,y,a,h,wrap,ribbon],i)=>{
  const near=i!==3&&i!==4;
  const body=group(near?stage:fir,x,y,h+(near?.015:.029));body.scale.setScalar(a);
  box(body,invisible,0,0,-h/a/2-.004,1,1,h/a);
  const hinge=group(body,0,.5,0),lid=group(hinge,0,-.5,0);
  hinge.name=gifts[i].name;box(lid,wrap,0,0,.025,1.054,1.054,.13);
  box(lid,walnut,0,0,-.046,.96,.96,.017);
  box(lid,gold,0,0,-.058,.89,.89,.009);
  box(lid,wrap,0,0,-.065,.87,.87,.01);
  box(lid,ribbon,0,0,.028,.143,1.059,.137);
  box(lid,ribbon,0,0,.03,1.059,.143,.14);
  for(const k of [-1,1]){
   const pts=[];
   for(let j=0;j<=30;j++){const u=j*TAU/30;pts.push(V(k*.174*(1-cos(u)),.05*sin(u)+k*.044*(1-cos(u)),.142+.083*(1-cos(u))+.072*sin(u)))}
   const loop=wire(lid,ribbon,pts,.03);loop.scale.y=1.26;
   const tail=box(lid,ribbon,.15*k,-.20,.108,.106,.43,.021);tail.rotation.z=.61*k
  }
  ball(lid,ribbon,0,0,.166,.096,.092,.082);
  for(const d of [-1,1]){
   box(lid,gold,0,.511*d,.092,1.022,.012,.006);
   box(lid,gold,.511*d,0,.092,.012,1.022,.006);
   box(lid,gold,0,d*.528,-.018,1.049,.003,.009);
   for(const q of [-1,1]){
    const motif=star(lid,gold,.044);motif.position.set(d*.364,q*.364,.094);motif.rotation.x=0
   }
  }
  const jewel=group(body);
  if(i===0){
   for(const k of [-1,1]){
    const mitten=group(jewel,.124*k,0,0);mitten.rotation.y=.27*k;
    ball(mitten,ruby,0,0,.04,.108,.067,.149);ball(mitten,ruby,k*.081,0,.008,.067,.056,.088);
    tube(mitten,ivory,0,0,-.084,.103,.064);star(mitten,light,.039).position.set(0,-.064,.049)
   }
  }else if(i===1){
   const pencil=group(jewel);pencil.rotation.y=.46;
   tube(pencil,gold,0,0,0,.051,.42);tube(pencil,ivory,0,0,.264,.051,.11,.005);tube(pencil,ink,0,0,.311,.018,.036,.001);
   tube(pencil,ruby,0,0,-.22,.051,.066)
  }else if(i===2||i===5){
   box(jewel,ivory,0,0,0,.456,.023,.263);
   if(i===2){
    for(const k of [-1,1])wire(jewel,gold,[V(.22*k,-.017,.125),V(.11*k,-.017,.052),V(0,-.017,-.027)],.008);
    ball(jewel,ruby,0,-.028,-.018,.052,.018,.052)
   }else{
    for(const k of [-1,1])box(jewel,ruby,0,-.014,k*.098,.45,.009,.024);
    star(jewel,ruby,.055).position.y=-.018
   }
  }else if(i===3){
   for(const k of [-1,1]){const lobe=ball(jewel,ruby,.066*k,0,0,.116,.076,.19);lobe.rotation.y=.61*k}
  }else star(jewel,light,.174);
  return {hinge,jewel,body,hit:gifts[i].obj}
 });
 const train=group(fir,0,-.309,0),wheels=[];train.name='Polar Express';
 let stack;
 for(let i=0;i<3;i++){
  const bogie=group(train);bogie.rotation.z=.225-.291*i;
  const car=group(bogie,0,-1.95,0);
  box(car,walnut,0,0,.214,.508,.278,.077);
  const shadow=mesh(car,new T.PlaneGeometry(.56,.355),new T.MeshBasicMaterial({color:0x1a0903,transparent:true,opacity:.37,depthWrite:false}),0,0,.081);
  for(const k of [-1,1])box(car,gold,0,k*.143,.229,.51,.008,.009);
  box(car,gold,0,0,.257,.5,.273,.015);
  for(const x of [-.15,.15])for(const k of [-1,1]){
   const wheel=group(car,x,.142*k,.16);wheels.push(wheel);
   for(const [d,r,m] of [[0,.087,ink],[.021,.067,gold],[.027,.049,ruby]]){
    const disc=tube(wheel,m,0,k*d,0,r,d?.01:.038);disc.rotation.x=0
   }
   ball(wheel,gold,0,k*.036,.032,.013)
  }
  if(i){
   box(car,i===1?pine:ruby,0,0,.32,.463,.253,.116);
   for(const k of [-1,1])box(car,k===1?gold:ivory,.098*k,0,.412,.149,.172,.105);
   for(const k of [-1,1])box(car,ruby,.098*k,0,.416,.028,.177,.119);
   box(car,gold,.282,0,.211,.092,.029,.03)
  }else{
   box(car,ruby,-.13,0,.386,.21,.258,.262);
   box(car,light,-.13,0,.418,.13,.264,.122);
   box(car,ink,-.13,0,.536,.267,.313,.051);
   box(car,gold,-.13,0,.511,.269,.315,.009);box(car,ruby,-.13,0,.418,.013,.27,.125);
   tube(car,gold,-.012,0,.426,.017,.23);
   const barrel=tube(car,pine,.111,0,.35,.098,.27);barrel.rotation.set(0,0,-PI/2);
   for(const x of [.04,.22])tube(car,gold,x,0,.35,.101,.016).rotation.set(0,0,-PI/2);
   tube(car,ink,.147,0,.493,.041,.124,.057);tube(car,gold,.147,0,.55,.064,.021);
   stack=group(car,.147,0,.57);ball(car,light,.249,0,.35,.045)
  }
 }
 r.localClippingEnabled=true;
 const cuffPlane=new T.Plane(V(0,0,1),-2.163*.765);
 const socks=['拐杖糖袜','松绿袜','条纹袜'].map((name,i)=>{
  const holder=group(stage,.612+.765*(i-1)*.949,3.04+.765*(.911-3.08),2.169*.765);
  holder.scale.setScalar(.765);
  const prop=group(holder);
  if(i===0){
   const path=[];
   for(let j=0;j<=18;j++)path.push(V(0,0,j*.021));
   for(let j=1;j<=20;j++)path.push(V(.081*(1-cos(PI*j/20)),0,.378+.081*sin(PI*j/20)));
   const curve=new T.CatmullRomCurve3(path);
   const cane=new T.TubeGeometry(curve,90,.035,16,false);
   const colors=[];
   for(let j=0;j<cane.attributes.uv.count;j++){
    const uv=cane.attributes.uv;const color=new T.Color(sin(TAU*(uv.getX(j)*7+uv.getY(j)))>0?0xba0511:0xffe7be);
    colors.push(color.r,color.g,color.b)
   }
   cane.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh(prop,cane,new T.MeshPhongMaterial({vertexColors:true}))
  }else if(i===1){tube(prop,gold,0,0,.098,.016,.196);star(prop,gold,.178).position.z=.276;star(prop,light,.095).position.set(0,-.034,.276)}
  else{
   tube(prop,ruby,0,0,.033,.018,.122);tube(prop,gold,0,0,.183,.153,.207,.072);ball(prop,gold,0,0,.274,.074,.074,.067);
   ball(prop,walnut,0,0,.064,.044);
   mesh(prop,new T.TorusGeometry(.156,.016,10,32),gold,0,0,.08);
   mesh(prop,new T.TorusGeometry(.052,.013,10,32),gold,0,0,.377).rotation.x=PI/2;
  }
  prop.traverse(o=>{if(o.isMesh){const old=o.material;o.material=old.clone();o.material.onBeforeCompile=old.onBeforeCompile;o.material.clippingPlanes=[cuffPlane]}});
  return {prop,name}
 });
 const ease=u=>.5-.5*cos(PI*clamp(u,0,1));
 const point=o=>{const v=o.getWorldPosition(V()).project(camera);return [(v.x+1)*600,(1-v.y)*337.5]};
 let chimney=[505,490];
 /*__NOEL__*/
 function draw(){
  animateNoel();
  for(const {hinge,jewel,hit} of lids){
   const age=t-hit.hit,u=ease(age/.84)-ease((age-3.5)/.86);
   hinge.rotation.x=-1.85*u-.1*sin(11*age)*sin(PI*u);
   jewel.visible=u>.22;jewel.position.z=-.23+.89*u+.047*sin(5*age);
   jewel.rotation.z=(hit.x>750?.04:.45)+sin(3*age)*.34
  }
  const age=elapsed('小火车'),angle=.256*(ease(age/1.88)-ease((age-2.38)/2.04));
  train.rotation.z=angle;
  for(const wheel of wheels)wheel.rotation.y=angle*1.95/.087;
  for(const {prop,name} of socks){
   const a=elapsed(name),u=ease(a/.59)-ease((a-3.31)/.58);
   prop.visible=u>.005;prop.position.z=-.53*(1-u)+.024*sin(7*a)*Math.exp(-.62*a)-.014;
   prop.rotation.y=sin(7*a)*.2*Math.exp(-.51*a);prop.rotation.z=.27+.38*sin(3*a)
  }
  camera.clearViewOffset();camera.updateMatrixWorld();chimney=point(stack);
  camera.setViewOffset(1200,675,600+ax-600/zoom,337.5+ay-337.5/zoom,1200/zoom,675/zoom);
  r.autoClear=false;r.clearDepth();r.render(stage,camera);r.autoClear=true
 }
 return {draw,get stack(){return chimney}}
})();
