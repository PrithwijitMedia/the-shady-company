"""Seamless grey-green plaster tile: fine grain, faint trowel marks and hairline scratches (no cloudy blotches)."""
import math
import cairocffi as cairo
import cv2
import numpy as np

N = 1024
rng = np.random.default_rng(11)


def periodic_noise(n, scale, seed):
    r = np.random.default_rng(seed)
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    k = np.sqrt(fx ** 2 + fy ** 2)
    spec = (r.normal(size=(n, n)) + 1j * r.normal(size=(n, n))) * np.exp(-(k * scale) ** 2)
    out = np.real(np.fft.ifft2(spec))
    out -= out.mean()
    return out / (out.std() + 1e-9)


broad = periodic_noise(N, 300, 1)  # very gentle tone drift
grain = periodic_noise(N, 1.2, 2)  # fine plaster grain

# Hairline scratches and small pits, drawn with wrap-around so the tile stays seamless.
surface = cairo.ImageSurface(cairo.FORMAT_A8, N, N)
ctx = cairo.Context(surface)
ctx.set_line_cap(cairo.LINE_CAP_ROUND)
for _ in range(55):
    x, y = rng.uniform(0, N, 2)
    ang = rng.normal(-0.25, 0.5)
    length = rng.uniform(20, 160)
    ctx.set_source_rgba(0, 0, 0, rng.uniform(0.15, 0.45))
    ctx.set_line_width(rng.uniform(0.6, 1.4))
    for dx in (-N, 0, N):
        for dy in (-N, 0, N):
            ctx.move_to(x + dx, y + dy)
            ctx.rel_line_to(math.cos(ang) * length, math.sin(ang) * length)
            ctx.stroke()
for _ in range(500):
    x, y = rng.uniform(0, N, 2)
    r = rng.uniform(0.6, 2.2)
    ctx.set_source_rgba(0, 0, 0, rng.uniform(0.3, 0.8))
    for dx in (-N, 0, N):
        for dy in (-N, 0, N):
            ctx.arc(x + dx, y + dy, r, 0, 2 * math.pi)
            ctx.fill()
surface.flush()
marks = np.frombuffer(surface.get_data(), np.uint8).reshape(N, surface.get_stride())[:, :N].astype(np.float32) / 255

lum = 0.018 * broad + 0.014 * grain - 0.09 * marks

base = np.array([0xC6, 0xCC, 0xBB], np.float32) / 255.0  # R, G, B: soft grey-green
img = np.clip(base[None, None, :] * (1 + lum[..., None]), 0, 1)
bgr = (img[..., ::-1] * 255).round().astype(np.uint8)
cv2.imwrite("/home/claude/tex/wall2-tile.png", bgr)
cv2.imwrite("/home/claude/tex/wall2-tile.webp", bgr, [cv2.IMWRITE_WEBP_QUALITY, 84])
print("mean RGB", (img.reshape(-1, 3).mean(0) * 255).round())
