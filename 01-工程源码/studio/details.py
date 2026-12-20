# Brass inlay and late-night cocoa
tag='Writing table'
tx=-2.703;ty=-.86
for a in [-1,1]:
 for k in [-1,1]:
  x=tx+a*.97;y=ty+k*.463
  tube(dark,(x,y,.489),.076,.96,.111)
  for z,r in [(.085,.114),(.622,.147),(.851,.119)]:orb(wood,(x,y,z),r,r,.112)
  for z in [.194,.495,.741]:ring(gold,(x,y,z),.103,.012)
box(dark,(tx,ty,.959),(2.193,1.097,.285),.022)
box(gold,(tx,ty,1.064),(2.394,1.219,.051))
box(wood,(tx,ty,1.135),(2.48,1.297,.118),.031)
box(red,(tx+.156,ty,1.2),(.978,1.32,.019))
box(red,(tx+.156,ty-.658,.899),(.978,.029,.625))
for i in range(38):
 x=tx-.315+i*.025
 line(gold,[(x,ty-.661,.605),(x+U(-.008,.008),ty-.662,U(.49,.562))],.004)
for x in [tx-.278,tx-.247,tx+.55,tx+.581]:
 box(gold,(x,ty-.676,.903),(.009,.008,.584))
def crystal(x,y,z,r):
 for j in range(6):
  a=j*pi/3;dx=cos(a)*r;dz=sin(a)*r
  line(gold,[(x,y,z),(x+dx,y,z+dz)],.006)
  for s in [-1,1]:
   for m in [.43,.704]:line(gold,[(x+dx*m,y,z+dz*m),(x+dx*m+cos(a+s*.834)*r*.29,y,z+dz*m+sin(a+s*.834)*r*.29)],.004)
crystal(tx+.156,ty-.679,.903,.205)
for i in [-1,1]:crystal(tx+.156+i*.307,ty-.68,.9,.064)
tag='Christmas card'
foil=mat('Illuminated gold leaf','ffc573',.33,.55,.45)
font=bpy.data.fonts.load(str(P.parent/'assets/GreatVibes.ttf'))
cx=tx+.117
def place(x,y,z):return (cx+x,ty-.111+y+.163*z,1.216+z)
for j in range(2):
 box(paper,(cx,ty+.086+.114*j,1.584),(1.036,.026,.76),.009,(.163*(2*j-1),0,0)) if j else box(paper,place(0,0,.374),(1.039,.023,.758),.009,(-.163,0,0))
box(red,place(0,-.016,.374),(1.014,.014,.74),.006,(-.163,0,0))
for a in [.461,.48]:
 line(foil,[place(k*a,-.027,.37+s*(a-.14)) for k,s in [(-1,-1),(1,-1),(1,1),(-1,1)]],.004,True)
for txt,z,size in [('Merry',.475,.274),('Christmas',.274,.244)]:
 d=bpy.data.curves.new('Calligraphy','FONT');d.body=txt;d.font=font;d.align_x='CENTER';d.align_y='CENTER';d.size=size;d.extrude=.002;d.materials.append(foil)
 obj(d,place(0,-.034,z),(pi/2-.163,0,0))
for i in [-1,0,1]:
 star(foil,*place(i*.084,-.035,.121),.026 if i else .047)
for i in [-1,1]:
 for j in [-1,1]:
  star(foil,*place(.404*i,-.039,.37+j*.27),.025,4)
tag='Porcelain'
cup=mat('Crimson glaze','8d1520',.19);coffee=mat('Cocoa','411c0d',.3)
x=tx-.69;y=ty-.193
tube(cup,(x,y,1.413),.167,.401,.201);ring(gold,(x,y,1.615),.194,.01);ring(cream,(x,y,1.603),.194,.009)
ring(cup,(x-.202,y,1.432),.124,.032,True)
tube(coffee,(x,y,1.608),.192,.008)
for j in range(14):
 a=2.399*j;b=U(.042,.159)
 box(cream,(x+sin(a)*b,y+cos(a)*b,U(1.618,1.66)),(.068,.068,.064),.023,(U(-.32,.32),U(-.32,.32),a))
