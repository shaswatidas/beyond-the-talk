import numpy as np, cv2, math, sys
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0,'/home/claude/scripts')

def premult(rgba):
    a = rgba[..., 3:4].astype(np.float32)/255
    return np.dstack([rgba[..., :3].astype(np.float32)*a, a])
def over(d, s): return s + d*(1-s[..., 3:4])

class Rig:
    def __init__(self, path, yc=860, yhip=800, overlap=70, yfoot=1150):
        im = np.pad(np.array(Image.open(path).convert('RGBA')),((0,0),(0,140),(0,0)))
        self.im=im; self.H,self.W=im.shape[:2]
        a = im[...,3]>128
        low=a.copy(); low[:yc,:]=False
        lab,n=ndi.label(low); sizes=ndi.sum(low,lab,range(1,n+1))
        comps=np.argsort(sizes)[::-1][:2]+1
        ms=sorted([(np.where(lab==c)[1].mean(),c) for c in comps])
        bl,fl=ms[0][1],ms[1][1]
        xc=(np.where(lab==bl)[1].max()+np.where(lab==fl)[1].min())/2
        yy,xx=np.mgrid[0:self.H,0:self.W]
        row=np.where(a[yhip])[0]; self.hipx=(row.min()+row.max())/2; self.yhip=yhip
        rr=im[...,0].astype(int);gg=im[...,1].astype(int);bb=im[...,2].astype(int)
        legzone=(yy>=yhip)&a
        self.legs={}
        for name,lb_,side in (('back',bl,xx<xc),('front',fl,xx>=xc)):
            m=legzone&((lab==lb_)|((yy<yc)&side))
            red=m&(yy>=yfoot-70)&(rr>gg+6); ytop=np.where(red)[0].min()-3
            dark=(rr+gg+bb)<160
            sh=m&(yy>=ytop-8)&((rr>gg+10)|(dark&(yy>ytop+28)))
            sh=ndi.binary_closing(sh,iterations=4)
            l2,n2=ndi.label(sh); big=np.argmax(ndi.sum(sh,l2,range(1,n2+1)))+1
            shoe=ndi.binary_dilation(l2==big,iterations=2)&m
            ys,xs=np.where(shoe); yank=int(ys.min()+6)
            r=im.copy(); r[~m]=0
            # soft inner seam at xc for the shared zone
            w=np.ones((self.H,self.W),np.float32)
            zone=(yy<yc)
            d=np.abs(xx-xc)
            ramp=np.clip(d/10.0+0.5,0,1)
            w=np.where(zone,ramp,1.0).astype(np.float32)
            p=premult(r)*w[...,None]
            self.legs[name]=dict(p=p,yank=yank,ykn=(yhip+yank)//2)
        body=im.copy(); body[yy>=yhip+overlap]=0
        wb=np.clip((yhip+overlap-yy)/40.0,0,1).astype(np.float32)[...,None]
        self.body=premult(body)*wb
        self.floor=int(np.where(a)[0].max())
    def leg_layer(self,L,th1,th2):
        H,W=self.H,self.W
        s=np.arange(H,dtype=np.float32)
        ds=np.ones(H,np.float32)
        ang=np.where(s<self.yhip,0.0,np.where(s<L['ykn'],th1,np.where(s<L['yank'],th2,0.0)))
        ang=np.deg2rad(ang)
        X=np.cumsum(np.sin(ang)); Y=np.cumsum(np.cos(ang))
        Y=Y-Y[0]+0
        Y=np.cumsum(np.cos(ang))
        # dest y for source row s
        # inverse: for dest y find s
        yd=np.arange(H,dtype=np.float32)
        s_of=np.interp(yd,Y,s); sh_of=np.interp(yd,Y,X-s*0)
        # offset: X(s)-0 contributes dx = X - (s-s0 along straight)=X (shear from vertical)
        dx=np.interp(s_of,s,X)
        mapy=np.repeat(s_of[:,None],W,1).astype(np.float32)
        mapx=(np.arange(W,dtype=np.float32)[None,:]-dx[:,None]).astype(np.float32)
        return cv2.remap(L['p'],mapx,mapy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    def render(self,ang):
        out=np.zeros((self.H,self.W,4),np.float32)
        order=['back','front']
        if ang['back'][0]>ang['front'][0]: order=['front','back']
        for n in order:
            phi,flex=ang[n]
            out=over(out,self.leg_layer(self.legs[n],phi,phi-flex))
        out=over(out,self.body)
        ys=np.where(out[...,3]>0.5)[0]
        sh=self.floor-ys.max()
        out=cv2.warpAffine(out,np.float32([[1,0,0],[0,1,sh]]),(self.W,self.H),flags=cv2.INTER_LINEAR)
        al=np.clip(out[...,3:],1e-4,1); rgb=np.clip(out[...,:3]/al,0,255)
        return Image.fromarray(np.dstack([rgb,np.clip(al*255,0,255)]).astype(np.uint8),'RGBA')

def gait(t,amp=17.0,flex_max=26.0):
    def leg(ph):
        phi=amp*math.cos(2*math.pi*ph); s=ph%1.0
        flex=flex_max*math.sin(math.pi*(s-.5)/.5)**2 if s>.5 else 0.0
        return phi,flex
    return {'front':leg(t),'back':leg(t+.5)}
