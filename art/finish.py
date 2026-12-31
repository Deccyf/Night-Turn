"""Paints the raw renders and packs them for the game."""
import cv2, numpy as np, glob, sys, os
from paint import paint
rd = lambda n: cv2.cvtColor(cv2.imread(n, -1), cv2.COLOR_BGRA2RGBA)
def portraits(ids):
    os.makedirs('../game/art/faces', exist_ok=True)
    for c in ids:
        for f in sorted(glob.glob(f'out/f_{c}_*.png')):
            m = f.split('_')[-1][:-4]; raw = rd(f); h, w = raw.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; a = paint(raw, r=5, ink=.30, line=1, grain=.0); al = a[..., 3:] / 255.
            # brushwork on cloth and hair, more care over the face
            fx, fy = w * .46, h * .40; face = np.exp(-(((xx - fx) / (w * .20)) ** 2 + ((yy - fy) / (h * .24)) ** 2) ** 2)[..., None]; k = .22 + .36 * face; o = a[..., :3] * (1 - k) + raw[..., :3] * k
            # a scrubbed-in background, lighter behind the dark side of the head
            g = np.random.default_rng(5); n = sum(cv2.resize(cv2.GaussianBlur(g.normal(0, 1, (h // q, w // q)).astype(np.float32), (0, 0), 2.2, sigmaY=5), (w, h), interpolation=cv2.INTER_CUBIC) * v for q, v in ((9, 1), (4, .5), (2, .22))); n /= np.abs(n).max(); lit = np.exp(-(((xx - w * .78) / (w * .42)) ** 2 + ((yy - h * .36) / (h * .5)) ** 2))[..., None]; bg = np.array([34, 37, 40]) + lit * np.array([44, 50, 46]) + n[..., None] * 17
            o = o * al + bg * (1 - al); lum = o.mean(-1, keepdims=True); o = lum + (o - lum) * .78; o = o / 255.; o = np.clip(o * 1.06, 0, 1); o = o ** 1.12; o = o + np.array([-.012, .004, .010]) * (1 - o) + np.array([.02, .006, -.025]) * o
            vig = 1 - .60 * np.clip(np.hypot((xx - w * .47) / w, (yy - h * .42) / h) * 1.5 - .25, 0, 1)[..., None]; cv_ = cv2.GaussianBlur(np.random.default_rng(8).normal(0, 1, (h, w)).astype(np.float32), (0, 0), .7)[..., None] * .028; o = (o * vig + cv_ * (.4 + o)) * 255
            o = np.clip(o, 0, 255).astype(np.uint8)
            cv2.imwrite(f'../game/art/faces/{c}_{m}.webp', cv2.cvtColor(cv2.resize(o, (384, 384), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 88])
POSES = ['stand', 'sit', 'talk', 'scared', 'walk0', 'walk1', 'walk2', 'walk3']
def sprites(c, w=240, h=320):
    os.makedirs('../game/art/people', exist_ok=True); A = np.zeros((h * 8, w * 8, 4), np.uint8)
    for r, p in enumerate(POSES):
        for k in range(8):
            f = f'out/s_{c}_{p}_{k}.png'
            if not os.path.exists(f): continue
            A[r * h:(r + 1) * h, k * w:(k + 1) * w] = cv2.resize(paint(rd(f), r=3, ink=.7, seed=k), (w, h), interpolation=cv2.INTER_AREA)
    # colour runs under the edge, so no dark fringe when the game scales it
    a = A[..., 3].astype(np.float32); rgb = A[..., :3].astype(np.float32); b = cv2.GaussianBlur(rgb * (a / 255)[..., None], (0, 0), 3) / np.maximum(cv2.GaussianBlur(a / 255, (0, 0), 3)[..., None], .004); A[..., :3] = np.where(a[..., None] > 0, rgb, np.clip(b, 0, 255)).astype(np.uint8)
    cv2.imwrite(f'../game/art/people/{c}.webp', cv2.cvtColor(A, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 90])
if __name__ == '__main__': (portraits if sys.argv[1] == 'faces' else lambda i: [sprites(c) for c in i])(sys.argv[2:])
