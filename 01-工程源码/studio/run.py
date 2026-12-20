from pathlib import Path
P=Path(__file__).resolve().parent
exec((P/'build.py').read_text('utf8'))
if (P/'details.py').exists():exec((P/'details.py').read_text('utf8'))
exec((P/'decor.py').read_text('utf8'))
exec((P/'polish.py').read_text('utf8'))
bpy.context.view_layer.update()
name=sys.argv[-1]
if name=='surprises':exec((P/'surprises.py').read_text('utf8'))
exec((P/'arrange.py').read_text('utf8'))
S.render.filepath=str(P/(name+'.png'))
if name=='preview':
 S.cycles.samples=5
else:
 S.render.resolution_x=2560;S.render.resolution_y=1440;S.cycles.samples=48


 if name=='room':
  bpy.ops.file.pack_all()
  bpy.ops.wm.save_as_mainfile(filepath=str(P/'Christmas.blend'),compress=True)
# The browser draws the moving train and hinged lids with the matching perspective camera.
for o in bpy.data.objects:
 if o.name.startswith('Noel Bear') and o.type=='MESH':o.visible_camera=False
 if o.name.startswith('Toy train'):o.hide_render=True
bpy.ops.render.render(write_still=True)