crystal(x,y-.19,1.433,.107)
for z in [1.267,1.562]:ring(gold,(x,y,z),.18 if z<1.3 else .198,.004)
candle(tx+.904,ty+.191,1.2,.496)
x=tx+.816;y=ty-.349
tube(white,(x,y,1.233),.202,.042,.25);ring(gold,(x,y,1.259),.249,.007)
biscuit=mat('Gingerbread','b66a27',.68,kind='stone')
for i in range(4):
 a=pi*i*.5;u=x+.132*cos(a);v=y+.131*sin(a)
 tube(biscuit,(u,v,1.286),.109,.053)
 ring(white,(u,v,1.316),.092,.006);orb(merlot,(u,v,1.316),.036,.038,.012)
lamp((tx+.16,ty-1.08,2.22),'ffcc88',11,.59,(tx,ty,1.63))
# Round woven carpet
tag='Nordic carpet'
rug=mat('Burgundy wool','761823',.86,kind='fur')
tube(rug,(0,.22,.011),2.582,.025)
for r,d,m in [(2.565,.019,cream),(2.533,.018,gold),(2.491,.026,green),(2.387,.087,green),(2.28,.018,cream),(2.21,.012,cream),(1.882,.014,gold),(1.741,.02,cream)]:
 ring(m,(0,.22,.024),r,d)
ninety=90
for i in range(ninety):
 a=i*tau/ninety
 orb(cream,(2.378*sin(a),.22+2.378*cos(a),.11),.039,.077,.009,(0,0,-a))
 line(cream,[(2.18*sin(a),.22+2.18*cos(a),.029),(2.112*sin(a+.035),.22+2.112*cos(a+.035),.029),(2.18*sin(a+.07),.22+2.18*cos(a+.07),.029)],.007)
 for k in range(8):
  b=a+k*.0088;d=U(2.612,2.67)
  line(cream,[(2.552*sin(b),.22+2.552*cos(b),.019),(d*sin(b),.22+d*cos(b),.01)],.004)
def parcel(x,y,a,h,z,m,r):
 # Four separate walls around a recessed, walnut-lined interior.
 box(dark,(x,y,z+.014),(a,a,.028),.004)
 for k in [-1,1]:
  box(m,(x,y+k*(a-.019)/2,z+h/2),(a,.019,h),.005)
  box(m,(x+k*(a-.019)/2,y,z+h/2),(.019,a-.038,h),.005)
  box(r,(x,y+k*(a+.002)/2,z+h/2),(.132*a,.005,h),.002)
  box(r,(x+k*(a+.002)/2,y,z+h/2),(.005,.132*a,h),.002)
 for i in range(8):
  u=i*tau/8
  orb(paper,(x+.31*a*cos(u),y+.31*a*sin(u),z+.47*h),a*.12,a*.124,.286*h,(u*.09,.31*sin(u),u))
 box(gold,(x,y,z+.344*h),(.52*a,.52*a,.15*h),.02)
tag='Presents'
giftmats=[red,green,paper,merlot,mat('Peacock','174742',.4,kind='paper'),oak]
for i,(x,y,a,h) in enumerate([(-1.45,-.51,.646,.502),(1.405,-.55,.694,.619),(-.866,-1.025,.612,.404),(.79,-1.134,.571,.425),(-.029,-1.193,.593,.542),(1.47,-1.19,.438,.352)]):
 m=giftmats[i];r=gold if i not in [2,5] else red
 if i in [3,4]:
  parcel(x,y,a,h,.029,m,r)
  continue
 box(m,(x,y,.029+h*.5),(a,a,h),.011);box(m,(x,y,h+.03),(a+.021,a+.021,.085),.008)
 for k in range(2):box(r,(x,y,.055+h*.5),(.085,a+.029,h+.053) if k else (a+.029,.085,h+.053),.003)
 for k in [-1,1]:
  line(r,[(x+.083*k*(1-cos(tau*j/35)),y+.074*sin(tau*j/35),h+.132-.05*cos(tau*j/35))for j in range(36)],.021)
 orb(r,(x,y,h+.101),.051)
 if i in [2,3,4]:
  for u in [-2,-1,1,2]:
   for v in range(3):star(gold,x+u*.103,y-a/2-.004,.12+.09*v,.021,4)
tag='Polar express'
trainRed=mat('Red enamel','971522',.261,.344)
for r in [1.873,2.023]:ring(gold,(0,.121,.076),r,.014)
for j in range(72):
 a=tau*j/72;box(dark,(1.95*sin(a),.121-1.95*cos(a),.052),(.063,.266,.04),.006,(0,0,a))
