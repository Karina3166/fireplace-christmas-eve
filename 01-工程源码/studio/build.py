import bpy,bmesh,math,random,os,sys,json,time
from pathlib import Path
from mathutils import Vector as V, Matrix,Euler
from math import sin,cos,pi,tau
P=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
S.cycles.samples=12
S.cycles.max_bounces=5;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=3
S.cycles.sample_clamp_indirect=5;S.cycles.use_denoising=True
S.render.resolution_x=1200;S.render.resolution_y=675;S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG'
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.view_settings.exposure=.32
S.world=bpy.data.worlds.new('Blue night');S.world.color=(.04,.073,.16)
def gpu():
 prefs=bpy.context.preferences.addons['cycles'].preferences
 try:
  prefs.compute_device_type='OPTIX';prefs.get_devices()
  for d in prefs.devices:d.use=d.type=='OPTIX'
  if any(d.use for d in prefs.devices):S.cycles.device='GPU'
 except:pass
gpu()
random.seed(294)
U=random.uniform;pick=random.choice
def col(h):return tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
def mat(name,c,rough=.48,metal=0,em=0,kind=None):
 m=bpy.data.materials.new(name);m.use_nodes=True
 tree=m.node_tree;n=tree.nodes;link=tree.links.new;b=n.get('Principled BSDF')
 b.inputs['Base Color'].default_value=col(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
 if em:
  b.inputs['Emission Color'].default_value=col(c);b.inputs['Emission Strength'].default_value=em
 if kind:
  tex=n.new('ShaderNodeTexCoord');mult=n.new('ShaderNodeVectorMath');mult.operation='MULTIPLY'
  mult.inputs[1].default_value={'wood':(1.7,42,30),'post':(32,30,1.8),'stone':(5,5,5),'cloth':(112,112,112),'fur':(89,89,89),'paper':(58,58,58)}[kind]
  link(tex.outputs['Object'],mult.inputs[0])
  noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.5;noise.inputs['Detail'].default_value=4;noise.inputs['Roughness'].default_value=.69
  link(mult.outputs[0],noise.inputs['Vector'])
  ramp=n.new('ShaderNodeValToRGB')
  for e,k,t in zip(ramp.color_ramp.elements,[.27,1.42],[.23,.76]):
   e.position=t;e.color=tuple(v*k for v in col(c)[:3])+(1,)
  link(noise.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],b.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.5;bump.inputs['Distance'].default_value=.022 if kind=='stone' else .005
  link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],b.inputs['Normal'])
  if kind in ('cloth','fur'):b.inputs['Sheen Weight'].default_value=.38;b.inputs['Sheen Tint'].default_value=col(c)
 return m
gold=mat('Brushed brass','dfa25b',.245,.92);shine=mat('Polished gilt','ffc466',.135,.88)
merlot=mat('Ruby glass','990d19',.163,.46);ruby=mat('Scarlet lacquer','be1219',.18,.27)
red=mat('Wine velvet','961324',.69,kind='cloth');cream=mat('Ivory cable knit','ffefd2',.75,kind='fur')
green=mat('Velvet spruce','104330',.8,kind='cloth');pine=[mat('Pine needles',c,.6) for c in ('153724','235135','32643d','164436','0e3028','366043')]
wood=mat('Walnut','77422a',.36,kind='wood');dark=mat('Dark oak','442417',.38,kind='wood');oak=mat('Honey oak','b36b39',.39,kind='wood');post=mat('Paneling','552d20',.37,kind='post')
panel=mat('Bottle green paint','21453b',.64,kind='stone');ink=mat('Cast iron','201719',.46,.58)
brick=[mat('Fired clay',c,.79,kind='stone') for c in ('723828','9d563a','8c4834','6a3929','9f624b','88432e')]
stone=mat('Limestone','c19369',.61,kind='stone')
snow=mat('Snow','b5d3ff',.88,em=.37);paper=mat('Cotton paper','ffe6b7',.71,kind='paper')
bulb=mat('Filament','ffbf55',.18,0,6.5);hot=mat('Hot filament','ffdb8c',.18,0,12)
flame=mat('Fire','ff6910',.34,0,8);coal=mat('Burning log','db380b',.62,0,2);white=mat('Porcelain','f6e0c7',.22)
collection=S.collection
tag='interior';cache={};marks={};glows=[]
def obj(data,pos,rot=(0,0,0),name=None):
 o=bpy.data.objects.new(name or tag,data);collection.objects.link(o);o.location=pos
 if isinstance(rot,tuple):o.rotation_euler=rot
 else:o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
 return o
