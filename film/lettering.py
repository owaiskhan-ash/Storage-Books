"""Transparent cast-letter logo for the movie and its network fallback."""
from studio import *
import studio
from fontTools.ttLib import TTFont
from PIL import Image, ImageEnhance
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=studio.scene=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SPP','30'));sc.cycles.use_denoising=sc.cycles.samples>=5
sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2
sc.cycles.adaptive_threshold=.047;sc.cycles.sample_clamp_indirect=2
sc.render.resolution_percentage=100
sc.render.resolution_x=int(os.environ.get('WIDTH','2250'));sc.render.resolution_y=sc.render.resolution_x//5
sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.file_format='PNG'
sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True
bg=sc.world.node_tree.nodes['Background'];bg.inputs[0].default_value=rgba('ffe7cd');bg.inputs[1].default_value=.28
fontfile=ROOT.parent/'node_modules/@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2'
f=TTFont(str(fontfile));f.flavor=None;f.save(str(WORK/'caprasimo.ttf'))
font=bpy.data.fonts.load(str(WORK/'caprasimo.ttf'))
cream=surface('Bone ivory','fff1c8',.28,.18,'ffeac4',.34,.46)
leaf=surface('Moon gold','ffbe21',.29,.37,'ff9b25',.27,.41)
edge=surface('Edge','994405',.44,.62,'7a3009',.05,.27)

def typeface(name,z,ext,bevel,mats):
    curve=bpy.data.curves.new(name,'FONT');curve.body='Book Storage';curve.font=font;curve.align_x='CENTER';curve.align_y='CENTER'
    curve.space_character=1.071;curve.space_word=.88;curve.resolution_u=14
    curve.extrude=ext;curve.bevel_depth=bevel;curve.bevel_resolution=5
    ob=link('Cast lettering',curve,(0,0,z),None,mats)
    if len(mats)>1:
        for i,ch in enumerate(curve.body_format):ch.material_index=0 if i<5 else 1
    return ob
letters=typeface('Letters',0,.068,.0195,[cream,leaf])
typeface('Gold lip',-.105,.046,.021,[edge]);bpy.context.view_layer.update()
left=min(v[0] for v in letters.bound_box);right=max(v[0] for v in letters.bound_box)
center=(max(v[1] for v in letters.bound_box)+min(v[1] for v in letters.bound_box))*.5
camera=link('Studio lens',bpy.data.cameras.new('Title'),(0,-2.8,9.3));sc.camera=camera
camera.rotation_euler=(Vector((0,center,0))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO';camera.data.ortho_scale=(right-left)*1.045
light('Soft gold',(-2.14,3.5,3.5),(0,0,0),208,2.6,'fff5de')
light('Face',(2.6,2.5,2.26),(0,.1,0),146,2.4,'ffde77')
light('Edge light',(2.4,4.4,-.13),(0,0,0),442,2.34,'ffe793')
light('Fill',(-3,-1.7,1),(0,0,0),17,1.6,'ffac4a')
sc.render.filepath=str(WORK/'title.png');bpy.ops.render.render(write_still=True)
im=Image.open(sc.render.filepath);im=im.crop(im.getbbox());y=np.linspace(.149,-.061,im.height).reshape((-1,1,1))
src=np.asarray(im,dtype=np.float32)/255.
a=src[:,:,:3];gray=a.mean(axis=2,keepdims=True);a=np.clip((a-gray)*1.34+gray,0.,1.);a=np.clip(a*(1.1+y)-.03,0.,1.)
src[:,:,:3]=a
im=Image.fromarray(np.rint(src*255).astype('uint8'));im.save(WORK/'lettering.png')
print('Title:',im.size)
