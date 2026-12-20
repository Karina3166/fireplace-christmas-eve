import bpy, math,json
from pathlib import Path
from mathutils import Vector
folder=Path(__file__).resolve().parent/'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
colors={}
def ball(n,c,x,y,z,a,b,d,angle=0):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=(x,-z,y))
 o=bpy.context.object;o.name=n;o.scale=(a,d,b);o.rotation_euler.y=angle
 if c not in colors:
  m=bpy.data.materials.new(c)
  m.diffuse_color=tuple((i/255)**2.2 for i in bytes.fromhex(c))+(1,)
  colors[c]=m
 o.data.materials.append(colors[c])
 for f in o.data.polygons:f.use_smooth=True
fur='c27b44';cream='ffdfa2';red='c21d27';black='291318'
ball('Belly',fur,0,.41,0,.353,.413,.29)
ball('Bib',cream,0,.39,.125,.28,.32,.195)
ball('Head',fur,0,.955,0,.43,.369,.35)
for s in [-1,1]:
 ball('Ear',fur,.335*s,1.194,0,.156,.16,.1)
 ball('Ear lining','ed9e73',.34*s,1.199,.045,.098,.098,.07)
 ball('Foot',fur,.267*s,.185,.24,.187,.205,.217,-s*.2)
 ball('Paw',cream,.267*s,.177,.387,.126,.135,.083)
 ball('Arm',fur,.34*s,.474,.08,.141,.243,.14,-s*.42)
 ball('Eye',black,.157*s,.985,.316,.048,.052,.042)
 ball('Eye sparkle','fff6cd',.157*s-.011,1,.351,.014,.014,.011)
 ball('Cheek','dc7959',s*.237,.905,.266,.062,.035,.025)
ball('Muzzle',cream,0,.857,.304,.172,.119,.098)
ball('Nose',black,0,.898,.397,.067,.043,.032)
for i in range(20):
 a=math.pi*i/10
 ball('Scarf',red if i%4 else 'f2b245',.294*math.sin(a),.665+.032*math.sin(a),.254*math.cos(a),.099,.082,.084)
for i in range(8):ball('Tassel',red if i%3 else 'fff1c9',-.14-i*.015,.612-i*.045,.31,.081,.056,.041,-.28)
for i in range(14):
 t=i/14
 ball('Velvet hat',red,.33*t*t,1.191+.48*t-.263*t**3,.012,.325*(1-t)+.02,.126*(1-t)+.036,.29*(1-t)+.01)
for i in range(24):
 a=math.pi*i/12
 ball('Hat trim','fff0d4',.292*math.sin(a),1.207+.025*math.sin(a),.24*math.cos(a),.08,.068,.074)
ball('Pompom','fff0d4',.329,1.39,.015,.101,.098,.108)
bpy.context.view_layer.update()
items=[]
for o in bpy.context.scene.objects:
 m=o.matrix_world;v=m.translation
 items.append([o.data.materials[0].name,*[round(i,5) for i in (v.x,v.z,-v.y,o.scale.x,o.scale.z,o.scale.y,-o.rotation_euler.y)]])
(folder/'bear.json').write_text(json.dumps(items,separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'Noel.blend'),compress=True)
