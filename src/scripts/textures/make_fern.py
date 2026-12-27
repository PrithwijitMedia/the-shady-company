"""Sunlit-wall shadows for the bottom of the page: one crisp fern close to the wall, softer lacy fronds
further away, and a band of shade along the bottom. Output is a dark transparent PNG laid over the wall."""
import math
import cairocffi as cairo
import cv2
import numpy as np

W, H = 2400, 1400
rng = np.random.default_rng(5)


def new_layer():
    s = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
    c = cairo.Context(s)
    c.set_source_rgba(0, 0, 0, 1)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    return s, c


def to_array(s):
    s.flush()
    return np.frombuffer(s.get_data(), np.uint8).reshape(H, s.get_stride())[:, :W].astype(np.float32) / 255


def blade(c, x, y, ang, length, width):
    """Long narrow pointed leaflet."""
    ca, sa = math.cos(ang), math.sin(ang)
    nx, ny = -sa, ca
    tip = (x + ca * length, y + sa * length)
    c.move_to(x - nx * width * 0.25, y - ny * width * 0.25)
    c.curve_to(x + ca * length * 0.25 + nx * width, y + sa * length * 0.25 + ny * width,
               x + ca * length * 0.7 + nx * width * 0.7, y + sa * length * 0.7 + ny * width * 0.7, *tip)
    c.curve_to(x + ca * length * 0.7 - nx * width * 0.55, y + sa * length * 0.7 - ny * width * 0.55,
               x + ca * length * 0.25 - nx * width * 0.8, y + sa * length * 0.25 - ny * width * 0.8,
               x + nx * width * 0.25, y + ny * width * 0.25)
    c.close_path()
    c.fill()


def curve_pts(p0, p1, p2, n):
    out = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
        out.append((t, x, y))
    return out


def simple_fern(c, p0, p1, p2, pinna_len, pinna_w, pairs, stem=6):
    """Once-divided frond: a stem with long narrow leaflets in alternate pairs (like a sword fern)."""
    pts = curve_pts(p0, p1, p2, 200)
    c.set_line_width(stem)
    c.move_to(pts[0][1], pts[0][2])
    for _, x, y in pts[1:]:
        c.line_to(x, y)
    c.stroke()
    for k in range(pairs):
        t = 0.18 + 0.78 * k / pairs
        i = int(t * 200)
        _, x, y = pts[i]
        _, x2, y2 = pts[min(i + 1, 200)]
        a = math.atan2(y2 - y, x2 - x)
        size = pinna_len * (1 - t) ** 0.55 * (0.92 + 0.16 * rng.random())
        side = 1 if k % 2 == 0 else -1
        blade(c, x, y, a + side * 0.82, size, pinna_w * (0.55 + 0.45 * (1 - t)))
    _, x, y = pts[-1]
    _, xa, ya = pts[-6]
    blade(c, xa, ya, math.atan2(y - ya, x - xa), pinna_len * 0.45, pinna_w * 0.5)


def lacy_fern(c, p0, p1, p2, pinna_len, pairs):
    """Twice-divided frond: each side branch carries small leaflets (like a lady fern)."""
    pts = curve_pts(p0, p1, p2, 200)
    c.set_line_width(4)
    c.move_to(pts[0][1], pts[0][2])
    for _, x, y in pts[1:]:
        c.line_to(x, y)
    c.stroke()
    for k in range(pairs):
        t = 0.1 + 0.88 * k / pairs
        i = int(t * 200)
        _, x, y = pts[i]
        _, x2, y2 = pts[min(i + 1, 200)]
        a = math.atan2(y2 - y, x2 - x)
        length = pinna_len * math.sin(math.pi * min(1.0, 0.15 + t * 0.9)) ** 0.8
        side = 1 if k % 2 == 0 else -1
        ang = a + side * 1.0
        steps = max(5, int(length / 14))
        px, py = x, y
        c.set_line_width(2)
        for j in range(steps):
            u = j / steps
            nx_, ny_ = px + math.cos(ang) * length / steps, py + math.sin(ang) * length / steps
            leaf = (1 - u) * length * 0.16 + 4
            blade(c, px, py, ang + 0.9, leaf, leaf * 0.38)
            blade(c, px, py, ang - 0.9, leaf, leaf * 0.38)
            c.move_to(px, py)
            c.line_to(nx_, ny_)
            c.stroke()
            px, py = nx_, ny_
            ang += side * 0.02


def soften(a, sigma):
    if sigma <= 0:
        return a
    if sigma > 6:  # wide blurs at quarter size
        small = cv2.resize(a, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        return cv2.resize(cv2.GaussianBlur(small, (0, 0), sigma / 4), (W, H), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(a, (0, 0), sigma)


def penumbra(a, base_xy, near, far, reach):
    """Shadow gets softer the further it is from where the plant meets the wall."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.clip(np.hypot(xx - base_xy[0], yy - base_xy[1]) / reach, 0, 1)
    sharp, soft = soften(a, near), soften(a, far)
    return sharp * (1 - d) + soft * d


# Far, soft lacy fronds (further from the wall).
s, c = new_layer()
lacy_fern(c, (-80, H + 60), (520, 640), (1500, 470), 250, 34)
lacy_fern(c, (2500, H + 80), (2080, 700), (1700, 300), 220, 30)
far = penumbra(to_array(s), (0, H), 3, 9, 2200) * 0.34

# Close, crisp sword-fern frond (like a plant right by the wall).
s, c = new_layer()
simple_fern(c, (100, H + 60), (300, 880), (820, 380), 420, 38, 40, stem=8)
near = penumbra(to_array(s), (120, H), 1.5, 7, 1100) * 0.62

# Band of shade along the bottom, its edge tilted like a window sill's shadow.
s, c = new_layer()
c.move_to(0, H - 250)
c.line_to(W, H - 150)
c.line_to(W, H)
c.line_to(0, H)
c.close_path()
c.fill()
band = soften(to_array(s), 14) * 0.38

# Combine as overlapping shadows (they don't add up past fully dark).
total = 1 - (1 - far) * (1 - near) * (1 - band)
alpha = (total * 255).clip(0, 255).astype(np.uint8)

out = np.zeros((H, W, 4), np.uint8)
out[..., 0], out[..., 1], out[..., 2] = 0x22, 0x28, 0x20  # BGR: shade with a green cast
out[..., 3] = alpha
cv2.imwrite("/home/claude/tex/fern2-shadow.png", out)
cv2.imwrite("/home/claude/tex/fern2-shadow.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 82])

# Preview: wall + sunlight falloff + shadows.
tile = cv2.imread("/home/claude/tex/wall2-tile.png").astype(np.float32)
wall = np.tile(tile, (2, 3, 1))[:H, :W]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
light = 1.08 - 0.16 * np.clip((xx / W) * 0.3 + (yy / H) * 0.7, 0, 1)  # brighter upper area, as if sunlit
wall = wall * light[..., None]
al = alpha.astype(np.float32)[..., None] / 255
prev = (wall * (1 - al) + np.array([0x22, 0x28, 0x20], np.float32) * al).clip(0, 255).astype(np.uint8)
cv2.imwrite("/home/claude/tex/preview-fern2.jpg", cv2.resize(prev, (1200, 700), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])
print("max alpha", alpha.max())
