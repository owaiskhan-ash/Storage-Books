"""The keeper of stars: a little clockwork kingdom hiding between the leaves."""
from studio import *
from random import Random
from book import height
rng=Random(237)
rand=rng.uniform
paper_toys=[];pennants=[];stars=[];clouds=[];lights=[]

# Local palette. Warm limestone and copper against lapis ceramic roofs.
def lit(name,col,watt):
    m=surface(name,col,.28,0,col,watt);m.cycles.emission_sampling='NONE';return m
wall=surface('Ivory plaster','ffe3b3',.61)
chamfer=surface('Pale stone trim','fff4d4',.57)
sand=surface('Sandstone','efa867',.57)
brick=surface('Tile red','c7462d',.48)
bronze=surface('Clock bronze','743325',.42,.35)
copper=surface('Warm copper','d5722e',.32,.6)
lamp=lit('Candlelit interior','ffab34',5.5)
fire=lit('Welcoming glow','ffce52',10)
night=surface('Window recess','321d36',.55)
gold=surface('Golden brass','ffb327',.24,.77,'fd9521',.31,.2)
gilt=surface('Gleaming edge','ffdf82',.25,.66,'ffb023',.6)
flagred=surface('Red velvet','e2182c',.35,0,'e81c19',.16)
flagstripe=surface('Flag hem','ffb728',.5,0,'ffb728',.55)
roof1=surface('Lapis sky','1754a2',.36,.17,coat=.23)
roof2=surface('Peacock','016784',.33,.1,coat=.35)
roof3=surface('Dusk enamel','2c427b',.33,.11,coat=.35)
roofs=[roof1,roof2,roof3]
plaster=surface('Ivory tiles','ffe1a1',.48)
back=surface('Cold mountains','476495')
front=surface('Blue hills','427aa0')
snow=surface('Snow','ecf5ff')
trunk=surface('Bark','78412a')
land=surface('Soft turf','88ba37',.78)
moss=surface('Moss','60a343',.66)
shale=surface('Shale','657073')
fern=surface('Treetops','164c46',.67)
fir=surface('Balsam','15613e',.64)
cedar=surface('Cedar','19765f',.62)
sage=surface('Sage','369458',.7)
apricot=surface('Maple','f4702c',.58)
tangerine=surface('Persimmon','de4523',.61)
yellow=surface('Golden leaves','ffbe27',.58)
peaks=[moss,sage,cedar,fern]
river=surface('Pond','089ac5',.21,.37,'2e9dc4',.23,.36)
foam=surface('Sky in water','97ffff',.3,.12,'4bc7ff',.59)
path=surface('Warm bridge','e8a755',.5)
moon=surface('Lantern moon','ffb62c',.25,.39,'ffb536',1.55)
fluff=surface('Marshmallow clouds','ffe5ce',.69,0,'ffd6ab',.19)


def pop(name,location,when,span=.53,style='house'):
    ob=group(name,location);paper_toys.append((ob,location,when,span,style));return ob


def arch(g,x,y,z,r,h,mat,shade,trim,door=False):
    # Arch with an actual inset, a stone reveal and glowing leaded panes.
    def build(rad,bar,depth):
        return [(x-rad,y-depth,z),(x+rad,y-depth,z)]+[(x+rad*cos(k*pi/12),y-depth,z+bar+rad*sin(k*pi/12)) for k in range(13)]
    border=build(r,h-r,0); inner=build(r*.72,h-r,.007)
    verts=border+inner
    faces=[(k,k+1,k+16,k+15) for k in range(14)]+[(14,0,15,29)]
    mesh('Arched window frame',verts,faces,trim,g)
    mesh('Recess',inner,[tuple(range(15))],shade,g)
    pane=build(.53*r,h-r*1.05,.01)
    mesh('Glowing glass',pane,[tuple(range(15))],mat,g)
    box('Sill',(x,y-.014,z),(2.18*r,.03,.2*r),gold if door else sand,g)
    if door:
        for side in [-1,1]:
            box('Portal post',(x+side*r*.64,y-.026,z+h*.32),(.041,.039,h*.66),gold,g,.008)
        stroke('Crown of the arch',[(x+r*.91*cos(k*pi/22),y-.021,z+h-r+r*.91*sin(k*pi/22)) for k in range(23)],.015,gold,g)
        return
    if r>.059:
        box('Mullion',(x,y-.014,z+.39*h),(r*.114,.015,h*.8),bronze,g)
        box('Transom',(x,y-.015,z+.48*h),(r*1.2,.012,r*.11),bronze,g)