tag='Toy train'
for j in range(3):
 a=.225-.291*j
 def tr(x,y,z):return ((1.95-y)*sin(a)+x*cos(a),.121-(1.95-y)*cos(a)+x*sin(a),z)
 box(dark,tr(0,0,.218),(.492,.274,.081),.008,(0,0,a))
 for k in [-1,1]:
  for s in [-1,1]:
   tube(ink,tr(s*.147,k*.137,.164),.085,.035,None,(pi/2,0,a));tube(gold,tr(s*.147,k*.159,.164),.049,.011,None,(pi/2,0,a))
 if j==0:
  box(trainRed,tr(-.123,0,.376),(.197,.259,.256),.011,(0,0,a))
  box(bulb,tr(-.123,0,.41),(.125,.265,.114),.006,(0,0,a))
  box(ink,tr(-.123,0,.511),(.255,.31,.048),.01,(0,0,a))
  tube(green,tr(.112,0,.332),.092,.273,None,orient((cos(a),sin(a),0)))
  tube(ink,tr(.148,0,.474),.041,.109,.057);tube(gold,tr(.148,0,.533),.058,.021);orb(bulb,tr(.248,0,.336),.035)
 else:
  box([red,green,trainRed][j],tr(0,0,.303),(.46,.261,.115),.01,(0,0,a))
  for k in [-1,1]:box(paper if k<0 else gold,tr(k*.097,0,.387),(.145,.138,.114),.006,(0,0,a))
tag='Noel Bear'
fur=mat('Teddy fleece','b57440',.8,kind='fur')
bearM={'c27b44':fur,'ffdfa2':cream,'fff0d4':cream,'c21d27':red,'291318':ink,'f2b245':oak,'ed9e73':oak,'fff1c9':cream}
for c,x,z,dy,a,b,d,rot in json.loads((P.parent/'assets/bear.json').read_text()):
 p=(2.25+.76*x-.241*dy,-.867-.76*dy-.231*x,.047+z*.791)
 m=bearM.get(c,white)
 o=orb(m,p,a*.789,d*.789,b*.789,(0,-rot,-.306))
 if c in ['c27b44','ffdfa2','fff0d4']:
  v=[];f=[]
  for i in range(int(246000*(a*b)**.91)):
   q=V((U(-1,1),U(-1,1),U(-1,1))).normalized();q=V((q.x*a,q.y*d,q.z*b))*.789
   l=len(v);v.extend([q+V((.002,-.001,0)),q-V((.002,-.001,0)),q+q.normalized()*U(.006,.018)+V((U(-.006,.006),U(-.005,.005),-.005))]);f.append((l,l+1,l+2))
  obj(geo('Fleece',v,f,m),p,(0,-rot,-.306))
lamp((2.41,-2.167,1.854),'ffbd79',18,.96,(2.41,-.92,.7))
# A stack of leather-bound books and a glass snow globe
tag='First snow'
x=3.951;y=-.602
for i,m in enumerate([green,merlot,dark]):
 a=i*.132-.168;z=.083+.138*i
 box(paper,(x,y,z),(.956,.584,.108),.01,(0,0,a))
 for s in [-1,1]:box(m,(x,y,z+.057*s),(1.001,.621,.019),.009,(0,0,a))
 box(m,(x+.288*sin(a),y-.288*cos(a),z),(1.001,.049,.136),.02,(0,0,a))
 for u in [-.409,-.364,.39,.344]:box(gold,(x+u*cos(a)+.315*sin(a),y+u*sin(a)-.315*cos(a),z),(.014,.008,.127),.002,(0,0,a))
tube(wood,(x,y,.49),.303,.134,.246);ring(gold,(x,y,.439),.298,.012);ring(gold,(x,y,.556),.249,.011)
glass=mat('Crystal','fcfcff',.039);bs=glass.node_tree.nodes.get('Principled BSDF');bs.inputs['Transmission Weight'].default_value=1;bs.inputs['IOR'].default_value=1.16
orb(glass,(x,y,.798),.338)
orb(white,(x,y,.593),.253,.252,.067)
for j in range(3):tube(green,(x,y,.702+j*.091),.136-j*.027,.187,.005)
star(gold,x,y,.997,.041)
for i in range(65):
 v=V((U(-1,1),U(-1,1),U(-1,1))).normalized()*U(.156,.31)
 orb(white,(x+v.x,y+v.y,.801+v.z),.008)

