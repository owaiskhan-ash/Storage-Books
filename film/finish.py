"""Compositing for The Keeper of Stars. All cues are in seconds.

Render the Blender image sequence once. This pass can then recompose its foreground
and motion-tracked effects over either camera plate, without stretching the book.
"""
from pathlib import Path
import math, random, os, sys, json, time
from math import sin,cos,pi
import cv2 as cv
import numpy as np
from PIL import Image

cv.setNumThreads(1)
ROOT=Path(__file__).resolve().parent
WORK=Path(os.environ.get('WORK','frames')).resolve()
DEST=ROOT.parent/'public/splash'
FPS=30

def clamp(x): return min(1,max(0,x))
def S(a,b,t):
    x=clamp((t-a)/(b-a));return x*x*(3-2*x)

def mix(a,b,t):return a+(b-a)*t

def blur(img,radius):
    if radius<.15: return img
    if radius<=3.8:return cv.GaussianBlur(img,(0,0),radius)
    h,w=img.shape[:2];shrunk=round(radius/2.6)
    img=cv.resize(img,(max(2,w//shrunk),max(2,h//shrunk)),interpolation=cv.INTER_AREA)
    return cv.resize(cv.GaussianBlur(img,(0,0),radius/shrunk),(w,h),interpolation=cv.INTER_LINEAR)

def byte(img): return np.clip(img,0,255).astype(np.uint8)
def grade(img,saturation,brightness,contrast):
    img=cv.addWeighted(img,contrast,img,0,brightness+128*(1-contrast))
    gray=cv.cvtColor(cv.cvtColor(img,cv.COLOR_BGR2GRAY),cv.COLOR_GRAY2BGR)
    return cv.addWeighted(img,saturation,gray,1-saturation,0)

# Soft additive light sprites with subpixel centres. Preserving a bright core
# and slowly falling-off halation keeps dust visible over the dark gallery.
class Brush:
    def __init__(self):self.cache={}
    def draw(self,canvas,x,y,r,color,opacity=1,shape='halo',ry=None):
        if opacity<=.015 or r<.32:return
        yi=int(round(y));xi=int(round(x));h,w=canvas.shape[:2]
        R=max(2,int(r+.5));V=max(2,int((ry or r)+.5));x0=xi-R;x1=xi+R+1;y0=yi-V;y1=yi+V+1
        if x0>=w or x1<1 or y0>=h or y1<1:return
        key=R,V,shape
        if key not in self.cache:
            if len(self.cache)>290: self.cache.clear()
            xx=np.linspace(-1.,1.,2*R+1,dtype=np.float32);yy=np.linspace(-1.,1.,2*V+1,dtype=np.float32)[:,None]
            rad2=xx*xx+yy*yy
            if shape=='halo':alpha=np.maximum(0,np.exp(-5*rad2)-.007)
            elif shape=='dot':alpha=np.clip((.8-rad2)*2.75,0,1.)
            elif shape=='bokeh':alpha=np.exp(-2.94*rad2*rad2)+np.exp(-100*(rad2-.602)**2)*.13
            elif shape=='core':alpha=.47*np.exp(-5.6*rad2)+.53*np.exp(-28*rad2)
            elif shape=='star':
                d=np.sqrt(abs(xx))+np.sqrt(abs(yy))
                alpha=np.clip((.992-d)*3.1,0,1)**1.4+.19*np.exp(-10*rad2)
            self.cache[key]=np.clip(alpha,0,1)
        alpha=self.cache[key];xa=max(x0,0);xb=min(w,x1);ya=max(y0,0);yb=min(h,y1)
        ch=alpha[ya-y0:yb-y0,xa-x0:xb-x0]
        target=canvas[ya:yb,xa:xb]
        cv.add(target,byte(ch[:,:,None]*(np.float32(color)*opacity)),dst=target)

    def glint(self,layer,x,y,r,e,over=True):
        self.draw(layer,x,y,3.4*r,(15,89,249),e*.42)
        self.draw(layer,x,y,r,(91,208,255),e,'star',r*1.25)
        self.draw(layer,x,y,.34*r,(196,249,255),e,'core')
        if over:
            self.draw(layer,x,y,3.7*r,(76,122,250),e*.5,'halo',r*.055)

br=Brush()
# All colours supplied in OpenCV's BGR order.

class Plate:
    def __init__(self,w,h,tall=False):
        self.w=w;self.h=h;self.tall=tall;self.scale=(w/1110 if tall else h/1090)
        self.s=self.scale
        image=cv.imread(str(ROOT/('portrait.jpg' if tall else 'library.jpg')))
        # Shape the edges of the setting, not the foreground animation.
        image=cv.resize(image,(w,h),interpolation=cv.INTER_AREA)
        image=grade(image,1.24,-3,1.06)
        self.X=np.linspace(0,1,w,dtype=np.float32);self.Y=np.linspace(0,1,h,dtype=np.float32)[:,None]
        x,y=self.X,self.Y
        # Source radiance before defocus; the lights get a much larger circle
        # of confusion than the near edge of the desk.
        defocused=blur(image,self.s*(6 if tall else 5.3))
        clarity=np.clip((y-.715)*7,0,1)*.57+.115
        base=cv.convertScaleAbs(image*clarity[:,:,None]+(1-clarity)[:,:,None]*defocused)
        bright=cv.subtract(image,(107,110,142,0));bright=blur(bright,self.s*8)
        base=cv.addWeighted(base,1,bright,.72,0)
        base=cv.addWeighted(base,1,blur(bright,36*self.s),.63,0)
        tint=np.array([9,1,1],dtype=np.float32)
        exposure=(1.-.23*((x-.5)*1.81)**2-.21*((y-.5)*2)**2)
        exposure*=1-.43*np.exp(-19*(y-.089)**2)
        exposure*=1-.53*np.clip((y-.815)*6,0,1)
        # Soft, cool evening air between the table and the vaulted window.
        back=(np.exp(-6*(x-.5)**2-15*(y-.458)**2))[:,:,None]
        self.room=byte((base*exposure[:,:,None]+tint[None,None,:])+back*np.array([21,8,0],dtype=np.float32))
        self.dark=np.zeros_like(base)
        r=random.Random(24443)
        self.dust=[(r.random(),r.random(),r.random()**1.3,r.random()*2*pi,r.random()) for n in range(315 if not tall else 238)]
        self.streaks=[(r.random(),r.random(),r.uniform(-1,1),r.random()) for n in range(150)]

    def furniture(self,t,room):
        # Subtle lantern flicker not tied to composited highlights on the book.
        coords=[(.152,.475,142),(.85,.475,146),(.938,.794,151)] if self.tall else [(.114,.349,161),(.897,.351,159),(.856,.714,166)]
        for i,(x,y,r) in enumerate(coords):
            dx,dy=self.room_location(x,y)
            b=.56+.04*sin(t*7+i*12)+.02*sin(t*13+i*3.93)
            br.draw(room,dx,dy,self.s*r,(5,60,167),b)
            br.draw(room,dx,dy,self.s*r*.32,(46,109,197),b*.85)

    def room_location(self,x,y):
        return self.dx+self.zoom*x*self.w,self.dy+self.zoom*y*self.h

    def framing(self,t):
        # The phone version has its own art and a wider shot as the cover opens.
        if self.tall:
            size=self.w*(1.295-.199*S(.55,2.14,t)+.127*S(2.61,3.53,t)+.048*S(3.25,4.66,t))
            y=self.h*(.526-.023*sin(t*1.745)+.014*S(3.21,4.63,t))
        else:
            size=self.h*(1.108+.037*S(0,.7,t)-.069*S(.96,2.19,t)+.122*S(2.32,3.50,t)+.049*S(3.37,4.78,t))
            y=self.h*(.552-.012*sin(2.61*t)-.022*S(2.4,4.66,t))
        return int(round(size)),int(round(size*2/3)),int(round(y-size/3))

    def place(self,path,k):
        w,h=self.w,self.h;t=k/FPS;s=self.s
        ob=cv.imread(str(path/('%04d.png'%k)),cv.IMREAD_UNCHANGED)
        assert ob is not None,k
        track=json.loads((path/('%04d.json'%k)).read_text())
        fw,fh,fy=self.framing(t);fx=round((w-fw)*.5)
        def place(u,v):return fx+fw*u,fy+fh*v
        # Opposite travel at the far plane gives a gentle parallax as we orbit.
        self.zoom=1.055-.045*S(.1,2.63,t)+.028*S(2.94,5.,t)
        self.dx=w*((1-self.zoom)*.5+(.006 if self.tall else .011)*cos(1.15*t))
        self.dy=h*((1-self.zoom)*.5+.003*sin(1.82*t))
        M=np.float32([[self.zoom,0,self.dx],[0,self.zoom,self.dy]])
        room=cv.warpAffine(self.room,M,(w,h),borderMode=cv.BORDER_REPLICATE)
        self.furniture(t,room)
        reveal=S(2.44,2.96,t)
        energy=.65*S(.84,1.46,t)+1.21*S(2.133,2.636,t)-.82*S(2.68,3.42,t)
        # Blue moonlight around the silhouette and an amber pool on the desk.
        moonrise=np.exp(-((self.X-.5)*4.5)**2-((self.Y-.458)*3.8)**2)
        lamp=np.exp(-((self.X-.50)*(3.6 if self.tall else 5.2))**2-((self.Y-.829)*15.6)**2)
        shadow_width=.247 if self.tall else .167
        dark=np.exp(-((self.X-.50)/(shadow_width*(1+S(1.07,2.4,t)*.46)))**2-((self.Y-.859+.037*sin(1.6*t)**2)*30)**2)
        ray=(.8+.2*sin(2*t))+.7*energy
        rgb=byte(room*(1-.86*dark[:,:,None])+moonrise[:,:,None]*np.float32([25,13,2])*ray+lamp[:,:,None]*np.float32([3,25,58])*ray)
        far=self.dark.copy();near=self.dark.copy()
        # Small wisps in front of the camera are deliberately out of focus.
        for i,(u,v,z,phase,tone) in enumerate(self.dust):
            depth=.33+z; y=h*((v+1.-.046*depth*t)%1); x=w*(u+.019*depth*sin(t*.95+phase)+self.dx/w*z*.36)
            intensity=(.22+.78*(.5+.5*sin(phase+t*(1.66+z*.79))))*(.45+z*.69)
            intensity*=S(0,.086,y/h)*S(1,.89,y/h)
            color=(76,179,255) if tone>.098 else (255,185,65)
            layer=near if i%6==0 and abs(x/w-.5)>.24 else far
            if i%17==0:
                br.draw(layer,x,y,(8+z*21)*s,color,intensity*.27,'bokeh')
                br.draw(layer,x,y,(16+z*36)*s,color,intensity*.19,'halo')
            elif i%31==0:br.glint(layer,x,y,(5+z*14)*s,intensity,False)
            else:
                br.draw(layer,x,y,(4.6+z*13)*s,(19,84,252),intensity*.52)
                br.draw(layer,x,y,(2.25+z*3.8)*s,color,intensity*1.24,'core')
        # Multiple filaments tracing two different perspective orbits. Split at
        # the far side so the tail disappears behind the real silhouette.
        def comet(t0,t1,route,trail=.48,intensity=1.):
            if t<t0 or t>t1+trail:return
            fade=S(t0,t0+.14,t)*S(t1+.055,t1-.08,t)*intensity
            for j in range(151):
                q=t-trail*j/150
                if q<t0 or q>t1:continue
                u=(q-t0)/(t1-t0);a,b,depth=route(u);x,y=place(a,b)
                layer=near if depth>=0 else far
                if j==0:br.glint(layer,x,y,26*s,fade*1.33)
                decay=(1-j/151)**1.5*intensity*S(t1,t1-.082,q);radius=s*(4.92-2.88*j/151)
                br.draw(layer,x,y,radius*4.1,(9,90,248),.17*decay)
                br.draw(layer,x,y,radius,(94,195,255),decay*.94)
                for l in [-1,1]:
                    br.draw(layer,x+s*l*.069*j*cos(u*12),y+s*l*.108*j*sin(u*12+l*.25),radius*.55,(59,157,255),.61*decay)
                r,v,tilt,dy=self.streaks[j%150];fuzz=(3+v*min(j,77)*.67)*s
                xx=x+tilt*fuzz;yy=y+fuzz*(dy*2-1)
                if j%16==5:br.glint(layer,xx,yy,(3.1+9.1*r)*s,decay*.93,False)
                else:br.draw(layer,xx,yy,s*(1.6+3.2*r),(122,191,255),decay,'dot')
        def surround(u):
            a=2*pi*(1.272*u-.34);r=.413-.107*u
            x=.5-r*cos(a);y=.748-.456*u+.196*sin(a)+.084*cos(a)
            e=S(.735,1,u)
            return mix(x,track['gem'][0],e),mix(y,track['gem'][1],e),sin(a)+e*2
        comet(-.39,.947,surround,.55,.97)
        x,y=place(*track['gem'])
        if t<1.15:br.glint(near,x,y,53*s,1.1*S(.727,.969,t)*S(1.145,.959,t))
        def opening(u):
            a=2*pi*(u*1.05+.31)
            return .49+(.368+.065*sin(u*pi))*sin(a),.69-.29*u+.095*cos(a)+.06*sin(a),cos(a)
        comet(1.066,2.542,opening,.52,.75)
        def spiral(u):
            a=2*pi*(.11+1.28*u);r=.438*sin(u*pi*.925)**.71
            return .497+r*sin(a),.645-.447*u+.111*cos(a)*sin(u*pi),cos(a)
        comet(2.43,3.977,spiral,.616,.875)
        # The luminous ink released between the pages.
        if t>1.26:
            f=S(1.24,1.89,t)*S(3.69,2.69,t);x,y=place(*track['origin'])
            br.draw(near,x,y,s*(167+74*energy),(15,92,224),.38*f,'halo',s*134)
            br.draw(near,x,y,s*82,(65,191,255),.69*f,'halo',148*s)
            br.glint(near,x,y,82*s,1.22*S(2.139,2.533,t)*S(2.989,2.48,t))
            for i,(u,v,a,b) in enumerate(self.streaks):
                age=t-1.38-v*1.57
                if age<=0 or age>1.4:continue
                q=clamp(age/1.4);e=S(0,.11,q)*S(1,.35,q)
                px=x+fw*a*(q**.684)*.404;py=y-fh*(q**.88)*(.135+u*.65)+s*9*cos(8*q+v*31)
                layer=far if i%3 else near
                if i%19==6:br.glint(layer,px,py,13*s,e,False)
                else:
                    br.draw(layer,px,py,(7+6*b)*s,(30,110,248),.5*e)
                    br.draw(layer,px,py,(1.5+3.5*b)*s,(133,222,255),1.3*e,'dot')
            if t>2.8:
                x,y=place(*track['gate']);e=S(2.9,3.355,t)
                br.draw(near,x,y,s*98,(17,71,224),e*.54)
                br.draw(near,x,y,s*53,(47,134,224),e*.57)
        # Composite the filmic Cycles pass after lighting the library, before
        # near-side particles. This keeps halos and translucent glints additive.
        rgb=cv.add(rgb,far)
        obj=cv.resize(ob,(fw,fh),interpolation=cv.INTER_LANCZOS4)
        x0=max(fx,0);y0=max(fy,0);x1=min(fx+fw,w);y1=min(fy+fh,h)
        obj=obj[y0-fy:y1-fy,x0-fx:x1-fx]
        rgb0=grade(obj[:,:,:3],1.164,-2.4,1.075)
        alpha=obj[:,:,3:4].astype(np.float32)/255.
        # Warm bloom from the metal catches, tinted rim light and illuminated windows.
        hotspot=cv.subtract(rgb0,(174,177,193,0))
        bloom=blur(hotspot,7*s)
        glow=blur(hotspot,28*s)
        outline=blur(alpha[:,:,0],14*s)[:,:,None]
        rim=np.float32([33,36,32])+.4*energy*np.float32([32,93,178])
        under=rgb[y0:y1,x0:x1]
        under[:]=byte(under*(1-alpha)+rgb0*alpha+(1-alpha)*outline*rim+bloom*.35+glow*.28)
        rgb=cv.add(rgb,near)
        return rgb


def render_sequence(keys,mode,size,test):
    w,h=size
    plate=Plate(w,h,mode=='portrait');dest=WORK/mode
    dest.mkdir(parents=True,exist_ok=True)
    start=time.time()
    for k in keys:
        source=WORK/'beauty'
        if test and not (source/('%04d.json'%k)).exists():source=WORK/'proof'
        rgb=plate.place(source,k)
        cv.imwrite(str(dest/('%04d.jpg'%k)),rgb,[cv.IMWRITE_JPEG_QUALITY,97])
        if k%5==0:print('Composite',mode,k,round(time.time()-start,2),flush=True)

if __name__=='__main__':
    test=bool(os.environ.get('PROOF'))
    frames=list(map(int,sys.argv[1:])) if len(sys.argv)>1 else list(range(FPS*5))
    for mode,w,h in [('wide',2304,1296), ('portrait',1080,1920)]:
        if os.environ.get('FORMAT',mode)!=mode: continue
        render_sequence(frames,mode,(w,h),test)
