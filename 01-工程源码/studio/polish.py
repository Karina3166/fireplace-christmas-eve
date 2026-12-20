# Darken static embers; the moving tongues of flame are shaded in WebGL
for o in list(bpy.data.objects):
 if o.type=='MESH' and o.data.name.startswith('Fire'):
  o.hide_render=True
tag='Nordic fir'
# Ribbon of warm light across fir tips
lamp((-1.85,-.33,2.89),'ffc279',14,.56,(0,.51,2))
lamp((1.902,-.74,1.653),'ffcb77',12,.671,(0,.51,1.44))
tag='Bay window'
# Frost under moonlight
for i in range(3):
 for j in range(12):
  x=U(-5.42,-2.143);z=U(1.742,2.398)
  orb(snow,(x,2.395,z),.011)
tag='Nordic fir'
# Christmas baubles with brushed caps and fine gold filigree
for i in range(12):
 t=(i+.1)/12
 a=.87*sin(i*1.612+.4)
 r=1.66-1.356*t;x=r*sin(a);y=.43-r*cos(a);z=.892+2.54*t
 ornament=pick([ruby,gold,merlot])
 orb(ornament,(x,y,z),.094)
 for h in [-.024,0,.024]:ring(shine,(x,y,z+h),.095 if not h else .092,.0026)
 tube(gold,(x,y,z+.097),.023,.025)
# Whole camera aperture
S.view_settings.exposure=.16

