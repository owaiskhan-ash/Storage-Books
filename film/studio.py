"""Mesh, light and surface helpers for the miniature set. Coordinates: Z up, front -Y."""
import math, os
from math import atan2, pi, radians, sin, cos, sqrt
from pathlib import Path
import bpy
from mathutils import Vector, Euler, Quaternion

ROOT=Path(__file__).resolve().parent
WORK=Path(os.environ.get('WORK','frames')).resolve()
MAPS=WORK/'maps'
scene=bpy.context.scene

def rgba(col):
    if isinstance(col,tuple): return col
    def channel(c):
        x=int(c,16)/255
        return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    return tuple(channel(col[k:k+2]) for k in range(0,6,2))+(1.,)

def mix(a,b,t): return a+(b-a)*t

def S(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)

def surface(name, col, rough=.45, metal=0, emission=None, strength=0, coat=0.):
    m=bpy.data.materials.new(name);m.use_nodes=True
    params=m.node_tree.nodes['Principled BSDF'].inputs
    params['Base Color'].default_value=rgba(col)
    params['Roughness'].default_value=rough
    params['Metallic'].default_value=metal
    params['Coat Weight'].default_value=coat
    if emission:
        params['Emission Color'].default_value=rgba(emission)
        params['Emission Strength'].default_value=strength
    return m

def image(m, file, gray=False):
    n=m.node_tree.nodes.new('ShaderNodeTexImage')
    n.image=bpy.data.images.load(str(MAPS/file),check_existing=True)
    if gray: n.image.colorspace_settings.name='Non-Color'
    n.extension='EXTEND';n.interpolation='Linear'
    return n.outputs['Color']

def pic(file, rough=.64, glow=0):
    m=surface(file,'ffffff',rough); bs=m.node_tree.nodes['Principled BSDF']
    tex=image(m,file)
    m.node_tree.links.new(tex,bs.inputs['Base Color'])
    if glow:
        m.node_tree.links.new(tex,bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=glow
    return m

def shade(m, strength=.14, grain=156):
    tree=m.node_tree; bs=tree.nodes['Principled BSDF']
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=grain;noise.inputs['Detail'].default_value=1
    bump=tree.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=strength;bump.inputs['Distance'].default_value=.009
    tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

def link(name,data,pos,parent=None,material=None):
    ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob);ob.parent=parent;ob.location=pos
    if material:
        for mat in material if isinstance(material,list) else [material]:data.materials.append(mat)
    return ob

def group(name,xyz=(0,0,0),parent=None):return link(name,None,xyz,parent)

def mesh(name,verts,faces,mat,p=None,xyz=(0,0,0),smooth=False,bevel=0,uv=None):
    g=bpy.data.meshes.new(name);g.from_pydata(verts,[],faces);g.update()
    ob=link(name,g,xyz,p,mat)
    if smooth:
        for f in g.polygons: f.use_smooth=True
    if uv:
        slot=g.uv_layers.new()
        slot.data.foreach_set('uv',[c for loop in g.loops for c in uv[loop.vertex_index]])
    if bevel:
        mod=ob.modifiers.new('Soft edge','BEVEL');mod.width=bevel;mod.segments=3;mod.harden_normals=True;mod.limit_method='ANGLE';mod.angle_limit=.54
        normal=ob.modifiers.new('Face weights','WEIGHTED_NORMAL');normal.keep_sharp=True
    return ob

def box(name,xyz,sizes,mat,p=None,bevel=0):
    x,y,z=(q/2 for q in sizes)
    vertices=[(a*x,b*y,c*z) for c in (-1,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    return mesh(name,vertices,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat,p,xyz,False,bevel)

def lathe(name,xyz,profile,mat,p=None,segments=40,smooth=True,bevel=0,phase=0):
    vs=[];fs=[];n=segments
    for j,(r,z) in enumerate(profile):
        for i in range(n):
            a=phase+2*pi*i/n;vs.append((r*sin(a),-r*cos(a),z))
            o=j*n+i;h=j*n+(i+1)%n
            if j:fs.append((o-n,h-n,h,o))
    fs.append(tuple(range(n))[::-1]);fs.append(tuple(range(len(vs)-n,len(vs))))
    ob=mesh(name,vs,fs,mat,p,xyz,smooth,bevel)
    for x in [-1,-2]:ob.data.polygons[x].use_smooth=False
    return ob

def tube(name,xyz,r,h,mat,p=None,bevel=.006,segments=36):
    return lathe(name,xyz,[(r,0),(r,h)],mat,p,segments,True,bevel)

def orb(name,xyz,size,mat,p=None,n=18):
    profile=[(max(.00001,cos(i*pi/n)),sin(i*pi/n)) for i in range(-n//2,n//2+1)]
    ob=lathe(name,xyz,profile,mat,p,n);ob.scale=size if isinstance(size,tuple) else (size,)*3
    return ob

def stroke(name,points,r,mat,p=None,cycle=False):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=r;curve.bevel_resolution=1;curve.use_fill_caps=True
    sp=curve.splines.new('POLY');sp.points.add(len(points)-1);
    for v,pos in zip(sp.points,points):v.co=(*pos,1)
    sp.use_cyclic_u=cycle;return link(name,curve,(0,0,0),p,mat)

def sheet(n,m,vert):
    vs=[];uv=[];fs=[]
    for j in range(m+1):
        for i in range(n+1):
            a,b=vert(i/n,j/m);vs.append(a);uv.append(b)
            k=j*(n+1)+i
            if i*j: fs.append((k-n-2,k-n-1,k,k-1))
    return vs,fs,uv

def light(name,xyz,point,energy,size,color,kind='AREA'):
    l=bpy.data.lights.new(name,kind);l.color=rgba(color)[:3];l.energy=energy
    if kind=='AREA':l.shape='DISK';l.size=size
    else:l.shadow_soft_size=size
    ob=link(name,l,xyz);ob.rotation_euler=(Vector(point)-ob.location).to_track_quat('-Z','Y').to_euler();return ob

def star(name,pos,r,mat,parent=None,points=5):
    vs=[(0,-r*.37,0),(0,r*.37,0)];fs=[]
    for i in range(points*2):
        a=i*pi/points;k=r if i%2==0 else r*.465
        vs.append((k*sin(a),0,k*cos(a)))
        j=i+2;h=2+(i+1)%(points*2);fs += [(0,h,j),(1,j,h)]
    return mesh(name,vs,fs,mat,parent,pos,False,.035*r)
