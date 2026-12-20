# Alternate physical states for interactions, same camera and color transform
from mathutils import Matrix
for o in list(bpy.data.objects):
 x,y,z=o.location
 if o.name.startswith('Porcelain') and x>-2.5 and z>1.275 and z<1.36:o.hide_render=True
 if o.name.startswith('Porcelain') and o.type=='CURVE' and abs(o.data.bevel_depth-.006)<.00001:o.hide_render=True
 if o.name.startswith('Bay window') and getattr(o.data,'name','').startswith('Velvet pleats'):
  o.scale.x=1.088
 if o.name.startswith('Nordic fir') and o.type=='MESH' and o.data.materials[0] in [bulb,hot]:
  o.data=o.data.copy();o.data.materials[0]=moon
 if o.name.startswith('Carved fireplace') or o.name.startswith('Porcelain'):
  if (o.type=='LIGHT' and o.data.energy==4.2) or (o.type=='MESH' and o.data.materials[0]==hot and abs(o.scale.z-.072)<.001):
   o.hide_render=True
tag='Porcelain'
for i in range(11):
 a=tau*i/11
 orb(merlot,(-3.393+.122*sin(a)**3,ty-.193-.006*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),1.716),.022)

