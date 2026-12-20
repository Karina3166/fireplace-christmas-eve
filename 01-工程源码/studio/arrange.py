from mathutils import Matrix
def move(src,dst,s,a=0):return Matrix.Translation(dst)@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-V(src))
fir=move((0,.43,0),(-1.669,.34,0),.84,.44)
table=move((tx,ty,0),(-1.33,-2.643,0),.724,1.08)
win=move((-3.76,2.76,0),(2.868,2.675,.951),.483,0)
fp=move((fx,3.08,0),( .612,3.04,0),.765)
desk=['Writing table','Porcelain','Christmas card']
maps={**dict.fromkeys(desk,table),**dict.fromkeys(['Nordic fir','Presents','Polar express','Toy train','Nordic carpet'],fir),'Bay window':win,'Carved fireplace':fp,'Noel Bear':move((2.25,-.867,0),(.409,-.895,0),.89),'First snow':move((3.951,-.602,0),(1.402,-1.155,0),.746)}
bpy.context.view_layer.update()
for o in list(bpy.data.objects):
 for key,M in maps.items():
  if o.name.startswith(key):o.matrix_world=M@o.matrix_world;break
pos=(2.23,-5.32,2.037)
S.camera.location=pos;S.camera.rotation_quaternion=orient(V(pos)-V((-.542,.41,1.47)))
cam.lens=21.3;cam.dof.focus_distance=5.75;cam.dof.aperture_fstop=3.6
tag='Room'
box(panel,(-4.131,0,2.55),(.18,12,6))
for i in range(-8,5):box(post,(-4,i*.706,.38),(.12,.69,.76))
for z in [.12,.707,4.2,4.32]:box(wood,(-3.93,0,z),(.25,11,.12))
lamp((2.86,2.22,2.69),'7ebaff',78,1.46,(1.83,-1,1))
lamp((1,-2.85,3.31),'ffbb77',53,2.2,(0,1,1))
random.seed(78)
for j in range(122):
 u=j/121;x=-3.68+8*u;y=2.36;z=4.46-.63*abs(sin(2*pi*u))
 if j:line(dark,[prev,(x,y,z)],.008)
 prev=(x,y,z)
 if j%3==0:dot((x,y,z-.03),.025)
tag='Books'
for x in [-1.2,-.11, .98]:
 for z in [.15,.7,1.25,1.8,2.35,2.9,3.45]: 
  box(wood,(x,2.38,z),(1.14,.56,.06))
  if z<3:
   for i in range(10):
    h=U(.3,.483);X=x-.456+i*.1
    box(pick([post,red,green,dark,oak]),(X,2.39,z+.03+h/2),(.098,.41,h))
    for dz in [.09,h-.02]:box(gold,(X,2.18,z+dz),(.09,.01,.012))
 for k in [-1,1]:box(post,(x+k*.54,2.38,1.77),(.075,.56,3.41))
bpy.context.view_layer.update()
for o in list(bpy.data.objects):
 if o.name.startswith('Books'):o.matrix_world=move((0,2.38,0),(-3.641,-.753,0),1.09,pi/2)@o.matrix_world
tag='Room'
shade=mat('Linen glow','ffd293',.8,0,2.8,'cloth')
X,Y=-2.863,-1.634
tube(gold,(X,Y,.97),.026,1.94);tube(dark,(X,Y,.065),.29,.1,.19)
tube(shade,(X,Y,2.02),.424,.58,.263)
for z,r in [(1.73,.427),(2.31,.266)]:ring(gold,(X,Y,z),r,.017)
for i in range(72):
 a=tau*i/72
 line(paper,[(X+r*cos(a),Y+r*sin(a),z) for r,z in [(.424,1.73),(.263,2.31)]],.005)
lamp((X,Y,1.67),'ffad51',29,.29);lamp((X,Y,2.36),'ffad51',33,.29)
bpy.context.view_layer.update()
def proj(M,p):return xy(M@V(p))
marks=dict(hearth=proj(fp,(fx,1.43,.714)),star=proj(fir,(0,.292,4.118)),steam=proj(table,(tx-.69,ty-.193,1.684)),taper=proj(table,(tx+.904,ty+.191,1.828)),lanterns=[proj(fp,(fx+k*(1.192+j*.204),1.596,2.453+h)) for k in [-1,1] for j,h in enumerate([.283,.507,.174])],window=[proj(win,(x,2.384,z)) for x in [-5.62,-4.96,-3.76,-2.56,-1.91] for z in [4.68,2.84,.985]])
(P/'lights.json').write_text(json.dumps(dict(points=[[*proj(maps.get(k,Matrix.Identity(4)),p),r] for k,p,r in glows],anchors=marks)))
tag='Reading nook'
vel=mat('Chestnut leather','783321',.45,kind='cloth')
plaid=mat('Tartan wool','7c1821',.87,kind='fur')
def chair(o):
 o.matrix_world=move((0,0,0),(2.889,-.148,0),1,-.86)@o.matrix_basis