def flag(g,z,scale):
    mast=group('Bannerman',(0,0,z),g);mast.scale=(scale,)*3
    tube('Flagpole',(0,0,0),.012,.31,gold,mast,.002,14)
    orb('Finial',(0,0,.317),.027,gilt,mast,14)
    n=16;verts=[];faces=[];ratios=[0,.11,.88,1]
    for j,ratio in enumerate(ratios):
        for i in range(n+1):
            u=i/n;verts.append((.432*u,0,.124+ratio*.164+u*(.061 if j<2 else -.048)))
            k=(n+1)*j+i
            if i*j:faces.append((k-n-2,k-n-1,k,k-1))
    banner=mesh('Pennant',verts,faces,[flagred,flagstripe],mast,smooth=True)
    for f in banner.data.polygons:f.material_index=int(f.index<n or f.index>=2*n)
    so=banner.modifiers.new('Silk lining','SOLIDIFY');so.thickness=.004
    pennants.append((banner,verts,rand(.2,2.1)))


def roof(g,r,z,h,material,tiers,scarf=1.):
    rr=r*1.3
    crown=group('Ceramic spire',(0,0,z),g)
    tube('Roof fascia',(0,0,0),rr,.028,gold,crown)
    for i in range(tiers):
        u=i/tiers;v=(i+1)/tiers
        a=rr*((1-u)**1.32)+.016;b=rr*((1-v)**1.32)+.016
        lathe('Barrel tiles',(0,0,0),[(a-.012,.024+h*u),(a,.034+h*u),(a-.004,.046+h*u),(b*.87,.055+h*v)],material,crown,32,True,.004)
    lathe('Gold tile trim',(0,0,0),[(rr*.30,h*.551+.051),(rr*.27,h*.584+.053)],gold,crown,32,True,.001)
    if r>.19:
        for n in range(12):
            a=n*2*pi/12
            x,y=(rr+.008)*sin(a),-(rr+.008)*cos(a)
            ob=box('Cornice diamond',(x,y,.028),(.032,.021,.032),gilt,crown,.004)
            ob.rotation_euler=(0,pi/4,a)
    tube('Spire tip',(0,0,h+.02),r*.11,.07,gold,crown,.003,12)
    orb('Gold sphere',(0,0,h+.083),r*.22,gilt,crown,16)
    if scarf>0:flag(crown,h+.076,scarf)


def turret(x,y,base,r,h,cap,col,when,scarf=0,rows=1,slots=5):
    g=pop('Ivory tower',(x,y,base),when,span=.66 if h>1 else .51)
    tube('Tower',(0,0,0),r,h,wall,g,bevel=.013)
    tube('Sandstone base',(0,0,.014),r*1.1,h*.084,sand,g)
    tube('Chamfer',(0,0,h*.11),r*1.08,.024,chamfer,g)
    if rows>1:
        tube('Mid trim',(0,0,h*.51),r*1.045,.04,sand,g)
        tube('Mid trim',(0,0,h*.547),r*1.06,.022,gold,g)
    for i in range(rows):
        wl=r*.319 if slots==5 else r*.265
        ht=min(.279,wl*3.25,h*.35)
        for j in range(slots):
            if j>slots/3 and j<slots*2/3:continue
            window=group('Window',(0,0,h*.88-ht-.024-i*h*.38),g)
            window.rotation_euler.z=2*pi*j/slots+.04
            arch(window,0,-r-.002,0,wl,ht,lamp,night,bronze)
    # Layered mouldings just below the spire, corbelled out over the wall.
    tube('Turret lip',(0,0,h-.04),r*1.05,.035,gold,g)
    lathe('Eaves',(0,0,h-.021),[(r*1.02,0),(r*1.17,.035),(r*1.17,.078)],chamfer,g,40,True,.006)
    if cap:
        roof(g,r,h+.051,cap,roofs[col],max(4,int(cap*10)),scarf)
    else:
        tube('Open walk',(0,0,h+.042),r*1.22,.042,sand,g)
        for i in range(9):
            a=2*pi*i/9
            merlon=box('Merlon',(r*sin(a),-r*cos(a),h+.135),(r*.41,r*.42,.10),chamfer,g,.009)
            merlon.rotation_euler.z=a
    return g


