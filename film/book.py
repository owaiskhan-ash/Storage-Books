"""The bound volume. Page positions are evaluated in binding space, not screen space."""
from studio import *

W,H,B,P=2.67,1.77,.45,.318
G=.052

def engraving():
    m=pic('vellum.jpg');tree=m.node_tree;bs=tree.nodes['Principled BSDF'];foil=image(m,'foil.png',True)
    tree.links.new(foil,bs.inputs['Metallic'])
    rough=tree.nodes.new('ShaderNodeMath');rough.operation='MULTIPLY_ADD';rough.inputs[1].default_value=-.34;rough.inputs[2].default_value=.64
    tree.links.new(foil,rough.inputs[0]);tree.links.new(rough.outputs[0],bs.inputs['Roughness'])
    # Relief registered to the exact same UVs as the metal mask
    emboss=tree.nodes.new('ShaderNodeBump');emboss.inputs['Strength'].default_value=.48;emboss.inputs['Distance'].default_value=.018
    tree.links.new(image(m,'impress.png',True),emboss.inputs['Height']);tree.links.new(emboss.outputs['Normal'],bs.inputs['Normal'])
    gild=tree.nodes.new('ShaderNodeMixRGB');gild.inputs[1].default_value=(.008,.0002,.0001,1);gild.inputs[2].default_value=(.54,.23,.025,1)
    tree.links.new(foil,gild.inputs[0]);tree.links.new(gild.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.65
    return m

def setup():
    hide=shade(surface('Mulberry binding','981127',.39,0,coat=.15))
    gold=surface('Antique brass','ffb641',.24,.87,'e18024',.15,.18)
    gilt=surface('Polished gold','ffe18d',.22,.83,'eba541',.24,.2)
    ink=surface('Garnet piping','5b0e20',.43)
    satin=surface('Silk bookmark','00667a',.3,0,coat=.22)
    textile=surface('Bookmark selvage','ffb335',.36,.62)
    pages=pic('paper.jpg',.7)
    map_mat=pic('land.jpg',.67,.08)
    endpaper=pic('stars.jpg',.62,.125)
    letter=pic('printed.jpg',.68)
    stamping=engraving()
    hinge=group('Front board hinge')
    root=group('Lower board')
    for sign,g in [(-1,hinge),(1,root)]:
        center=sign*(G+W)/2
        board=box('Bound leather',(center,0,-(B+P)/2),(W-G,H*2,B-P),hide,g,.048)
        # Planar UV on the outside of the padded upper board; its left edge is
        # on the binding when closed. The other faces retain the leather base.
        if sign==-1:
            data=board.data
            data.materials.append(stamping)
            data.polygons[0].material_index=1
            uv=data.uv_layers.new()
            for l in data.loops:
                x,y,_=data.vertices[l.vertex_index].co
                uv.data[l.index].uv=(.5-x/(W-G),.5+y/(2*H))
        box('Silk endpaper',(center,0,-P+.004),(W-G-.09,H*2-.1,.018),ink,g,.008)
        # Metal caps sit over the outer fore-edge. Rims are solid, not painted.
        for s in (-1,1):
            for i in range(2):
                dx=.229 if i==0 else .046;dy=.046 if i==0 else .254
                box('Bound brass corner',(sign*(W-dx/2+.004),s*(H-dy/2+.004),-(B+P)/2),(dx,dy,.12),gold,g,.014)
            orb('Collar button',(sign*(W-.064),s*(H-.064),-B),(.041,.041,.022),gilt,g,16)
            for q in [.115,.181]:
                orb('Tack',(sign*(W-.023),s*(H-q),-B),.012,gilt,g,10)
        # Centered, but very slightly inset, strata of 40 cream deckled leaves.
        wing(g,sign,pages,endpaper if sign==-1 else map_mat)
    binding(hide,gold,gilt,ink)
    ribbon(satin,textile,gilt)
    # Each leaf is one continuous heightfield carrying two different prints.
    leaf(0,endpaper,letter)
    leaf(1,letter,map_mat)
    return hinge

wings=[];sheets=[];spines=[];ribbons=[]
DEPTH=H-.095

def height(u): return .205*(1-math.exp(-10*u))*(1-.978*u)-.04*u

def wing(g,sign,paper,printing):
    n,m=98,6
    # Left-hand content uses the left half of the same continuous chart.
    def top(i,j):
        x=mix(0,W-.085,i)*sign
        return (x,(j-.5)*DEPTH*2,0),(.5+(i*.5)*sign,j)
    vs,fs,uv=sheet(n,2,top)
    if sign<0:fs=[q[::-1] for q in fs]
    stack=mesh('Illustrated flyleaf',vs,fs,printing,g,smooth=True,uv=uv)
    weights=[(height(abs(x)/(W-.085)),0) for x,y,_ in vs]
    wings.append((stack,weights))
    # An undulating fore-edge; head and tail follow the very same profile.
    for edge in [-1,1,0]:
        weights=[]
        def side(i,j):
            u=i if edge else 1
            x=sign*((W-.085)*u+.012*sin(j*pi)*u)
            y=edge*DEPTH if edge else (i-.5)*DEPTH*2
            z=-(P-.014)*(1-j)
            weights.append((height(u)*j,z))
            return (x,y,z),(i,j)
        vs,fs,uv=sheet(n if edge else 2,8,side)
        if (edge==1 and sign>0) or (edge<=0 and sign<0):fs=[q[::-1] for q in fs]
        surface_mesh=mesh('Page signatures',vs,fs,paper,g,smooth=True,uv=uv)
        wings.append((surface_mesh,weights))


def binding(hide,gold,gilt,ink):
    # Curved cross-section transitions from a rolled spine to a flat bridge.
    cuts=[(-H+.024,0),(-H+.057,0),(-H+.073,.012),(-H+.093,.012),(-H+.10,0)]
    for center in [-1.43,-.94,.94,1.43]:
        for k in [-1,1]:
            cuts.extend([(center+.071*k-.012,0),(center+.071*k-.01,.014),(center+.071*k+.01,.014),(center+.071*k+.012,0)])
        cuts.extend([(center-.05,.0),(center-.035,.029),(center+.035,.029),(center+.05,.0)])
    cuts+= [(H-.10,0),(H-.093,.012),(H-.073,.012),(H-.057,0),(H-.024,0)]
    cuts=sorted(cuts)
    n=38
    coords=[];idx=[];ids=[]
    for j,(y,b) in enumerate(cuts):
        for i in range(n+1):
            k=j*(n+1)+i;coords.append((i/n,y,b))
            if i*j:
                idx.append((k-n-2,k-n-1,k,k-1))
                ids.append(1 if b==.014 and cuts[j-1][1]==b else 2 if b==.012 else 0)
    ob=mesh('Rolled spine',coords,idx,[hide,gold,gilt],smooth=True)
    for f,i in zip(ob.data.polygons,ids):f.material_index=i
    so=ob.modifiers.new('Spine material thickness','SOLIDIFY');so.thickness=.063;so.offset=-1
    spines.append((ob,coords))


def ribbon(satin,edge,gilt):
    # Book mark leaves the page stack at the tail; it trails the camera swing.
    def strand(u,v):
        x=.23+.44*v+.065*sin(v*5)+.081*(u*2-1)
        return (x,-DEPTH-.51*v-.07*abs(u*2-1)*v**12,-.10-.13*v-.37*S(.17,.5,v)+.05*sin(8*v)),(u,v)
    vs,fs,uv=sheet(10,38,strand)
    ob=mesh('Satin tail',vs,[q[::-1] for q in fs],[satin,edge],smooth=True)
    for f in ob.data.polygons:f.material_index=int(f.index%10 in (0,9))
    so=ob.modifiers.new('Ribbon thickness','SOLIDIFY');so.thickness=.011
    ribbons.append((ob,vs))


def leaf(order,front,back):
    n,m=62,14
    vs,fs,uv=sheet(n,m,lambda u,v:((u*(W-.082),(v-.5)*DEPTH*2,0),(.5+.5*u,v)))
    # One double-sided surface, two sets of ink. The sampler on the reverse
    # uses a second UV layer instead of coincident front and back faces.
    paint=front.copy();tree=paint.node_tree;nodes=tree.nodes;links=tree.links
    src=next(n for n in nodes if n.type=='TEX_IMAGE')
    dst=nodes.new('ShaderNodeTexImage');dst.image=next(n.image for n in back.node_tree.nodes if n.type=='TEX_IMAGE')
    reverse=nodes.new('ShaderNodeUVMap');reverse.uv_map='Verso'
    links.new(reverse.outputs[0],dst.inputs[0])
    sides=nodes.new('ShaderNodeMixRGB');geo=nodes.new('ShaderNodeNewGeometry')
    links.new(geo.outputs['Backfacing'],sides.inputs[0]);links.new(src.outputs[0],sides.inputs[1]);links.new(dst.outputs[0],sides.inputs[2]);bs=nodes['Principled BSDF']
    links.new(sides.outputs[0],bs.inputs['Base Color']);links.new(sides.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.06
    ob=mesh('Turning leaf %d'%order,vs,fs,paint,smooth=True,uv=uv)
    slot=ob.data.uv_layers.new(name='Verso')
    slot.data.foreach_set('uv',[q for loop in ob.data.loops for q in (1-uv[loop.vertex_index][0],uv[loop.vertex_index][1])])
    ob.data.uv_layers[0].active_render=True
    sheets.append((ob,[(2*uvx-1,uvy) for uvx,uvy in uv],order))


def write(ob,flat):
    ob.data.vertices.foreach_set('co',flat);ob.data.update()

def book_pose(t):
    # The cover leads. Leaves follow successive arcs and settle before the
    # floating diorama opens, with the nearer free corners lagging at the end.
    a=S(.72,2.03,t)
    angle=(1-a)*pi+.022*math.sin(a*pi*1.2)*sin(a*pi)
    return angle

def animate(front,t):
    angle=book_pose(t)
    front.rotation_euler.y=angle
    relaxed=S(.25,.86,1-angle/pi)
    for ob,coords in wings:
        for v,(dz,z) in zip(ob.data.vertices,coords):v.co.z=z+dz*relaxed
        ob.data.update()
    for ob,coords in spines:
        ax,az=G,-B
        bx,bz=-G*cos(angle)-B*sin(angle), G*sin(angle)-B*cos(angle)
        dx,dz=bx-ax,bz-az;d=math.hypot(dx,dz)
        nx,nz=-dz/d,dx/d
        flat=[]
        for u,y,ridge in coords:
            h=(.057+.148*angle/pi)*sin(pi*u)+ridge
            flat+=[ax+u*dx+nx*h,y,az+u*dz+nz*h]
        write(ob,flat)
    for ob,vs in ribbons:
        write(ob,[val for x,y,z in vs for val in (x+.18*sin(t*2.5+6*y)*(y+DEPTH)**2,y,z+.107*cos(3*t+y*5)*(y+DEPTH)**2)])
    for ob,coords,k in sheets:
        start=1.20+.286*k;end=2.219+.292*k
        up=[]
        # Integrate a rolling tangent across the leaf. It bows first at the
        # corner, never through the lower stack, then relaxes at the top.
        for u,v in coords:
            f=S(start,end,t)
            f+=.078*sin(f*pi)*(.55-v)
            a=f*pi
            curl=.74*sin(a*2) + .39*sin(a)**2
            if abs(curl)<.00001:
                x,z=u*cos(a),u*sin(a)
            else:
                x=(sin(a+curl*u)-sin(a))/curl
                z=(cos(a)-cos(a+curl*u))/curl
            x*=W-.085;z*=W-.085
            y=(v-.5)*DEPTH*2
            z+=height(u)*relaxed*(cos(a)**2)
            z+=.0035+(.011 if k==0 else .005)*cos(a)**2 if a<pi*.5 else .0035+(.011 if k==1 else .005)*cos(a)**2
            up.extend((x,y,z))
        write(ob,up)