def mesh(key,m,fn):
 k=(key,m.name)
 if k not in cache:
  me=bpy.data.meshes.new(m.name);bm=bmesh.new();fn(bm);bm.to_mesh(me);bm.free();me.materials.append(m);cache[k]=me
 return cache[k]
def box(m,pos,size,bev=.012,rot=(0,0,0)):
 def make(b):
  bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=size,verts=b.verts[:])
  if bev:bmesh.ops.bevel(b,geom=b.edges[:],offset=min(bev,min(size)*.41),segments=3,affect='EDGES')
 return obj(mesh(('box',size,bev),m,make),pos,rot)
def orb(m,pos,a,b=None,c=None,rot=(0,0,0)):
 high=a>.042
 def make(bm):
  bmesh.ops.create_uvsphere(bm,u_segments=32 if high else 10,v_segments=20 if high else 7,radius=1)
  for f in bm.faces:f.smooth=True
 o=obj(mesh(('orb',high),m,make),pos,rot);o.scale=(a,b or a,c or a);return o
def tube(m,pos,r,h,top=None,rot=(0,0,0)):
 def make(b):
  bmesh.ops.create_cone(b,cap_ends=True,cap_tris=False,segments=36,radius1=r,radius2=r if top is None else top,depth=h)
  for f in b.faces:f.smooth=len(f.verts)==4
 return obj(mesh(('tube',r,h,top),m,make),pos,rot)