for k in [-1,1]:
 for j in [-1,1]:chair(tube(post,(k*.56,j*.48,.17),.064,.34,.108))
 chair(box(vel,(k*.658,0,.63),(.27,1.32,.78),.125))
 chair(tube(vel,(k*.665,-.05,.994),.167,1.35,rot=(pi/2,0,0)))
 for i in range(13):chair(orb(gold,(k*.665+.139*cos(i*tau/13),-.729,.994+.139*sin(i*tau/13)),.012))
chair(box(vel,(0,0,.344),(1.42,1.3,.34),.134))
chair(box(vel,(0,-.112,.546),(1.119,1.19,.266),.127))
chair(box(vel,(0,.516,1.082),(1.47,.36,1.63),.17,(-.17,0,0)))
chair(orb(green,(-.142,.164,1.02),.539,.192,.478,(-.36,-.21,.14)))
for i in range(4):
 for j in range(3):chair(orb(gold,((i-1.5)*.32,.315+j*.039,1.22+j*.202),.021))
for i in range(86):
 u=i/85;pts=[]
 for j in range(81):
  v=j/80;a=min(pi,max(0,(v-.29)*9))
  pts.append((.654-.192*cos(a)+.017*cos(21*u+v*4)+.1*max(0,v-.64),-.61+u*.791,.974+.201*sin(a)-max(0,.29-v)*1.12-max(0,v-.639)*2.11+.023*sin(34*u+v*3)))
 chair(line(cream if i%21==1 else green if i%21<6 else plaid,pts,.008))
for i in range(9):
 chair(line(gold,[(.654-.192*cos(min(pi,max(0,(i/9-.29)*9)))+.018*cos(21*u/85+i/9*4)+.1*max(0,i/9-.64),-.61+u/85*.791,.974+.201*sin(min(pi,max(0,(i/9-.29)*9)))-max(0,.29-i/9)*1.12-max(0,i/9-.639)*2.11+.023*sin(34*u/85+i/9*3))for u in range(86)],.003))

lamp((-2.45,1.01,1.32),'ff972f',21,.54)
lamp((.29,-3.63,2.6),'ffce9a',19,1.38,(-1,-2.85,1.25))
lamp((2.08,.98,1.22),'ff7424',8,.24)


tag='Cabinet'
for x in [2.38,3.03,3.68]:
 box(post,(x,2.448,.577),(.644,.68,1.08),.026)
 for z in [.298,.84]:
  box(wood,(x,2.088,z),(.601,.065,.48),.019)
  box(dark,(x,2.048,z),(.524,.04,.399))
  orb(gold,(x,2.006,z),.052)
box(wood,(3.03,2.42,1.143),(2.101,.84,.113))
for j in range(6):
 x=2.48+j*.168;h=U(.126,.344)
 tube(cream,(x,2.11,1.201+h/2),.055,h)
 orb(hot,(x,2.11,1.24+h),.018,.017,.052)
lamp((2.76,2.04,1.53),'ff9c48',8,.15)
for j in range(2):
 x=-3.294;y=-1.04+j*1.374
 for i in range(36):
  u=i/35;z=3.76-.338*sin(pi*u)
  if i:line(dark,[old,(x,y+u*1.374,z)],.006)
  old=(x,y+u*1.374,z)
  if i%4==0:orb(bulb,old,.024)
for j in range(35):
 a=j/34
 sprig((-3.297,-2.386+a*3.42,3.835),(.33,U(-.83,.83),-.52),U(.242,.457))
 if j%4==0:orb(merlot,(-3.107,-2.386+a*3.42,3.744),.075)
tag='Cabinet'
for i,(x,y,a,h) in enumerate([(1.87,-.59,.465,.491),(2.34,-.84,.431,.292),(1.977,-1.098,.362,.301),(.022,-1.838,.376,.314)]):
 m=[red,green,oak,paper][i];r=gold if i<2 else red
 parcel(x,y,a,h,.015,m,r)
swag(lambda t:(-3.84+7.98*t,2.611,4.58-.368*abs(sin(2*pi*t))),81)
for x in [-2.092,.12,2.55]:bow(x,2.392,4.54-.368*abs(sin(2*pi*(x+3.84)/7.98)),.23)
for j in range(4):
 y=-2.287+j*1.04
 for k in range(26):sprig((-3.226,y+.92*k/26,3.828),(.58,U(-.7,.7),-.41),.254)
tag='Reading nook'
chair(line(oak,[(-.143+.53*cos(i*tau/90),.146-.155*sin(i*tau/90),1.02+.446*sin(i*tau/90)+.102*cos(i*tau/90))for i in range(91)],.012))
chair(orb(gold,(-.135,-.022,1.024),.038))
for i in range(7):chair(line(cream if i%3==1 else gold,[(.862+.018*cos(21*u/85+3.2+i*.126),-.61+u/85*.791,.841-i*.102+.023*sin(34*u/85+2.2))for u in range(86)],.005))
(P/'lights.json').write_text(json.dumps(dict(points=[[*proj(maps.get(k,Matrix.Identity(4)),p),r] for k,p,r in glows],anchors=marks)))