def facade():
    # A gatehouse with cut stone trim, paired lanterns, and a working clock face.
    g=pop('Gatehouse',(0,-.13,.34),2.65,.53)
    box('Rose keep',(0,.155,.41),(1.346,.836,.84),wall,g,.025)
    box('Rampart trim',(0,.155,.725),(1.392,.88,.066),gold,g,.012)
    for i in range(-5,6): box('Rampart',(i*.119,-.233,.86),(.07,.085,.151),chamfer,g,.009)
    front=-.508
    verts=[]
    for y in [front,.174]:
        verts += [(-.36,y,0),(.36,y,0),(.36,y,.997),(0,y,1.42),(-.36,y,.997)]
    faces=[tuple(range(5)),tuple(reversed(range(5,10)))]+[(i,i+5,(i+1)%5+5,(i+1)%5) for i in range(5)]
    mesh('Tall clock gable',verts,faces,wall,g,bevel=.018)
    for s in (-1,1):
        box('Side trim',(s*.328,front-.004,.49),(.046,.041,.98),sand,g,.008)
        box('Roof lip',(s*.193,-.17,1.198),(.635,.81,.117),roof1,g,.024).rotation_euler.y=s*.853
        box('Copper trim',(s*.192,-.586,1.206),(.627,.062,.06),gold,g,.012).rotation_euler.y=s*.853
    for z,h in ((0,.083),(.723,.044),(.772,.024)):
        box('Carved lintel',(0,front-.028,z),(.78,.085,h),chamfer if z!=.723 else gold,g,.008)
    arch(g,0,front-.038,.042,.256,.64,fire,bronze,sand,True)
    for s in (-1,1):
        tube('Lamp hook',(s*.301,front-.061,.426),.039,.07,gold,g,.005,8)
        orb('Lamp',(s*.301,front-.061,.50),(.038,.038,.056),lamp,g)
    for r,y,m in ((.175,-.553,bronze),(.161,-.584,gilt),(.132,-.601,roof3)):
        tube('Clock rim',(0,y,1.014),r,.034,m,g).rotation_euler.x=pi*.5
    for i in range(12):
        a=pi*i/6
        orb('Hour pin',(.108*sin(a),-.64,1.014+.108*cos(a)),.011,fire,g,10)
    stroke('Clock hands',[(-.056,-.644,1.075),(0,-.644,1.014),(.088,-.644,1.06)],.009,gilt,g)
    star('Star of the gate',(0,-.627,1.455),.089,gilt,g)
    # The last stair rests on a golden stone landing and two supports.
    plinth=tube('Circular landing',(0,-1.124,-.299),.445,.105,sand,g,.015,48);plinth.scale.y=.628
    plinth=tube('Landing rim',(0,-1.124,-.214),.414,.024,path,g,.008,48);plinth.scale.y=.628
    for s in (-1,1):
        box('Stair supports',(s*.29,-.868,-.18),(.14,.59,.194),sand,g,.032)
    for i in range(6):
        w=.58+.052*i;z=-.037*i+.047
        box('Gate steps',(0,-.639-.104*i,z-.054),(w,.125,.093),sand,g,.014)
        box('Step edge',(0,-.66-.104*i,z-.016),(w+.027,.132,.024),chamfer,g,.006)
    for s in (-1,1):
        for j in (0,2,4):
            x=s*(.285+j*.024);y=-.66-.102*j;z=-.039*j+.04
            box('Post',(x,y,z+.044),(.071,.072,.18),chamfer,g,.008)
            orb('Gate light',(x,y,z+.165),.044,lamp,g)