def line(m,pts,r,loop=False):
 d=bpy.data.curves.new('Cord','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=2;d.use_fill_caps=True
 s=d.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=loop
 for k,v in zip(s.points,pts):k.co=(*v,1)
 d.materials.append(m);return obj(d,(0,0,0))
def ring(m,p,r,b,vertical=False):
 x,y,z=p;return line(m,[(x+r*cos(i*tau/72),y+(0 if vertical else r*sin(i*tau/72)),z+(r*sin(i*tau/72) if vertical else 0))for i in range(72)],b,True)
def geo(name,v,f,m):
 d=bpy.data.meshes.new(name);d.from_pydata(v,[],f);d.materials.append(m);return d
def orient(u):return V(u).to_track_quat('Z','Y')
def lamp(pos,c,power,r=.1,target=None):
 d=bpy.data.lights.new('Warm light','AREA' if target else 'POINT');d.energy=power;d.color=col(c)[:3]
 if target:d.shape='DISK';d.size=r
 else:d.shadow_soft_size=r
 return obj(d,pos,orient(V(pos)-V(target)) if target else (0,0,0))
def xy(pos):
 from bpy_extras.object_utils import world_to_camera_view
 p=world_to_camera_view(S,S.camera,V(pos));return [round(p.x,5),round(1-p.y,5)]
def dot(pos,r=.022,strong=False):
 orb(hot if strong else bulb,pos,r);glows.append((tag,pos,r))
cam=bpy.data.cameras.new('35 mm')
S.camera=obj(cam,(0,-9.05,2.82),orient((0,-9.05,.831)),'Christmas Eve')
cam.lens=31.6;cam.dof.use_dof=True;cam.dof.focus_distance=9.31;cam.dof.aperture_fstop=1.55;cam.dof.aperture_blades=8
bpy.context.view_layer.update()
lamp((-3,-4.7,4.62),'ffca93',146,4,(0,0,1.45))
lamp((3.3,-1.4,4.9),'ffb277',82,2.8,(2.5,1.65,1))
lamp((.166,1.779,3.67),'ffb557',86,1.34,(0,0,2))
lamp((2.33,1.74,4.46),'ffb879',41,.68,(3.54,2.563,3.51))
lamp((-.4,-2.1,4.8),'ffd3a3',84,1.4,(0,.5,1))
#lamp((-3.75,1.783,3.27),'7eb9ff',195,1.74,(-1,-1,1))
def wall():
 for j in range(23):
  y=3.1-.387*j
  for k in range(6):
   x=-9+k*3.29+(j%3)*1.075
   box(pick([dark,wood,wood]),(x,y,-.062),(3.285,.385,.12),.006)
 box(panel,(0,3.18,2.62),(18,.19,6))
 for i in range(-10,11):
  x=i*.712
  box(post,(x,2.99,.797),(.696,.146,1.59));box(dark,(x,2.895,.8),(.585,.06,1.24))
  box(post,(x,2.85,.8),(.505,.04,1.15))
 for z,w,h,m in [(.09,.39,.18,dark),(.193,.34,.045,oak),(1.57,.4,.103,wood),(1.64,.44,.053,gold),(1.71,.47,.08,dark),(4.99,.42,.27,dark),(4.817,.35,.075,wood),(4.761,.326,.018,gold)]:
  box(m,(0,2.981,z),(15,w,h))
 for x in [-6.11,-1.66,1.66,6.11]:
  box(post,(x,2.9,2.6),(.249,.373,5.5))
  for j in [-1,1]:box(wood,(x+.094*j,2.699,2.66),(.026,.024,5.1))
 for x in [-6.65,6.65]:box(dark,(x,0,2.6),(.33,7,5.3))
 box(wood,(0,0,5.49),(15,9,.22))
wall()
def star(m,x,y,z,r,n=5):
 vs=[(x,y-r*.393,z),(x,y+.023,z)]
 for i in range(n*2):
  a=i*pi/n;d=r*(.44 if i%2 else 1);vs.append((x+d*sin(a),y,z+d*cos(a)))
 fs=[]
 for i in range(n*2):
  j=(i+1)%(2*n);fs.extend([(0,2+j,2+i),(1,2+i,2+j)])
 o=obj(geo('Folded star',vs,fs,m),(0,0,0));return o
def bow(x,y,z,s):
 for k in (-1,1):
  pts=[(x,y,z)]
  for j in range(39):
   a=j/38*tau
   pts.append((x+k*s*(.51-.49*cos(a)),y-s*.122*sin(a),z+s*(.14-.14*cos(a)+.313*sin(a))))
  line(red,pts,.091*s);line(gold,[(a,b-.072*s,c) for a,b,c in pts],.012*s)
  orb(red,(x+k*.66*s,y+.016,z+.174*s),s*.424,s*.104,s*.205,(0,-k*.31,0))
  box(red,(x+s*k*.28,y,z-.472*s),(.292*s,.063*s,1.08*s),.012,(.1,-k*.46,0))
 orb(red,(x,y-.039,z),.23*s,.217*s,.23*s)
# Shared spruce sprays with individual tapered needle blades
def spray(i):
 v=[];f=[];indices=[]
 def blade(base,end,width,idx):
  l=len(v);v.extend([base-width,end,base+width,base+(end-base)*.45+V((0,0,.004))]);f.extend([(l,l+1,l+3),(l+3,l+1,l+2)]);indices.extend([idx,idx])
 for j in range(-5,6):
  k=1 if j>0 else -1
  b=V((0,0,.14*abs(j))) if j else V((0,0,0))
  a=V((k*U(.16,.31),U(-.13,.13),.33-.029*abs(j))) if j else V((0,0,1))
  blade(b,b+a,V((.018,0,0)),0)
  for t in range(28 if j else 56):
   h=random.random();q=b+a*h;ang=t*2.399
   radial=V((sin(ang),cos(ang),0))
   blade(q,q+a.normalized()*U(.048,.144)+radial*U(.051,.114),V((cos(ang),-sin(ang),.15))*U(.006,.018),pick([0,1,2,3,4,5]))
 d=geo('Fir sprig',v,f,pine[0])
 for m in pine[1:]:d.materials.append(m)
 for p,k in zip(d.polygons,indices):p.material_index=k
 return d
sprigs=[spray(i) for i in range(6)]
def sprig(p,dir,size):
 o=obj(pick(sprigs),p,orient(dir));o.scale=(size,size,size);return o
def swag(fn,N):
 line(pine[0],[fn(i/N) for i in range(N+1)],.072)
 for i in range(N+1):
  x,y,z=fn(i/N)
  for _ in range(5):
   a=U(0,tau);sprig((x,y,z),(sin(a),U(-.6,.06),cos(a)),U(.104,.222))
  if i%3==0:orb(pick([shine,merlot,ruby]),(x,y-.127,z-.019),.069)
  if i%2==1:dot((x,y-.168,z+.028),.015)

tag='Nordic fir'
tube(dark,(0,.43,.58),.136,1.15)
for i in range(15):
 z=.59+i*.226;R=1.502-i*.094
 tube(pine[0],(0,.43,z+.362),.865*R,.855,.06)
 n=int(15+R*9)
 for j in range(n):
  a=(j+.701*i)*tau/n+U(-.066,.066);u=V((sin(a),-cos(a),0))
  root=V((0,.43,z+U(.265,.395)))
  length=R*U(.85,1.015)
  for h in [.33,.61,.842]:
   p=root+u*(length*h)-V((0,0,h*.282))
   for side in [-1,0,1]:
    vec=u+V((side*.54*cos(a),side*.54*sin(a),U(-.53,.078)))
    sprig(p,vec,min(.51,length*(1.37-h)*.742)*U(.84,1.2))
for i in range(200):
 t=U(.01,.982);a=i*2.398;rr=1.604-1.315*t
 x,y,z=rr*sin(a),.43-rr*cos(a),.638+t*3.097
 b=U(.052,.126)*(1-.33*t)
 if i%17==0 and cos(a)>.07:bow(x,y,z,.192)
 elif i%9==0:star(shine,x,y,z,.115)
 else:
  orb(pick([merlot,ruby,gold,shine,white,merlot]),(x,y,z),b);tube(gold,(x,y,z+b),.022,.037)
  line(gold,[(x,y,z+b),(x*.939,.43+(y-.43)*.93,z+.163)],.003)
  if i%4==0:ring(gold,(x,y,z),b,.006)
pts=[]
for i in range(595):
 t=i/594;a=t*tau*6.63+.44;R=1.685-1.401*t
 p=(R*sin(a),.43-R*cos(a),.683+3.041*t+.075*sin(a*4));pts.append(p)
 orb(shine,p,.021 if i%3 else .031)
 if i%3==0:dot((p[0],p[1]-.027,p[2]+.036),.025,i%9==0)
 if i%17==0:lamp(p,'ffac44',3.1,.157)
line(gold,pts,.009)
for j in range(238):
 t=U(.017,1);a=U(-1.76,1.76);R=(1.596-1.308*t)*U(.78,1.094)
 dot((R*sin(a),.43-R*cos(a),.614+3.16*t),U(.009,.019))
star(shine,0,.352,4.118,.391);star(bulb,0,.293,4.118,.297);star(shine,0,.216,4.118,.184)
lamp((0,-.04,4.074),'ffc463',11,.155);bow(0,.11,3.777,.214)
tag='Bay window'
blue=mat('Night blue','142749',.91,0,1.08);moon=mat('Moonlight','d6e9ff',.44,0,3.6)
house=mat('Night town','152033',.75);curtain=mat('Curtains','681022',.84,kind='cloth')
box(blue,(-3.76,2.764,2.79),(3.785,.064,3.866))
orb(moon,(-4.414,2.703,3.726),.216,.016,.216)
for j in range(260):orb(snow,(U(-5.49,-1.98),2.672,U(1.108,4.662)),U(.002,.011))
# Snowy ridgeline behind real branches
saved=random.getstate()
random.seed(50)
for k in range(3):
 fog=mat('Mountain mist',['334e76','203759','122343'][k],.97,0,.84)
 pts=[]
 for i in range(61):
  x=-5.66+i*.064
  z=2.18-k*.26+.36*cos(2*x+k*2)+.095*cos(x*5)+U(-.035,.035)
  pts.extend([(x,2.631-k*.02,.952),(x,2.631-k*.02,z)])
 obj(geo('Snowy valley',pts,[(i,i+2,i+3,i+1) for i in range(0,len(pts)-2,2)],fog),(0,0,0))
# Clusters of spruce on the hillside
for j in range(39):
 x=U(-5.47,-2.071);z=U(1.877,2.574)+.89*(abs(x+3.78)/1.7)**3
 v=[];faces=[]
 for k in range(235):
  a=U(0,1);d=U(.02,.168)*a**.66;sg=pick([-1,1]);y=2.566-.003*j
  b=z-(z-1.06)*a
  l=len(v);v.extend([(x,y,b+.05),(x+sg*d,y,b-.129*a),(x,y,b-.063)])
  faces.append((l,l+1,l+2))
 tree=geo('Distant spruce',v,faces,house);tree.materials.append(snow)
 for poly in tree.polygons:poly.material_index=int(random.random()<.072)
 obj(tree,(0,0,0))
for i in range(18):
 x=U(-5.19,-2.18);z=U(1.25,1.644)
 orb(bulb,(x,2.432,z),.011)
random.setstate(saved)
for x in [-5.62,-4.96,-3.76,-2.56,-1.91]:box(dark,(x,2.384,2.82),(.079,.111,3.768))
for z in [.985,2.84,4.682]:box(wood,(-3.76,2.384,z),(3.88,.159,.09))
box(wood,(-3.76,2.372,.91),(4.046,.52,.132))
swag(lambda t:(-5.735+4*t,1.99,4.692-.282*sin(pi*t)),40)
# Hearth
tag='Carved fireplace'
fx=3.554
box(ink,(fx,2.541,1.115),(3.541,.706,2.23))
for h in range(10):
 for j in range(-3,4):
  x=fx+j*.485
  box(pick(brick),(x,2.169,.338+h*.175),(.469,.145,.163),.016)
  if abs(j)==3 or h>=8:box(pick(brick),(x,1.807,.338+h*.175),(.474,.644,.165))
for k in [-1,1]:
 x=fx+k*1.481
 box(stone,(x,1.472,1.08),(.445,.45,1.86),.035)
 for j in [-1,0,1]:tube(stone,(x+j*.113,1.252,1.054),.05,1.629)
 for h in [.26,.382,1.738,1.834]:box(stone,(x,1.48,h),(.57,.625,.094),.017)
for m,z,w,h,d in [(dark,.077,3.92,.149,1.754),(stone,.182,3.846,.079,1.722),(dark,1.983,3.693,.253,1.508),(oak,2.121,3.751,.083,1.596),(gold,2.176,3.814,.031,1.644),(wood,2.251,3.887,.134,1.714)]:
 box(m,(fx,1.962,z),(w,d,h),.021)
for j in range(-6,7):
 x=fx+j*.163
 tube(ink,(x,1.191,.376),.014,.341);orb(shine,(x,1.191,.552),.025)
box(ink,(fx,1.191,.419),(2.196,.046,.041))
for i in range(12):
 x=fx+U(-.817,.814)
 tube(dark,(x,1.584,U(.273,.462)),.099,.48,None,(1.358,U(-.312,.312),U(-.43,.427)))
for j in range(110):
 orb(pick([coal,flame]),(fx+U(-.912,.92),U(1.26,1.853),U(.245,.399)),U(.01,.047))
for i in range(24):
 x=U(-.864,.864);h=U(.32,1.071)*(1-.55*abs(x));y=U(1.44,1.782)
 v=[];f=[]
 for j in range(13):
  t=j/12;r=.12*(1-t)**.72*(.79+.31*sin(t*6))
  for a in range(8):
   v.append((fx+x+.063*sin(t*7+x*10)+r*cos(a*tau/8),y+.6*r*sin(a*tau/8),.399+h*t))
   b=j*8+a;d=j*8+(a+1)%8
   if j:f.append((b,d,d-8,b-8))
 obj(geo('Fire',v,f,flame if i%3 else bulb),(0,0,0))
lamp((fx,1.273,.776),'ff771e',93,.41)
lamp((fx,.859,.486),'ff912b',43,.341)
swag(lambda t:(fx-1.806+3.612*t,1.036,2.264-.174*abs(sin(tau*t))),39)
for i in [-1,0,1]:
 x=fx+i*.949
 m=red if i else green
 # Circular rings follow the ankle and bend towards the toe
 v=[];f=[]
 for k,(dx,z,r,a) in enumerate([(0,2.135,.154,0),(.021,2,.151,0),(.04,1.8,.14,0),(.046,1.633,.135,.1),(.069,1.533,.147,.62),(.142,1.491,.141,1.33),(.253,1.49,.14,1.58),(.347,1.518,.117,1.81),(.415,1.536,.062,1.87),(.442,1.55,.006,1.87)]):
  for j in range(24):
   u=j*tau/24;v.append((x+dx+r*cos(u)*cos(a),.911+.72*r*sin(u),z+r*cos(u)*sin(a)))
   b=k*24+j;d=k*24+(j+1)%24
   if k:f.append((b,d,d-24,b-24))
 sock=geo('Wool stocking',v,f,m);sock.materials.append(cream)
 for j,face in enumerate(sock.polygons):face.use_smooth=True;face.material_index=int(j>=144)
 obj(sock,(0,0,0));tube(cream,(x,.911,2.082),.186,.173)
 for j in range(22):
  a=j*tau/22;orb(cream,(x+.177*sin(a),.911+.177*cos(a),2.082),.024,.025,.09)
 for h in [1.661,1.691,1.928,1.951]:
  line(cream,[(x+.039+.15*cos(tau*j/32),.91+.113*sin(tau*j/32),h+.007*cos(tau*j/16)) for j in range(32)],.007,True)
 for u in range(-3,4):
  for z in [1.734,1.883]:orb(cream,(x+.034+.135*sin(u*.36),.91-.113*cos(u*.36),z),.008)
 star(cream,x+.039,.792,1.799,.09,6)
for i in range(92):
 a=i*tau/92
 for j in [-1,1]:
  r=U(.461,.72)
  sprig((fx+r*cos(a),2.649,3.538+r*sin(a)),(-sin(a)+j*.45*cos(a),-.417,cos(a)+j*.45*sin(a)),U(.261,.354))
 if i%3==0:orb(pick([gold,ruby,merlot]),(fx+.613*cos(a),2.472,3.538+.613*sin(a)),U(.034,.082))
 if i%4==0:dot((fx+.552*cos(a),2.435,3.538+.552*sin(a)),.019)
bow(fx,2.392,3.007,.302)
def candle(x,y,z,h):
 tube(gold,(x,y,z+.039),.105,.078)
 tube(white,(x,y,z+h*.5+.079),.062,h)
 orb(hot,(x,y,z+h+.132),.022,.02,.072);lamp((x,y,z+h+.167),'ffae45',4.2,.073)
for k in [-1,1]:
 for j,h in enumerate([.283,.507,.174]):candle(fx+k*(1.192+j*.204),1.596,2.321,h)

