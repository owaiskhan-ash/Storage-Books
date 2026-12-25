"""Cycles foreground render, in seconds (30 frames per second by default)."""
from studio import *
import sys, time, json
import book
from bpy_extras.object_utils import world_to_camera_view

fps=int(os.environ.get('FPS','30'))
width=int(os.environ.get('WIDTH','1440'))
quality=int(os.environ.get('SPP','16'))
preview=bool(os.environ.get('PREVIEW',''))
work=WORK/('proof' if preview else 'beauty')
work.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
# Bind the fresh scene in the small mesh helper module too.
import studio
scene=studio.scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=quality
scene.cycles.use_denoising=quality>3;scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_min_samples=min(5,quality);scene.cycles.adaptive_threshold=.055
scene.cycles.max_bounces=3;scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2
scene.cycles.sample_clamp_indirect=2;scene.cycles.use_light_tree=True
scene.cycles.caustics_reflective=False;scene.cycles.caustics_refractive=False
scene.render.use_persistent_data=True;scene.render.resolution_percentage=100
scene.render.resolution_x=width;scene.render.resolution_y=width*2//3
scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.file_format='PNG'
scene.render.image_settings.compression=10;scene.render.film_transparent=True
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Blue hour');scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=rgba('abbdf0');bg.inputs[1].default_value=.30

camera=link('Prime',bpy.data.cameras.new('Prime'),(0,0,0));scene.camera=camera
camera.data.clip_start=.01;camera.data.clip_end=100;camera.data.sensor_fit='HORIZONTAL'
# A two-colour rim setup with an overhead softbox gives brass a moving highlight.
key=light('Honey key',(-3,-5,7),(0,0,0),410,4.8,'ffce9c')
fill=light('Nordic fill',(5,-1,3),(0,0,.6),140,3.6,'87baff')
rim=light('Moon rim',(0,3,4.5),(0,0,1),370,2.3,'90cfff')
window=light('Gilt box',(3.1,5,5),(1,0,0),810,3.4,'ffce88')
strip=light('Gilt edge',(-5,1.5,2),(1,0,0),265,2.8,'ffa554')
wick=light('Beam',(0,-.6,.55),(0,0,0),0,1.0,'ffab3c','POINT')

front=book.setup()
if not os.environ.get('BOOK_ONLY'):
    import kingdom
    kingdom.setup()

def camera_at(t):
    # Orbit around the projected centre of the changing volume rather than
    # keeping a static camera and sliding two flat planes across the picture.
    yaw=radians(-32+54*S(-.6,2.25,t)-32*S(2.25,5.35,t))
    pitch=radians(46+12*S(-.2,1.3,t)-29*S(1.30,2.81,t)-9*S(2.81,4.95,t))
    roll=radians(-4+7*S(.26,1.95,t)-3.5*S(2.23,4.10,t))
    aim=Vector((1.334*(1-S(1.32,2.035,t)),0,.37+.26*S(.03,.85,t)+.28*S(.84,1.4,t)-.66*S(1.53,2.46,t)+1.16*S(2.5,3.26,t)))
    to=Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))
    d=12.3+.9*S(.1,1.6,t)-.46*S(1.9,4.5,t)
    camera.location=aim+to*d
    camera.rotation_euler=((-to).to_track_quat('-Z','Y') @ Quaternion((0,0,1),roll)).to_euler()
    frame=5.2+.34*S(.05,.8,t)+.64*S(.72,1.31,t)+1.23*S(1.52,2.12,t)-.51*S(2.12,2.60,t)+.30*S(2.6,3.24,t)-.35*S(3.26,5.,t)
    camera.data.lens=36*d/frame
    camera.data.shift_x=camera.data.shift_y=0
    camera.data.dof.use_dof=False