def fir_tree(x,y,z,h,mat,when):
    g=pop('Fir',(x,y,z),when,.42,'tree')
    tube('Trunk',(0,0,-.04),.045*h,.34*h,trunk,g,.002,10)
    for j in range(3):
        top=h*(.68+.16*j);base=h*(.178+.18*j);r=h*(.256-.042*j)
        lathe('Needles',(0,0,base),[(.85*r,-.018),(r,0),(.97*r,.017),(.59*r,.34*(top-base)),(.012,top-base)],mat,g,16,True,.005,rand(-.3,.3))


def maple(x,y,z,h,k,t):
    g=pop('Golden oak',(x,y,z),t,.365,'tree')
    tube('Stem',(0,0,-.05),.072*h,h*.68,trunk,g,.002,12)
    mat,high=[(apricot,yellow),(tangerine,apricot),(sage,land)][k]
    for i in range(5):
        a=i*2.4
        orb('Foliage',(.203*h*sin(a),.203*h*cos(a),(.56+.052*i)*h),(.236*h,.233*h,.30*h),mat if i<3 else high,g,14)
    orb('Foliage',(0,0,.85*h),.271*h,high,g,18)


def hillside():
    # Rolling islands, tapered down to meet the printed perimeter.
    g=pop('Kingdom footings',(0,.13,.035),2.47,.58,'hill')
    orb('Basalt',(0,.04,.073),(1.46,1.09,.21),shale,g,38)
    orb('Meadow',(0,.028,.115),(1.46,1.09,.22),moss,g,38)
    for k in [-1,1]:
        spur=pop('Countryside',(k*1.42,.28,.064),2.50+.037*k,.59,'hill')
        orb('Upland',(0,.16,.051),(.942,.94,.254),moss,spur,28)
        orb('Foothill',(-.255*k,-.424,.035),(.914,.676,.227),land,spur,32)
        orb('Foreland',(-.63*k,-1.01,-.03),(.585,.48,.178),moss,spur,28)
        for i in range(26):
            x,y=rand(-.77,.66)*k,rand(-.76,.62)
            if x*k<-.5 and y>-.5:continue
            size=rand(.065,.154)
            orb('Bramble',(x,y,rand(.115,.244)),(size,size,size*rand(.84,1.31)),rng.choice(peaks),spur,10)
        for i in range(8):
            x,y=rand(-.57,.5)*k,rand(-.82,-.56)
            for j in range(3):orb('Buttercup',(x+.045*cos(j*2.1),y+.04*sin(j*2.1),.231),.026,yellow if i%2 else flagred,spur,8)
        for i in range(6):
            x,y=rand(-.23,.51)*k,rand(-.886,-.666);h=rand(.068,.172)
            orb('Boulder',(x,y,.054),(h,h*.733,h*1.23),shale,spur,10)
    # A small stream on each side meets the watercolour. The edges taper
    # below the map, instead of ending in a vertical cut at the page.

    water=pop('The stream',(0,0,0),2.61,.43,'hill')
    def brook(u,v):
        x=-1.023+v*1.922
        y=-.971-.404*sin(pi*v)-.049*cos(2*pi*v)+(u-.5)*(.15+.049*sin(8*v))
        z=height(abs(x)/2.585)+.029+.048*sin(v*pi)-.022*cos(2*pi*u)-.049*S(.88,.99,v)
        return (x,y,z),(u,v)
    vs,fs,uv=sheet(6,64,brook)
    mesh('River',vs,[f[::-1] for f in fs],river,water,smooth=True)
    for i in range(17):
        a=rand(.22,.81);v=rand(.11,.91)
        pts=[]
        for j in range(5):
            (x,y,z),_=brook(a,v+j*.006);pts.append((x,y,z+.004))
        stroke('Foam',pts,.004,foam,water)
    for s in (-1,1):
        for j in range(14):
            x=s*(.445+.066*j)
            y=-1.172+.371*(j/14)**2+.012*cos(j*6.64)
            r=rand(.065,.136)
            orb('Water stones',(x,y,.145), (r,.759*r,r*.74),shale if j%3 else moss,water,14)
        for j in range(8):
            x=s*rand(.44,1.47);y=-1.02+.28*(abs(x)-.45)
            z=.22;size=rand(.042,.082)
            tube('Amanita',(x,y,z-.055),size*.372,.126,chamfer,water,.004,10)
            orb('Red mushroom',(x,y,z+.074),(size,size,size*.62),flagred,water,12)
            for a in (1,3,5):orb('Freckle',(x+size*.48*sin(a),y+size*.48*cos(a),z+.074+size*.491),size*.16,chamfer,water,8)



