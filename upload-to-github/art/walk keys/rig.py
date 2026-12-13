import numpy as np, cv2, sys, math
from PIL import Image
from scipy import ndimage as ndi

def premult(rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255
    return np.dstack([rgba[..., :3].astype(np.float32) * a, a])

def warp(pm, M, size):
    return cv2.warpAffine(pm, M, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))

def over(dst, src):
    return src + dst * (1 - src[..., 3:4])

def rot(cx, cy, deg):
    return np.vstack([cv2.getRotationMatrix2D((cx, cy), deg, 1.0), [0, 0, 1]])

class Rig:
    def __init__(self, path, yc=860, yhip=800, overlap=110, yfoot=1150):
        im = np.array(Image.open(path).convert('RGBA'))
        self.im = im; self.H, self.W = im.shape[:2]
        a = im[..., 3] > 128
        low = a.copy(); low[:yc, :] = False
        lab, n = ndi.label(low)
        sizes = ndi.sum(low, lab, range(1, n+1))
        comps = np.argsort(sizes)[::-1][:2] + 1
        ms = sorted([(np.where(lab == c)[1].mean(), c) for c in comps])
        back_lab, front_lab = ms[0][1], ms[1][1]
        row = np.where(a[yhip])[0]
        self.hip = np.array([ (row.min() + row.max()) / 2, yhip ], np.float32)
        xs_c = np.where(lab == back_lab)[1].max(), np.where(lab == front_lab)[1].min()
        xc = (xs_c[0] + xs_c[1]) / 2
        yy, xx = np.mgrid[0:self.H, 0:self.W]
        legzone = (yy >= yhip) & a
        back = legzone & ((lab == back_lab) | ((yy < yc) & (xx < xc)))
        front = legzone & ((lab == front_lab) | ((yy < yc) & (xx >= xc)))
        body = im.copy(); body[yy >= yhip + overlap] = 0
        self.legs = {}
        for name, m in (('back', back), ('front', front)):
            ys, xs = np.where(m & (yy >= yfoot))
            ankle = np.array([xs.mean(), yfoot], np.float32)
            ys2, xs2 = np.where(m & (yy < yfoot) & (yy > yfoot - 30))
            ankle = np.array([xs2.mean(), yfoot], np.float32)
            hipx = self.hip
            knee = (hipx + ankle) / 2
            yk = int(knee[1])
            parts = {}
            F = 30
            rr = im[..., 0].astype(int); gg = im[..., 1].astype(int)
            bb = im[..., 2].astype(int)
            red = m & (yy >= yfoot - 70) & (rr > gg + 6)
            ytop = np.where(red)[0].min() - 3
            dark = (rr + gg + bb) < 160
            shoe0 = m & (yy >= ytop - 8) & ((rr > gg + 10) | (dark & (yy > ytop + 28)))
            shoe0 = ndi.binary_closing(shoe0, iterations=4)
            lb, nb = ndi.label(shoe0)
            big = np.argmax(ndi.sum(shoe0, lb, range(1, nb + 1))) + 1
            shoe = ndi.binary_dilation(lb == big, iterations=2) & m
            ys3, xs3 = np.where(shoe)
            rows = ys3 < ys3.min() + 30
            ankle = np.array([xs3[rows].mean(), ys3.min() + 6], np.float32)
            knee = (self.hip + ankle) / 2; yk = int(knee[1])
            for pn, pm in (('thigh', m & (yy < yk)), ('shin', m & (yy >= yk - F) & ~shoe), ('foot', shoe)):
                r = im.copy(); r[~pm] = 0
                p = premult(r)
                if pn == 'thigh':
                    w = np.clip((yk - yy) / 5.0 + 1, 0, 1).astype(np.float32)[..., None]; p = p * w
                parts[pn] = p
            self.legs[name] = dict(parts=parts, ankle=ankle, knee=knee.astype(np.float32),
                                   phi=math.degrees(math.atan2(ankle[0] - hipx[0], ankle[1] - hipx[1])))
        pb = premult(body)
        wb = np.clip((yhip + overlap - yy) / 60.0, 0, 1).astype(np.float32)[..., None]
        self.body = pb * wb
        self.floor = int(np.where(a)[0].max())

    def render(self, angles, dy=0):
        """angles: dict leg -> (phi_deg, knee_flex_deg). returns RGBA uint8."""
        size = (self.W, self.H)
        out = np.zeros((self.H, self.W, 4), np.float32)
        order = ['back', 'front']
        if angles['back'][0] > angles['front'][0]: order = ['front', 'back']
        lowest = 0
        layers = []
        for name in order:
            L = self.legs[name]; phi, flex = angles[name]
            d = phi - L['phi']                      # + = foot forward (cv2 ccw)
            Mt = rot(self.hip[0], self.hip[1], d)
            kn = (Mt @ np.array([*L['knee'], 1]))[:2]
            Ms = rot(kn[0], kn[1], -flex) @ Mt
            an = (Ms @ np.array([*L['ankle'], 1]))[:2]
            # keep foot orientation flat: counter rotate by total shin rotation
            total = d - flex
            Mf = rot(an[0], an[1], -total) @ Ms
            for pn, M in (('foot', Mf), ('shin', Ms), ('thigh', Mt)):
                layers.append(warp(L['parts'][pn], M[:2], size))
        for l in layers: out = over(out, l)
        out = over(out, self.body)
        a = out[..., 3]
        ys = np.where(a > 0.5)[0]
        shift = (self.floor - ys.max()) + dy
        Mshift = np.float32([[1, 0, 0], [0, 1, shift]])
        out = cv2.warpAffine(out, Mshift, size, flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        al = np.clip(out[..., 3:], 1e-4, 1)
        rgb = np.clip(out[..., :3] / al, 0, 255)
        return Image.fromarray(np.dstack([rgb, np.clip(al * 255, 0, 255)]).astype(np.uint8), 'RGBA')

def gait(t, amp=25.0, flex_max=24.0):
    """t in [0,1) full cycle. leg 'front' starts forward (contact)."""
    def leg(ph):
        phi = amp * math.cos(2 * math.pi * ph)
        # swing when cos is rising (ph in .5..1)
        s = (ph % 1.0)
        flex = flex_max * math.sin(math.pi * (s - .5) / .5) ** 2 if s > .5 else 0.0
        return phi, flex
    return {'front': leg(t), 'back': leg(t + .5)}

if __name__ == '__main__':
    r = Rig(sys.argv[1]); print({k: round(v['phi'], 1) for k, v in r.legs.items()}, r.hip)
    N = 8
    ims = [r.render(gait(i / N)) for i in range(N)]
    W, H = 410, 620
    sheet = Image.new('RGB', (W * 4, H * 2), (110, 125, 95))
    for i, f in enumerate(ims):
        s = f.resize((W, H)); sheet.paste(s, ((i % 4) * W, (i // 4) * H), s)
    sheet.save('/tmp/rig/rig sheet.png')
