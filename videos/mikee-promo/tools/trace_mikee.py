"""Traces the site's Mikee wordmark (wordmark-black.png, 518x149 with alpha) into one SVG path (polygons,
supersampled so the curves come out smooth). Writes assets/img/logo_path.js (window.LOGO_D) and prints each
outer contour's x range so the page can group shapes per letter. Run from the project root."""
import cv2, numpy as np
from PIL import Image
S = 10
im = Image.open("assets/img/wordmark-black.png").convert("RGBA"); W, H = im.size
a = np.array(im.resize((W * S, H * S), Image.LANCZOS))[:, :, 3]
m = cv2.GaussianBlur(a, (0, 0), S * 0.5); _, m = cv2.threshold(m, 127, 255, cv2.THRESH_BINARY)
cnts, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); hier = hier[0]
ys, xs = np.nonzero(m); x0, y0 = xs.min(), ys.min()
def path(c):
    c = cv2.approxPolyDP(c, S * 0.08, True)[:, 0, :]
    return "M" + "L".join("%.1f %.1f" % ((p[0] - x0) / S, (p[1] - y0) / S) for p in c) + "Z"
d = "".join(path(c) for c in cnts)
open("assets/img/logo_path.js", "w").write("window.LOGO_D = '%s';\nwindow.LOGO_W = %.1f; window.LOGO_H = %.1f;\n" % (d, (xs.max() - x0) / S, (ys.max() - y0) / S))
for i, c in enumerate(cnts):
    if hier[i][3] < 0: x, y, w, h = cv2.boundingRect(c); print("outer", (x - x0) / S, (x + w - x0) / S, (y - y0) / S, (y + h - y0) / S)
print("size", (xs.max() - x0) / S, (ys.max() - y0) / S, "chars", len(d))