def mountain(x,y,h,r,t,k):
    g=pop('Paper mountains',(x,y,.034),t,.57,'fold')
    vs=[];fs=[];n=12
    wiggles=[rand(.68,1.08) for i in range(n)]
    ledges=[rand(.585,.725)-.09*(i%2) for i in range(n)]
    for j in range(4):
        for i in range(n):
            a=i*2*pi/n;f=[0,.25,ledges[i],.97][j];b=r*wiggles[i]*(1-f**1.2)
            vs.append((b*sin(a)-.162*h*f,-b*.55*cos(a),f*h))
            if j:
                h0=i+n*j;h1=(i+1)%n+n*j;fs.extend([(h0-n,h1-n,h1),(h0-n,h1,h0)])
    fs.append(tuple(range(3*n,4*n)))
    ob=mesh('Snow-capped ridge',vs,fs,[back if k else front,snow],g,bevel=.01)
    for i in range(4*n,len(fs)):ob.data.polygons[i].material_index=1


def crest():
    # A real, round-ended crescent section, lit independently of the castle.
    g=pop('The crescent',(-1.592,.324,2.21),2.96,.67,'orb')
    vs=[];fs=[];n=36;N=18
    for j in range(n+1):
        f=j/n;a=.54+f*4.05
        minor=.01+.124*sin(pi*f)**1.08
        for i in range(N):
            b=i*2*pi/N;rr=.396+minor*cos(b)
            vs.append((rr*cos(a),minor*sin(b)*.77,rr*sin(a)))
            k=j*N+i;l=j*N+(i+1)%N
            if j:fs.append((k-N,l-N,l,k))
    ob=mesh('Amber lantern moon',vs,fs,moon,g,smooth=True);ob.rotation_euler.y=-.312
    star('Moon companion',(.253,-.068,.162),.129,gilt,g)
    star('Moon companion',(.388,-.059,.456),.053,gilt,g)
    for i,(x,y,z,r) in enumerate([(1.548,-.192,1.934,.165),(2.32,.55,1.606,.103),(1.084,.91,2.59,.124),(-2.31,.13,1.156,.103),(-1.08,.92,2.75,.109),(-2.17,1,2.21,.066),(.802,.40,2.83,.055),(2.007,-.081,2.601,.113),(-1.75,-.593,1.479,.048)]):
        anchor=pop('North star',(x,y,z),2.944+.032*i,.46,'orb')
        ob=star('Gold star',(0,0,0),r,gilt,anchor)
        stars.append((ob,rand(0,pi)))
    for j,(x,y,z,k) in enumerate([(-1.946,.203,1.56,.584),(1.942,1.23,2.001,.568),(1.033,.466,2.369,.333),(-2.205,1,1.082,.36)]):
        bob=pop('Cloud',(x,y,z),2.922+j*.054,.56,'cloud')
        for i,(u,w,r) in enumerate([(-.5,0,.19),(-.24,.132,.265),(.063,.22,.31),(.346,.078,.247),(.534,-.009,.167)]):
            orb('White puff',(k*u,0,k*w),(r*k,r*k,r*k*.75),fluff,bob,18)
        orb('White puff',(.032,-.01,-.026),(.57*k,.198*k,.144*k),fluff,bob,18)
        clouds.append((bob,x,y,z,j))


