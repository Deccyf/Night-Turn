"""Turns a clean render into something that looks painted: brush-like smoothing, ink lines, a limited muted palette."""
import numpy as np, cv2
def kuwahara(img, r=3, sectors=8):
    """Generalised Kuwahara: each pixel takes the calmest neighbouring patch, which is what makes brush strokes."""
    f = img.astype(np.float32); k = 2 * r + 1; yy, xx = np.mgrid[-r:r + 1, -r:r + 1]; ang = np.arctan2(yy, xx); d = np.hypot(xx, yy); num = 0; den = 0
    for s in range(sectors):
        c = -np.pi + (s + .5) * 2 * np.pi / sectors; w = np.exp(-(np.angle(np.exp(1j * (ang - c))) ** 2) / .28) * np.exp(-(d / (r * .75)) ** 2) * (d <= r + .3); w[r, r] = 1; w = (w / w.sum()).astype(np.float32)
        m = cv2.filter2D(f, -1, w); v = cv2.filter2D(f * f, -1, w) - m * m; a = 1 / (1 + (np.clip(v.sum(-1, keepdims=True), 0, None) * 900) ** 2); num += m * a; den += a
    return num / den
def paint(rgba, r=3, ink=.75, line=1.0, grain=.02, seed=0):
    a = rgba[..., 3:4].astype(np.float32) / 255; c = rgba[..., :3].astype(np.float32) / 255
    # bleed colour under the edge so smoothing doesn't drag in black
    k = cv2.GaussianBlur(c * a, (0, 0), 4) / np.maximum(cv2.GaussianBlur(a[..., 0], (0, 0), 4)[..., None], 1e-3); src = c * a + k * (1 - a)
    p = kuwahara(src, r); p = kuwahara(p, max(2, r - 1)); det = src - cv2.GaussianBlur(src, (0, 0), 1.2); p = p + det * .5
    g = cv2.cvtColor(np.clip(p, 0, 1), cv2.COLOR_RGB2GRAY); gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3); e = np.clip((np.hypot(gx, gy) - .22) * 2.2, 0, 1)[..., None]; ed = cv2.GaussianBlur(e, (0, 0), .6); ed = ed[..., None] if ed.ndim == 2 else ed
    inkc = np.array([.10, .075, .10], np.float32); p = p * (1 - ed * ink * .6) + inkc * ed * ink * .6
    er = cv2.erode(a[..., 0], np.ones((3, 3), np.uint8), iterations=int(max(1, line))); rim = np.clip(a[..., 0] - er, 0, 1)[..., None]; p = p * (1 - rim * ink) + inkc * rim * ink
    # muted, warm lights and cool shadows
    L = p.mean(-1, keepdims=True); p = L + (p - L) * .92; p = p + (np.array([.035, .012, -.03]) * np.clip(L - .45, 0, 1) + np.array([-.018, -.006, .035]) * np.clip(.4 - L, 0, 1)); n = np.random.default_rng(seed).normal(0, grain, p.shape[:2] + (1,)); n = cv2.GaussianBlur(n.astype(np.float32), (0, 0), .8)[..., None] * 2; p = p + n
    return np.dstack([np.clip(p, 0, 1) * 255, a * 255]).astype(np.uint8)
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: im = cv2.cvtColor(cv2.imread(n, -1), cv2.COLOR_BGRA2RGBA); cv2.imwrite(n.replace('t_', 'p_'), cv2.cvtColor(paint(im), cv2.COLOR_RGBA2BGRA))
