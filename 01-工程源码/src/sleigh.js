/* 雪国夜航。雪橇、缰绳和三头驯鹿分别随飞行曲线运动。 */
function createSleigh(cv,local=false){
 const g=cv.getContext('2d'),{sin,cos,PI}=Math;
 const gold='#ffd575',cream='#fff2ce',red='#e12732',dark='#35182a';
 let delay=3, elapsed=-1, w,h,scale;
 function size(){
   if(local){w=660;h=900;scale=.976;cv.width=w;cv.height=h;return}const ratio=Math.min(devicePixelRatio*1.35,2);
   w=innerWidth;h=innerHeight;scale=Math.min(w/1460,h/816);
   cv.width=w*ratio;cv.height=h*ratio;
   g.setTransform(ratio,0,0,ratio,0,0);g.lineCap=g.lineJoin='round';
 }
 size();if(!local)addEventListener('resize',size);
 const paths=new Map();
 function draw(d,fill,stroke,width=1.4){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const p=paths.get(d);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
 }
 function circle(x,y,r,c){
   g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
 }
 function glow(x,y,r,c){
   const grad=g.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,c);grad.addColorStop(1,'rgba(255,161,48,0)');
   circle(x,y,r,grad);
 }
 function limb(x,y,phase,front,back){
   g.save();g.translate(x,y);
   const reach=sin(phase),bend=.5+.5*cos(phase);
   g.rotate(front?-1.01-.74*reach:.98-.66*reach);
   const tone=back?'#672535':'#aa5330';
   draw('M-4 0 Q-5 7 -1 17 L2 17 L5 0Z',tone,gold,1);
   g.translate(0,16);g.rotate((front?1:-1)*(.35+1.4*bend));
   draw('M-1.8 -1 L-1 14 L-4 19 L2 18 L2 14 L1 -1Z',tone,gold,.92);
   g.restore();
 }
 function deer(phase,first){
   limb(-16,3,phase+1,false,true);limb(14,3,phase+1,true,true);
   draw('M-20 -5 Q-29 -15 -33 -11 Q-32 -4 -20 1',cream,gold);
   const coat=g.createLinearGradient(-5,-13,-2,10);
   coat.addColorStop(0,'#ffe29d');coat.addColorStop(.22,'#c37b39');coat.addColorStop(.57,'#8e3e20');coat.addColorStop(1,'#512137');
   draw('M-23 6 C-29 -13 -8 -9 3 -8 Q14 -7 18 -22 L24 -28 L30 -22 Q26 -14 25 -4 C24 8 14 13 2 9 Q-10 5 -17 11Z',coat,gold,1.25);
   draw('M27 -23 L24 -15 L25 -8 L21 -10 L19 -5 L17 -12 L21 -22Z',cream);
   draw('M18 -20 L27 -16',null,'#fa2334',4);
   circle(25,-12,2.6,gold);
   limb(-17,4,phase,false,false);limb(15,4,phase,true,false);
   g.save();g.translate(24,-24);g.rotate(.075*cos(phase));
   draw('M1 -4 C-6 -7 -17 -11 -20 -26 M-14 -14 Q-22 -14 -26 -22 M-9 -10 Q-12 -15 -11 -22 M0 -4 Q-3 -15 -1 -21 M-1 -12 Q6 -15 6 -21 M-17 -18 L-16 -27',null,gold,2.1);
   draw('M-2 0 Q-14 1 -14 -8 L-3 -5 Q3 -11 10 -5 L19 0 Q20 7 13 7 L4 5 L-1 8Z','#b5683a',gold,1.3);
   circle(6,-2,1.58,'#1c111f');circle(6,-2,.55,cream);
   if(first)glow(19,1,15,'#ff4837');
   circle(19,1,first?3.25:2.1,first?'#ff3027':dark);
   g.restore();
 }
 function santa(t){
   draw('M-48 24 H39 C57 24 70 9 61 4 Q55 1 55 8 M-25 11 L-35 24 M31 9 L22 24',null,gold,3.1);
   draw('M-51 -15 C-58 -40 -40 -46 -32 -41 Q-40 -56 -23 -52 L-28 -43 Q-5 -43 -9 -5Z','#a72833',gold,1.5);
   draw('M-41 -19 L-47 -36 L-29 -38 L-24 -19Z','#09654e',gold);
   draw('M-38 -37 L-34 -21 M-45 -29 L-26 -31',null,gold,2.8);
   draw('M-15 3 Q-20 -25 1 -34 Q21 -36 26 2Z',red,cream,2.3);
   draw('M-13 -10 L19 -14',null,dark,6);
   draw('M6 -17 L14 -18 L15 -11 L7 -10Z',dark,gold,1.7);
   draw('M4 -35 Q14 -52 19 -37 Q29 -39 23 -32 Q34 -16 9 -19 Q0 -21 -1 -32Z',cream);
   circle(15,-38,7,'#ffb376');circle(18,-39,1.5,dark);circle(22,-35,2.4,'#e65a36');
   draw('M4 -34 Q18 -29 24 -32 Q29 -14 9 -21 L-1 -29Z',cream);
   draw('M-20 -42 Q1 -74 21 -44 L1 -40 Q-3 -52 -20 -42Z',red,gold);
   draw('M1 -39 Q9 -45 21 -43',null,cream,5);
   circle(-20,-42,4.6,cream);
   draw('M14 -20 L31 -23',null,red,9);circle(29,-23,4.8,cream);circle(34,-24,4,'#196652');
   const paint=g.createLinearGradient(0,-22,0,15);
   paint.addColorStop(0,'#ec3c29');paint.addColorStop(.51,'#ab1022');paint.addColorStop(1,'#510c29');
   draw('M-54 -24 Q-43 -25 -34 -10 Q-23 3 31 -5 Q43 -6 52 -17 Q47 12 30 15 H-28 Q-40 13 -42 -10 Q-45 -19 -54 -17Z',paint,gold,2.1);
   draw('M-34 1 Q-6 20 40 -2',null,'#ffbb4e',1.35);
   for(let j=0;j<6;j++)circle(-25+j*11,4+3*sin(j*.65),1.6,cream);
   glow(50,-12,15,'#ffba38');circle(50,-12,3,cream);
 }
 function fly(u){
   const t=elapsed;
   const x=-450*scale+(w+570*scale)*u;
   const y=local?a=>350-23*Math.sin(a/147)+.024*a:a=>h*(.189+.066*cos(a/w*PI*2-.5)+.019*sin(a/w*PI*4+.7));
   g.save();g.translate(x,y(x));g.scale(scale,scale);
   const bob=(a,i)=>(y(x+a*scale)-y(x))/scale+sin(6*t-i*1.4)*(i?5:3);
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<315;i++){
     const f=(i*.618034+t*.72)%1,d=-32-350*f;
     g.globalAlpha=(1-f)**1.25*(.68+.31*sin(i+7*t));
     const py=(y(x+d*scale)-y(x))/scale+18+sin(f*8)*9+sin(i*i*.1821)*(4+29*f);
     circle(d,py,i%11===0?2.15:1.2,i%3?gold:cream);
     if(i%11===0){
       glow(d,py,9,'#ffab4c');
       g.fillStyle=cream;g.fillRect(d-.5,py-6,1,12);g.fillRect(d-5,py-.5,10,1);
     }
   }
   g.restore();
   const points=[0,121,225,329].map((a,i)=>[a,bob(a,i)]);
   for(let i=1;i<4;i++){
     const [a,b]=points[i-1],[c,d]=points[i];
     g.strokeStyle='#ffda87';g.lineWidth=1.35;g.beginPath();
     g.moveTo(a+(i===1?34:23),b+(i===1?-24:-13));
     g.quadraticCurveTo((a+c)/2+20,(b+d)/2+13,c+20,d-13);g.stroke();
   }
   for(const [i,[a,b]] of points.entries()){
     g.save();g.translate(a,b);
     g.rotate(Math.atan2(y(x+(a+20)*scale)-y(x+(a-20)*scale),40*scale)*.65);
     if(i)deer(t*6-i*1.4,i===3);else santa(t);
     g.restore();
   }
   g.restore();
 }
 // 一次性生成各条星芒的方位。整个爆散过程只改变半径。
 const rays=Array.from({length:410},(_,j)=>({
   a:2*PI*(j+Math.random())/410, speed:.36+Math.random()*.86,
   length:.05+Math.random()*.30,weight:Math.random()**3,offset:Math.random()*.066
 }));
 let wipe=false;
 function burst(s){
   g.save();g.translate(w/2,h/2);
   const cool=ice.cool.value>.5;
   const rgb=cool?'119,204,255':'255,180,67';
   const f=Math.min(1,s/.058)*(1-smooth(.115,.62,s));
   const flash=g.createRadialGradient(0,0,0,0,0,h*.32);
   flash.addColorStop(0,'#ffffde');flash.addColorStop(.11,'rgba('+rgb+',.83)');
   flash.addColorStop(.35,'rgba('+rgb+',.31)');flash.addColorStop(1,'rgba('+rgb+',0)');
   g.globalAlpha=f*(1-smooth(.08,.39,s));circle(0,0,h*.32,flash);
   for(const r of rays){
     const q=Math.max(0,s-r.offset);
     const dist=h*r.speed*(1-(1-q)**3);
     const x=cos(r.a),y=sin(r.a),b=Math.max(0,dist-r.length*h*(1-smooth(.1,.56,q)));
     if(dist<3)continue;
     const ray=g.createLinearGradient(x*b,y*b,x*dist,y*dist);
     ray.addColorStop(0,'rgba('+rgb+',0)');ray.addColorStop(.89,'rgba('+rgb+',.83)');ray.addColorStop(1,'#fff9ce');
     g.globalAlpha=f*(.17+.82*r.weight);
     g.strokeStyle=ray;g.lineWidth=.45+1.4*r.weight;
     g.beginPath();g.moveTo(x*b,y*b);g.lineTo(x*dist,y*dist);g.stroke();
     if(r.weight>.45)circle(x*dist,y*dist,2*r.weight,'#fff6d4');
   }
   g.restore();
 }
 return {
   windowFlight(age){g.clearRect(0,0,w,h);elapsed=age;if(age>=0&&age<=8)fly(age/8)},
   reset(){elapsed=-1;delay=2.7;g.clearRect(0,0,w,h)},
   call(){if(elapsed<0)delay=0},
   cancel(){elapsed=-1;delay=18;g.clearRect(0,0,w,h)},
   update(dt,q,spread){
     if(wipe){g.clearRect(0,0,w,h);wipe=false}
     if(q<1||gentleMotion.matches)return;
     if(spread>0){
       if(scatTarget&&spread<.62){burst(spread);wipe=true}
       return
     }
     if(elapsed<0){delay-=dt;if(delay>0)return;elapsed=0}
     elapsed+=dt;
     g.clearRect(0,0,w,h);
     if(elapsed>12){elapsed=-1;delay=34;return}
     fly(elapsed/12);
   }
 };
}
const skyRide=createSleigh($('skyRide'));