def setup():
    hillside()
    for i,(x,h,r) in enumerate([(-1.799,.73,.46),(-1.198,1.293,.715),(-.84,.865,.52),(.7,1.32,.47),(1.25,1.449,.66),(1.72,.785,.62),(2.05,.58,.37)]):
        mountain(x,1.185,h,r,2.55+.07*cos(i*2),i%2)
    turret(0,.574,.306,.30,1.409,.776,0,2.622,1.05,2,6)
    for s in (-1,1):
        turret(s*.542,.368,.31,.225,1.144+.064*s,.593,1,2.57+s*.068,.72,2)
        turret(s*.948,.402,.30,.148,.693+.081*s,.409,2,2.72+.04*s)
        turret(s*.563,-.368,.27,.185,.668,0,1,2.716-s*.057)
        for i in range(4):
            x=s*(1.036+.333*i);y=[-.233,.32,-.27,.01][i]
            fir_tree(x,y,.18-.07*(i==3),[.516,.98,.648,.467][i]+s*.049,[fir,fern,cedar,fern][i],2.662+.053*i+.075*s)
        for i in range(3):
            x=s*(1.204+.347*i);y=.795+rand(-.122,.122)
            fir_tree(x,y,.17,rand(.63,1.1),rng.choice([cedar,fir,fern]),rand(2.67,2.907))
        maple(1.525*s,-.26,.19,.583+.039*s,1 if s<0 else 0,2.80-.011*s)
        maple(1.95*s,.5,.165,.55,0 if s<0 else 2,2.85+.071*s)
        maple(.87*s,-.647,.109,.43,2,2.79)
    facade()
    crest()
    for xyz,watt,clr in [((.0,-.9,.64),14,'ff8b1c'),((-.76,.133,1.36),9,'ffbd64'),((.7,-.4,1.321),10,'ffa03c'),((-1.9,-.01,2),23,'ffb434')]:
        ob=light('Candle',xyz,(0,0,0),0,.53,clr,'POINT');lights.append((ob,watt))


def animate(t):
    for ob,(x,y,z),start,duration,style in paper_toys:
        k=min(1,max(0,(t-start)/duration))
        e=1-(1-k)**3*(1+3*k)+.236*sin(2.95*pi*k)*k*(1-k)
        h=.001+e+.088*sin(k*pi)*sin(k*pi*.89)
        if k==1:h=1
        xz=(.15+.85*S(0,.89,k)) if style=='hill' else (.4+.6*S(.0,.67,k))
        if k<.001:xz=.0001
        ob.scale=xz,xz,h
        angle={'fold':-1.39,'house':.121,'tree':-.467,'cloud':.101,'orb':-.337}.get(style,0)
        ob.rotation_euler.x=angle*(1-S(.05,.9,k))
        ob.location.z= -.096 + (z+.096)*S(.0,.76,k) if style!='orb' else -.062+(z+.062)*S(0,.971,k)
        if style=='orb':
            ob.location.z+=.084*sin(t*3.21+x*7.46)*min(1,k*1.4)
            ob.rotation_euler.y=.132*sin(2.1*t+2*x)
    for ob,x,y,z,j in clouds:
        k=S(2.944+j*.054,3.46+j*.054,t)
        ob.location.x=x+sin(t*2.2+j)*.11;ob.location.z+=cos(t*2.5+j*5)*.06*k
    for ob,verts,phase in pennants:
        v=[]
        for x,y,z in verts:v+=[x,y+x*.27*sin(8*t+phase-14*x),z+.045*sin(9*t+phase-16*x)*min(1,9*x)]
        ob.data.vertices.foreach_set('co',v);ob.data.update()
    for ob,dt in stars:
        ob.rotation_euler.z=.48*sin(t*3.2+dt)
        ob.rotation_euler.y=dt+t*.91
    for light_ob,energy in lights:
        light_ob.data.energy=energy*S(2.795,3.14,t)