def plan_shot():
    # Project a simplified bounding hull at 48 Hz *before* the shot, including
    # the flyaway corners and ribbon. Lowpass the lens and aim once, then ease
    # them into the reveal. No per-frame crop or jittery reactive tracking.
    import numpy as np
    from scipy.ndimage import gaussian_filter1d
    curves=[]
    for stamp in range(241):
        t=stamp/48
        camera_at(t)
        a=book.book_pose(t)
        co,si=cos(a),sin(a)
        hull=[]
        for u in (0,book.W+.03):
            for y in (-book.H,book.H):
                for z in (-book.B,.045):
                    hull.extend([(u,y,z),(-co*u+si*z,y,si*u+co*z)])
        hull += [(.4,-2.235,-.716),(.81,-2.235,-.712)]
        for leaf in (0,1):
            for v in (0,.5,1):
                f=S(1.2+.286*leaf,2.219+.292*leaf,t);f+=.078*sin(f*pi)*(.55-v)
                ang=f*pi;amp=.74*sin(ang*2)+.39*sin(ang)**2
                if abs(amp)>.001:hull.append((2.59*(sin(ang+amp)-sin(ang))/amp, (v-.5)*3.4,2.59*(cos(ang)-cos(ang+amp))/amp))
        if t>2.05:
            for x,y,z in [(.0,.53,3.09),(-1.9,.82,2.49),(1.91,.82,2.61)]:hull.append((x,y,z*S(2.36,3.18,t)))
        inv=camera.rotation_euler.to_matrix().transposed()
        cam_pts=[inv@(Vector(u)-camera.location) for u in hull]
        xs=[x/(-z) for x,y,z in cam_pts];ys=[y/(-z) for x,y,z in cam_pts]
        f=max((max(xs)-min(xs))/.88,(max(ys)-min(ys))*1.5/.88)
        curves.append((f,(max(xs)+min(xs))/2,(max(ys)+min(ys))/2))
    curves=np.array(curves)
    smooth=gaussian_filter1d(curves,5.,axis=0,mode='nearest')
    required=curves[:,0]+np.maximum(2*np.abs(smooth[:,1]-curves[:,1]),3*np.abs(smooth[:,2]-curves[:,2]))
    from scipy.ndimage import maximum_filter1d
    smooth[:,0]=gaussian_filter1d(maximum_filter1d(required,7),4)*1.002
    return smooth

lenses=plan_shot()

def render(k):
    t=k/fps
    camera_at(t);book.animate(front,t)
    q=t*48;i=int(q);f,x,y=mix(lenses[i],lenses[min(240,i+1)],q-i)
    camera.data.lens=36/f;camera.data.shift_x=x/f;camera.data.shift_y=y/f
    if not os.environ.get('BOOK_ONLY'):kingdom.animate(t)
    wick.data.energy=0 if t<1.13 else 45*S(1.13,1.6,t)+83*S(2.19,2.64,t)-102*S(2.64,3.35,t)
    window.location.x=6.55-4.75*S(-.54,1.09,t)
    window.data.energy=340 + 145*S(.38,.77,t) - 210*S(1.1,1.76,t)
    bpy.context.view_layer.update()
    points={}
    def project(xyz):
        a,b,z=world_to_camera_view(scene,camera,Vector(xyz));return [round(a,6),round(1-b,6)]
    for name,pt in {'origin':(0,0,0),'lens':(0,-.1,.37),'moon':(.6,.6,1.7),'gate':(0,-.625,.86),'tab':(.73,-2.2,-.65),'corner':(2.5,-1.6,.42)}.items():points[name]=project(pt)
    # Track markers for the glittering crest, moving ribbon of light and sun.
    for name,u,v in [('gem',.5,.717),('spire',.5,.592),('crescent',.584,.698),('clasp',.908,.931),('bottom',.934,.055)]:
        x=-(book.G+u*(book.W-book.G));z=-book.B;a=book.book_pose(t)
        points[name]=project((cos(a)*x+sin(a)*z,(v-.5)*2*book.H,-sin(a)*x+cos(a)*z))
    points['track']=[project((2.33*sin(i*.06283),.11-1.59*cos(i*.06283),.08+i*.031)) for i in range(101)]
    start=time.time();scene.render.filepath=str(work/('%04d.png'%k));bpy.ops.render.render(write_still=True)
    (work/('%04d.json'%k)).write_text(json.dumps(points))
    print('Finished %.2fs frame %d in %.3fs'%(t,k,time.time()-start),flush=True)

if __name__=='__main__':
    if len(sys.argv)>1: selected=list(map(int,sys.argv[1:]))
    else:selected=[i for i in range(int(os.environ.get('START',0)),int(os.environ.get('STOP',fps*5))) if not (work/('%04d.json'%i)).exists()]
    for frame in selected:render(frame)
