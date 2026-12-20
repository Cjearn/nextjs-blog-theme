#!/usr/bin/env python3
"""
collage-reel renderer.

Turns a scene spec (JSON) into a vertical 9:16 MP4 in the "editorial collage"
style: archival photos treated as torn-paper cards or sticker cut-outs, paper
grain, halftone, 2.5D parallax camera, spring-pop titles and tags, whoosh
transitions, voiceover + ducked music, -14 LUFS master.

Only needs Python 3, Pillow, numpy and ffmpeg.

    python3 render.py spec.json -o out.mp4 [--preview] [--frames-only DIR]

See ../reference/spec.md for the full spec format.
"""
import argparse
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL_DIR = os.path.dirname(HERE)

DEFAULTS = {
    "width": 1080,
    "height": 1920,
    "fps": 30,
    "transition": 0.3,
    "palette": {
        "paper": "#EDE3CF",
        "ink": "#17140F",
        "accent": "#E0452B",
        "accent2": "#2C6E8F",
        "tint_dark": "#2A2118",
        "tint_light": "#F3E7CC",
    },
    "photo_style": "sepia",  # sepia | duotone | bw | color
    "halftone": True,
    "grain": 0.07,
    "vignette": 0.35,
    "captions": True,
    "music_volume": 0.18,
    "sfx": True,
    "seed": 7,
}

# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def ease_in_out(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_out_cubic(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def spring(t, k=9.0, w=13.0):
    """0 -> 1 with a little overshoot. t in seconds since start."""
    if t <= 0:
        return 0.0
    return 1 - math.exp(-k * t) * math.cos(w * t)


def lerp(a, b, x):
    return a + (b - a) * x


FONT_CANDIDATES = {
    "title": [
        "fonts/Anton-Regular.ttf",
        "fonts/BebasNeue-Regular.ttf",
        "fonts/ArchivoBlack-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ],
    "serif": [
        "fonts/AbrilFatface-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
    ],
    "label": [
        "fonts/ArchivoBlack-Regular.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
    "mono": [
        "fonts/SpecialElite-Regular.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
    ],
}


def find_font(kind, override=None, base_dir="."):
    cands = []
    if override:
        cands.append(override)
    cands += FONT_CANDIDATES[kind]
    for c in cands:
        for root in (base_dir, SKILL_DIR, ""):
            p = os.path.join(root, c) if root and not os.path.isabs(c) else c
            if os.path.exists(p):
                return p
    return None


_font_cache = {}


def font(path, size):
    key = (path, int(size))
    if key not in _font_cache:
        _font_cache[key] = (
            ImageFont.truetype(path, int(size)) if path else ImageFont.load_default()
        )
    return _font_cache[key]


# --------------------------------------------------------------------------- #
# photo treatment
# --------------------------------------------------------------------------- #


def treat_photo(img, style, pal, halftone, rng):
    """Archival look: tone, contrast, optional halftone dots. Keeps alpha."""
    alpha = img.getchannel("A") if img.mode == "RGBA" else None
    rgb = img.convert("RGB")
    if style == "color":
        out = ImageOps.autocontrast(rgb, cutoff=1)
        arr = np.asarray(out).astype(np.float32)
        gray = arr.mean(axis=2, keepdims=True)
        arr = gray + (arr - gray) * 0.75  # slightly desaturated
        warm = np.array(hex_rgb(pal["tint_light"]), np.float32)
        arr = arr * 0.9 + warm * 0.1
        out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    else:
        g = ImageOps.autocontrast(ImageOps.grayscale(rgb), cutoff=1)
        if style == "bw":
            out = g.convert("RGB")
        else:
            dark = pal["tint_dark"] if style == "sepia" else pal["accent2"]
            light = pal["tint_light"]
            out = ImageOps.colorize(g, black=hex_rgb(dark), white=hex_rgb(light))
    if halftone:
        out = apply_halftone(out, cell=7, strength=0.22)
    # subtle per-photo grain
    arr = np.asarray(out).astype(np.int16)
    noise = rng.normal(0, 7, arr.shape[:2])[..., None]
    out = Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8))
    if alpha is not None:
        out = out.convert("RGBA")
        out.putalpha(alpha)
    return out


def apply_halftone(img, cell=7, strength=0.25):
    """Multiply a dot screen whose dot size follows luminance."""
    w, h = img.size
    g = np.asarray(ImageOps.grayscale(img).resize((max(1, w // cell), max(1, h // cell)), Image.BILINEAR)).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:h, 0:w]
    cy = (yy % cell) - cell / 2 + 0.5
    cx = (xx % cell) - cell / 2 + 0.5
    d = np.sqrt(cx * cx + cy * cy) / (cell * 0.70)
    gi = g[np.minimum(yy // cell, g.shape[0] - 1), np.minimum(xx // cell, g.shape[1] - 1)]
    radius = (1 - gi) ** 0.8
    dots = (d < radius).astype(np.float32)
    arr = np.asarray(img.convert("RGB")).astype(np.float32)
    mult = 1 - strength * dots[..., None]
    return Image.fromarray(np.clip(arr * mult, 0, 255).astype(np.uint8))


# --------------------------------------------------------------------------- #
# paper shapes
# --------------------------------------------------------------------------- #


def torn_polygon(w, h, rng, rough=0.018, step=10, inset=0):
    """Rectangle with a ragged, torn edge, as a list of points."""
    pts = []
    amp = rough * min(w, h)

    def edge(p0, p1, n_out):
        n = max(2, int(math.dist(p0, p1) / step))
        off = 0.0
        for i in range(n):
            t = i / n
            off = off * 0.6 + rng.uniform(-1, 1) * amp
            jag = rng.uniform(0, amp * 0.6) if rng.random() < 0.15 else 0
            x = lerp(p0[0], p1[0], t) + n_out[0] * (off - jag)
            y = lerp(p0[1], p1[1], t) + n_out[1] * (off - jag)
            pts.append((x, y))

    a, b = inset, inset
    c, d = w - inset, h - inset
    edge((a, b), (c, b), (0, 1))
    edge((c, b), (c, d), (-1, 0))
    edge((c, d), (a, d), (0, -1))
    edge((a, d), (a, b), (1, 0))
    return pts


def add_shadow(rgba, offset=(10, 16), blur=14, opacity=0.45, pad=None):
    """Return a bigger RGBA with a soft drop shadow behind `rgba`."""
    pad = pad or (blur * 3 + max(abs(offset[0]), abs(offset[1])))
    w, h = rgba.size
    canvas = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    a = rgba.getchannel("A")
    sh = Image.new("L", canvas.size, 0)
    sh.paste(a, (pad + offset[0], pad + offset[1]))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    sh = sh.point(lambda v: int(v * opacity))
    shadow = Image.new("RGBA", canvas.size, (20, 14, 8, 0))
    shadow.putalpha(sh)
    canvas = Image.alpha_composite(canvas, shadow)
    canvas.alpha_composite(rgba, (pad, pad))
    return canvas, pad


def paper_texture(size, base_rgb, rng, strength=10):
    w, h = size
    small = rng.normal(0, 1, (h // 6 + 1, w // 6 + 1))
    small = Image.fromarray(np.uint8(np.clip(128 + small * 40, 0, 255)))
    blot = np.asarray(small.resize((w, h), Image.BICUBIC)).astype(np.float32) - 128
    fine = rng.normal(0, 1, (h, w)) * 6
    arr = np.array(base_rgb, np.float32)[None, None, :] + ((blot / 40) * strength + fine)[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def make_card(img, frame, pal, rng, target_w):
    """Turn a treated photo into a framed, shadowed collage element."""
    ratio = target_w / img.width
    img = img.resize((max(1, int(img.width * ratio)), max(1, int(img.height * ratio))), Image.LANCZOS)
    w, h = img.size
    paper_rgb = hex_rgb(pal["paper"])

    if frame == "cutout" and img.mode == "RGBA":
        # sticker: paper outline around the alpha shape
        border = max(6, int(target_w * 0.018))
        pad = border * 2
        a = Image.new("L", (w + pad * 2, h + pad * 2), 0)
        a.paste(img.getchannel("A"), (pad, pad))
        a = a.point(lambda v: 255 if v > 100 else 0)
        rim = a.filter(ImageFilter.MaxFilter(border * 2 + 1 if border * 2 + 1 <= 61 else 61))
        rim = rim.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 110 else 0)
        base = paper_texture(rim.size, paper_rgb, rng, 6).convert("RGBA")
        base.putalpha(rim)
        base.alpha_composite(img, (pad, pad))
        out = base
    elif frame == "none":
        out = img.convert("RGBA")
    elif frame == "polaroid":
        m = int(w * 0.06)
        out = Image.new("RGBA", (w + m * 2, h + m * 2 + int(w * 0.16)), paper_rgb + (255,))
        out.paste(paper_texture(out.size, paper_rgb, rng, 5), (0, 0))
        out.alpha_composite(img.convert("RGBA"), (m, m))
    else:  # torn
        rim = max(10, int(w * 0.035))
        W, H = w + rim * 2, h + rim * 2
        outer = Image.new("L", (W, H), 0)
        ImageDraw.Draw(outer).polygon(torn_polygon(W, H, rng, 0.012, 9), fill=255)
        inner = Image.new("L", (W, H), 0)
        ImageDraw.Draw(inner).polygon(
            [(x, y) for x, y in torn_polygon(W - rim * 2, H - rim * 2, rng, 0.01, 12)], fill=255
        )
        inner = ImageChops.offset(inner, rim, rim)
        out = paper_texture((W, H), paper_rgb, rng, 7).convert("RGBA")
        ph = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ph.paste(img.convert("RGBA"), (rim, rim))
        ph.putalpha(ImageChops.multiply(ph.getchannel("A"), inner))
        out.alpha_composite(ph)
        out.putalpha(outer)
    off = max(6, int(target_w * 0.012))
    out, _ = add_shadow(out, offset=(off, int(off * 1.5)), blur=max(8, int(target_w * 0.014)), opacity=0.5)
    return out


# --------------------------------------------------------------------------- #
# typography
# --------------------------------------------------------------------------- #


def wrap_words(text, fnt, max_w, draw):
    words, lines, cur = [w for w in text.split(" ") if w], [], ""
    for wd in words:
        test = (cur + " " + wd).strip()
        if draw.textlength(test, font=fnt) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def render_title(spec, pal, fonts, W, rng):
    """Big editorial headline as an RGBA sprite."""
    text = spec["text"]
    style = spec.get("style", "block")
    size = int(spec.get("size", 0.13) * W)
    kind = "serif" if style in ("serif", "stamp") else ("mono" if style == "typewriter" else "title")
    fpath = fonts[kind]
    fnt = font(fpath, size)
    tmp = ImageDraw.Draw(Image.new("L", (1, 1)))
    max_w = int(spec.get("max_width", 0.72) * W)
    txt = text if style in ("serif", "typewriter") else text.upper()
    # auto-fit: a single word never wraps, so shrink until the longest line fits
    while size > 20 and max(tmp.textlength(wd, font=fnt) for wd in txt.split()) > max_w:
        size = int(size * 0.93)
        fnt = font(fpath, size)
    lines = wrap_words(txt, fnt, max_w, tmp)
    lh = int(size * 1.02)
    tw = int(max(tmp.textlength(l, font=fnt) for l in lines))
    depth = int(size * 0.07) if style in ("block", "extrude") else 0
    pad = int(size * 0.35) + depth
    img = Image.new("RGBA", (tw + pad * 2, lh * len(lines) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    color = hex_rgb(spec.get("color", pal["paper"] if style in ("block", "extrude") else pal["ink"]))
    side = hex_rgb(spec.get("depth_color", pal["accent"]))

    if style == "stamp":
        # boxed, slightly rotated rubber-stamp look
        col = hex_rgb(spec.get("color", pal["accent"]))
        for i, l in enumerate(lines):
            lw = tmp.textlength(l, font=fnt)
            d.text((pad + (tw - lw) / 2, pad + i * lh), l, font=fnt, fill=col + (235,))
        bw = max(4, size // 14)
        d.rectangle([pad // 2, pad // 2, img.width - pad // 2, img.height - pad // 2], outline=col + (235,), width=bw)
        # ink wear
        a = np.asarray(img.getchannel("A")).astype(np.float32)
        wear = rng.random(a.shape) > 0.12
        img.putalpha(Image.fromarray((a * wear).astype(np.uint8)))
        img = img.rotate(spec.get("rotate", -6), resample=Image.BICUBIC, expand=True)
        return img

    for i, l in enumerate(lines):
        lw = tmp.textlength(l, font=fnt)
        x = pad + (tw - lw) / 2
        y = pad + i * lh
        for k in range(depth, 0, -1):  # extrusion
            d.text((x + k * 0.6, y + k), l, font=fnt, fill=side + (255,))
        stroke = max(2, size // 40) if style in ("block", "extrude") else 0
        d.text((x, y), l, font=fnt, fill=color + (255,), stroke_width=stroke, stroke_fill=hex_rgb(pal["ink"]) + (255,))
    out, _ = add_shadow(img, offset=(int(size * 0.04), int(size * 0.07)), blur=int(size * 0.08), opacity=0.45)
    return out


def render_tag(spec, pal, fonts, W):
    """Small label: red paper tag with white text (dates, names, numbers)."""
    size = int(spec.get("size", 0.045) * W)
    fnt = font(fonts["label"], size)
    tmp = ImageDraw.Draw(Image.new("L", (1, 1)))
    text = spec["text"].upper()
    tw = tmp.textlength(text, font=fnt)
    px, py = int(size * 0.55), int(size * 0.35)
    img = Image.new("RGBA", (int(tw + px * 2), int(size * 1.25 + py * 2)), hex_rgb(spec.get("bg", pal["accent"])) + (255,))
    ImageDraw.Draw(img).text((px, py), text, font=fnt, fill=hex_rgb(spec.get("color", "#FFFFFF")) + (255,))
    img = img.rotate(spec.get("rotate", 0), resample=Image.BICUBIC, expand=True)
    out, _ = add_shadow(img, offset=(4, 7), blur=7, opacity=0.45)
    return out


def render_caption(text, pal, fonts, W, highlight=None):
    size = int(0.074 * W)
    fnt = font(fonts["title"], size)
    tmp = ImageDraw.Draw(Image.new("L", (1, 1)))
    lines = wrap_words(text.upper(), fnt, int(W * 0.82), tmp)
    lh = int(size * 1.12)
    tw = int(max(tmp.textlength(l, font=fnt) for l in lines))
    pad = 24
    img = Image.new("RGBA", (tw + pad * 2, lh * len(lines) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    wi = 0
    for i, l in enumerate(lines):
        x = pad + (tw - tmp.textlength(l, font=fnt)) / 2
        for wd in l.split(" "):
            if not wd:
                continue
            col = hex_rgb(pal["accent"]) if highlight is not None and wi == highlight else (255, 255, 255)
            d.text((x, pad + i * lh), wd, font=fnt, fill=col + (255,), stroke_width=max(4, size // 11), stroke_fill=(15, 12, 10, 255))
            x += tmp.textlength(wd + " ", font=fnt)
            wi += 1
    return img


# --------------------------------------------------------------------------- #
# scene preparation
# --------------------------------------------------------------------------- #


def load_image(path, base_dir):
    p = path if os.path.isabs(path) else os.path.join(base_dir, path)
    im = Image.open(p)
    im = ImageOps.exif_transpose(im)
    return im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")


def cover(img, w, h):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r) + 1, int(img.height * r) + 1), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


class Prepared:
    pass


def prepare_scene(scene, cfg, idx, base_dir, fonts):
    W, H = cfg["width"], cfg["height"]
    pal = cfg["palette"]
    rng = np.random.default_rng(cfg["seed"] + idx * 101)
    prng = random.Random(cfg["seed"] + idx * 101)
    P = Prepared()
    P.scene = scene
    over = 1.35  # background oversize for camera moves
    BW, BH = int(W * over), int(H * over)
    bg = scene.get("background", {})
    if bg.get("image"):
        im = load_image(bg["image"], base_dir).convert("RGB")
        im = treat_photo(im, bg.get("style", cfg["photo_style"]), pal, cfg["halftone"], rng)
        im = cover(im, BW, BH)
        if bg.get("blur"):
            im = im.filter(ImageFilter.GaussianBlur(bg["blur"]))
        dim = bg.get("dim", 0.0)
        if dim:
            im = Image.blend(im, Image.new("RGB", im.size, hex_rgb(pal["tint_dark"])), dim)
    else:
        im = paper_texture((BW, BH), hex_rgb(bg.get("color", pal["paper"])), rng, 12)
    P.bg = im.convert("RGBA")
    P.bg_over = over

    P.layers = []
    for li, L in enumerate(scene.get("layers", [])):
        im = load_image(L["image"], base_dir)
        frame = L.get("frame", "cutout" if im.mode == "RGBA" else "torn")
        im = treat_photo(im, L.get("style", cfg["photo_style"]), pal, cfg["halftone"], rng)
        tw = int(L.get("w", 0.6) * W * 1.25)  # render at 1.25x for zoom headroom
        sprite = make_card(im, frame, pal, rng, tw)
        rot = L.get("rotate", prng.uniform(-4, 4))
        if rot:
            sprite = sprite.rotate(rot, resample=Image.BICUBIC, expand=True)
        P.layers.append(dict(sprite=sprite, scale_base=1 / 1.25, x=L.get("x", 0.5), y=L.get("y", 0.5),
                             depth=L.get("depth", 0.5 + 0.15 * li), t_in=L.get("in", (-0.4 if idx == 0 else 0.15) + 0.18 * li),
                             anim=L.get("anim", "pop"), drift=L.get("drift", prng.uniform(-0.012, 0.012))))
    for T in ([scene["title"]] if scene.get("title") else []) + scene.get("titles", []):
        sp = render_title(T, pal, fonts, W, rng)
        # scene 1 = hook: the headline must be on screen from the very first frame
        P.layers.append(dict(sprite=sp, scale_base=1.0, x=T.get("x", 0.5), y=T.get("y", 0.28),
                             depth=T.get("depth", 1.2), t_in=T.get("in", -0.4 if idx == 0 else 0.35), anim=T.get("anim", "pop"), drift=0))
    for T in scene.get("tags", []):
        sp = render_tag(T, pal, fonts, W)
        P.layers.append(dict(sprite=sp, scale_base=1.0, x=T.get("x", 0.3), y=T.get("y", 0.7),
                             depth=T.get("depth", 1.3), t_in=T.get("in", 0.6), anim=T.get("anim", "slide"), drift=0))
    P.layers.sort(key=lambda l: l["depth"])
    cam = scene.get("camera", {})
    P.cam_from = cam.get("from", [1.0, 0.0, 0.0])
    P.cam_to = cam.get("to", [1.12, prng.choice([-1, 1]) * 0.02, -0.01])
    # captions: chunk words
    P.caption_chunks = []
    if cfg["captions"] and scene.get("vo"):
        # keep "2 200", "23 h 40", "1 500" together as one caption word
        words = [w.replace(" ", "\u00a0") for w in re.findall(r"\d+(?:[ \u00a0](?:h[ \u00a0])?\d{2,3})+\S*|\S+", scene["vo"])]
        n = max(1, math.ceil(len(words) / 3))
        per = scene["_dur"] / n
        for i in range(n):
            chunk = words[i * 3 : (i + 1) * 3]
            P.caption_chunks.append((i * per, (i + 1) * per, " ".join(chunk)))
    P.caption_cache = {}
    return P


def paste_scaled(canvas, sprite, cx, cy, scale, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    w, h = max(1, int(sprite.width * scale)), max(1, int(sprite.height * scale))
    if w > canvas.width * 4 or h > canvas.height * 4:
        return
    sp = sprite.resize((w, h), Image.BILINEAR)
    if alpha < 0.999:
        a = sp.getchannel("A").point(lambda v: int(v * alpha))
        sp.putalpha(a)
    x, y = int(cx - w / 2), int(cy - h / 2)
    # clip to canvas
    sx0, sy0 = max(0, -x), max(0, -y)
    sx1, sy1 = min(w, canvas.width - x), min(h, canvas.height - y)
    if sx1 <= sx0 or sy1 <= sy0:
        return
    canvas.alpha_composite(sp.crop((sx0, sy0, sx1, sy1)), (x + sx0, y + sy0))


def render_scene_frame(P, t, cfg, fonts, extra_zoom=1.0):
    """t: seconds within scene (may be slightly <0 or >dur for transitions)."""
    W, H = cfg["width"], cfg["height"]
    dur = P.scene["_dur"]
    u = ease_in_out(t / dur) if dur > 0 else 1
    z = lerp(P.cam_from[0], P.cam_to[0], u) * extra_zoom
    px = lerp(P.cam_from[1], P.cam_to[1], u)
    py = lerp(P.cam_from[2], P.cam_to[2], u)

    # background (depth 0): crop from oversized plate
    bz = 1 + (z - 1) * 0.5
    cw, ch = W / bz, H / bz
    cx = P.bg.width / 2 + px * W * 0.5
    cy = P.bg.height / 2 + py * H * 0.5
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    frame = P.bg.transform((W, H), Image.EXTENT, box, resample=Image.BILINEAR)

    for L in P.layers:
        lt = t - L["t_in"]
        if lt < 0:
            continue
        depth_z = 1 + (z - 1) * (0.7 + L["depth"] * 0.6)
        ox = -px * W * (0.4 + L["depth"]) + L["drift"] * W * u
        oy = -py * H * (0.4 + L["depth"])
        x = W / 2 + (L["x"] * W - W / 2) * depth_z + ox
        y = H / 2 + (L["y"] * H - H / 2) * depth_z + oy
        s = L["scale_base"] * depth_z
        a = 1.0
        if L["anim"] == "pop":
            s *= max(0.0, spring(lt, 10, 14))
            a = min(1.0, lt / 0.08)
        elif L["anim"] == "slide":
            k = ease_out_cubic(lt / 0.35)
            x += (1 - k) * W * 0.6 * (1 if L["x"] > 0.5 else -1)
            a = min(1.0, lt / 0.1)
        elif L["anim"] == "drop":
            k = spring(lt, 8, 12)
            y -= (1 - k) * H * 0.25
            a = min(1.0, lt / 0.1)
        elif L["anim"] == "fade":
            a = min(1.0, lt / 0.4)
        paste_scaled(frame, L["sprite"], x, y, s, a)

    for (a0, a1, txt) in P.caption_chunks:
        if a0 <= t < a1:
            if txt not in P.caption_cache:
                P.caption_cache[txt] = render_caption(txt, cfg["palette"], fonts, W)
            sp = P.caption_cache[txt]
            k = spring(t - a0, 14, 18)
            paste_scaled(frame, sp, W / 2, H * 0.80, 0.85 + 0.15 * min(k, 1.15))
            break
    return frame


def make_overlays(cfg):
    W, H = cfg["width"], cfg["height"]
    rng = np.random.default_rng(cfg["seed"])
    grains = []
    for _ in range(4):
        n = rng.normal(0, 1, (H // 2, W // 2))
        g = Image.fromarray(np.uint8(np.clip(128 + n * 60, 0, 255))).resize((W, H), Image.BILINEAR)
        a = int(255 * cfg["grain"])
        rgba = Image.merge("RGBA", (g, g, g, Image.new("L", (W, H), a)))
        grains.append(rgba)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / math.sqrt(2)
    v = np.clip((d - 0.45) / 0.55, 0, 1) ** 1.6 * 255 * cfg["vignette"]
    vig = Image.new("RGBA", (W, H), (12, 8, 4, 0))
    vig.putalpha(Image.fromarray(v.astype(np.uint8)))
    return grains, vig


# --------------------------------------------------------------------------- #
# timeline
# --------------------------------------------------------------------------- #


def audio_len(path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                             capture_output=True, text=True, check=True).stdout.strip()
        return float(out)
    except Exception:
        return 0.0


def build_timeline(cfg, base_dir):
    t = 0.0
    for s in cfg["scenes"]:
        dur = float(s.get("duration", 2.5))
        if s.get("vo_file"):
            p = s["vo_file"] if os.path.isabs(s["vo_file"]) else os.path.join(base_dir, s["vo_file"])
            s["_vo_path"] = p
            dur = max(dur, audio_len(p) + float(s.get("vo_tail", 0.18)))
        s["_dur"] = dur
        s["_start"] = t
        t += dur
    cfg["_total"] = t
    return t


# worker state
_W = {}


def _init_worker(cfg, base_dir, fonts):
    _W["cfg"], _W["fonts"] = cfg, fonts
    _W["prep"] = {}
    _W["base_dir"] = base_dir
    _W["grains"], _W["vig"] = make_overlays(cfg)


def _get_prep(i):
    if i not in _W["prep"]:
        _W["prep"] = {k: v for k, v in _W["prep"].items() if abs(k - i) <= 1}
        _W["prep"][i] = prepare_scene(_W["cfg"]["scenes"][i], _W["cfg"], i, _W["base_dir"], _W["fonts"])
    return _W["prep"][i]


def render_frame(fi):
    cfg = _W["cfg"]
    fps = cfg["fps"]
    t = fi / fps
    scenes = cfg["scenes"]
    T = cfg["transition"]
    # which scene
    idx = len(scenes) - 1
    for i, s in enumerate(scenes):
        if t < s["_start"] + s["_dur"]:
            idx = i
            break
    s = scenes[idx]
    lt = t - s["_start"]
    T2 = T / 2
    if idx + 1 < len(scenes) and lt > s["_dur"] - T2:
        a_i, b_i, p = idx, idx + 1, (lt - (s["_dur"] - T2)) / T
    elif idx > 0 and lt < T2:
        a_i, b_i, p = idx - 1, idx, (lt + T2) / T
    else:
        a_i = None
    if a_i is None:
        frame = render_scene_frame(_get_prep(idx), lt, cfg, _W["fonts"])
    else:
        # zoom-through: outgoing scene punches in, incoming settles from 1.15x
        sa, sb = scenes[a_i], scenes[b_i]
        ta = t - sa["_start"]
        tb = t - sb["_start"]
        a = render_scene_frame(_get_prep(a_i), ta, cfg, _W["fonts"], 1 + 0.35 * p * p)
        b = render_scene_frame(_get_prep(b_i), tb, cfg, _W["fonts"], 1 + 0.15 * (1 - ease_out_cubic(p)))
        frame = Image.blend(a, b, ease_in_out(p))
    frame.alpha_composite(_W["grains"][fi % 4])
    frame.alpha_composite(_W["vig"])
    # tiny exposure flicker
    fl = 1 + 0.015 * math.sin(fi * 2.3) * math.sin(fi * 0.7)
    rgb = frame.convert("RGB")
    if abs(fl - 1) > 0.002:
        rgb = Image.eval(rgb, lambda v: min(255, int(v * fl)))
    return rgb.tobytes()


# --------------------------------------------------------------------------- #
# audio
# --------------------------------------------------------------------------- #


def write_wav(path, data, sr=44100):
    data = np.clip(data, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def synth_sfx(d):
    sr = 44100
    rng = np.random.default_rng(3)
    # whoosh: band-swept noise with swell
    n = int(sr * 0.55)
    x = rng.normal(0, 1, n)
    env = np.sin(np.linspace(0, math.pi, n)) ** 2
    out = np.zeros(n)
    lp = 0.0
    for i in range(n):  # one-pole low-pass with sweeping cutoff
        c = 0.02 + 0.25 * env[i]
        lp += c * (x[i] - lp)
        out[i] = lp
    out = out / (np.abs(out).max() + 1e-9) * env * 0.6
    write_wav(os.path.join(d, "whoosh.wav"), out)
    # paper pop / tick
    n = int(sr * 0.12)
    tt = np.arange(n) / sr
    pop = (rng.normal(0, 1, n) * np.exp(-tt * 60) * 0.5 + np.sin(2 * math.pi * 180 * tt) * np.exp(-tt * 35) * 0.5)
    write_wav(os.path.join(d, "pop.wav"), pop * 0.7)


def build_audio(cfg, base_dir, tmp, out_wav):
    total = cfg["_total"]
    inputs, filters, labels = [], [], []

    n_in = [0]

    def add_input(path, delay, vol, label_prefix):
        k = n_in[0]
        n_in[0] += 1
        inputs.extend(["-i", path])
        ms = int(delay * 1000)
        lab = f"{label_prefix}{k}"
        filters.append(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={ms}|{ms},volume={vol}[{lab}]")
        return lab

    vo_labels = []
    if cfg.get("voiceover"):
        p = cfg["voiceover"] if os.path.isabs(cfg["voiceover"]) else os.path.join(base_dir, cfg["voiceover"])
        vo_labels.append(add_input(p, cfg.get("voiceover_offset", 0.0), 1.0, "vo"))
    for s in cfg["scenes"]:
        if s.get("_vo_path"):
            vo_labels.append(add_input(s["_vo_path"], s["_start"] + float(s.get("vo_delay", 0.05)), 1.0, "vo"))
    sfx_labels = []
    if cfg["sfx"]:
        synth_sfx(tmp)
        for s in cfg["scenes"][1:]:
            sfx_labels.append(add_input(os.path.join(tmp, "whoosh.wav"), max(0, s["_start"] - 0.3), 0.45, "fx"))
        for s in cfg["scenes"]:
            n = len(s.get("layers", [])) + (1 if s.get("title") else 0) + len(s.get("titles", [])) + len(s.get("tags", []))
            for j in range(min(n, 4)):
                L = (s.get("layers", []) + [s.get("title") or {}] + s.get("titles", []) + s.get("tags", []))[j]
                tin = L.get("in", 0.15 + 0.18 * j) if isinstance(L, dict) else 0.2
                sfx_labels.append(add_input(os.path.join(tmp, "pop.wav"), s["_start"] + tin, 0.35, "fx"))
    music_label = None
    if cfg.get("music"):
        p = cfg["music"] if os.path.isabs(cfg["music"]) else os.path.join(base_dir, cfg["music"])
        k = n_in[0]
        n_in[0] += 1
        inputs.extend(["-stream_loop", "-1", "-i", p])
        mv = cfg["music_volume"]
        filters.append(
            f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={mv},"
            f"afade=t=out:st={max(0, total - 0.8)}:d=0.8[mus]"
        )
        music_label = "mus"

    if not inputs:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
                        "-t", f"{total:.3f}", out_wav], check=True)
        return
    chain = []
    if vo_labels:
        chain.append(f"{''.join('['+l+']' for l in vo_labels)}amix=inputs={len(vo_labels)}:normalize=0[vomix]")
    if music_label and vo_labels:
        chain.append("[vomix]asplit=2[vo_a][vo_sc]")
        chain.append("[mus][vo_sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[musd]")
        mix_in = ["vo_a", "musd"]
    else:
        mix_in = (["vomix"] if vo_labels else []) + ([music_label] if music_label else [])
    mix_in += sfx_labels
    chain.append(f"{''.join('['+l+']' for l in mix_in)}amix=inputs={len(mix_in)}:normalize=0:duration=longest,"
                 f"apad=whole_dur={total:.3f},atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    fc = ";".join(filters + chain)
    cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + ["-filter_complex", fc, "-map", "[out]", "-ar", "44100", out_wav]
    subprocess.run(cmd, check=True)


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("-o", "--out", default="reel.mp4")
    ap.add_argument("--preview", action="store_true", help="half resolution, 15 fps, fast")
    ap.add_argument("--stills", help="write one PNG per scene (mid-scene) to this dir and exit")
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2)))
    args = ap.parse_args()

    base_dir = os.path.dirname(os.path.abspath(args.spec))
    with open(args.spec) as f:
        user = json.load(f)
    cfg = json.loads(json.dumps(DEFAULTS))
    for k, v in user.items():
        if k == "palette":
            cfg["palette"].update(v)
        else:
            cfg[k] = v
    if args.preview:
        cfg["width"], cfg["height"], cfg["fps"] = cfg["width"] // 2, cfg["height"] // 2, 15
    fonts = {k: find_font(k, (cfg.get("fonts") or {}).get(k), base_dir) for k in FONT_CANDIDATES}
    total = build_timeline(cfg, base_dir)
    print(f"[collage-reel] {len(cfg['scenes'])} scenes, {total:.2f}s, fonts={ {k: os.path.basename(v or '-') for k, v in fonts.items()} }", file=sys.stderr)

    if args.stills:
        os.makedirs(args.stills, exist_ok=True)
        _init_worker(cfg, base_dir, fonts)
        for i, s in enumerate(cfg["scenes"]):
            fi = int((s["_start"] + s["_dur"] * 0.7) * cfg["fps"])
            Image.frombytes("RGB", (cfg["width"], cfg["height"]), render_frame(fi)).save(
                os.path.join(args.stills, f"scene_{i+1:02d}.png"))
        print(f"[collage-reel] stills -> {args.stills}", file=sys.stderr)
        return

    n_frames = int(round(total * cfg["fps"]))
    tmp = tempfile.mkdtemp(prefix="collage_reel_")
    try:
        wav = os.path.join(tmp, "mix.wav")
        build_audio(cfg, base_dir, tmp, wav)
        vid = os.path.join(tmp, "video.mp4")
        ff = subprocess.Popen(
            ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{cfg['width']}x{cfg['height']}", "-r", str(cfg["fps"]), "-i", "-",
             "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", vid],
            stdin=subprocess.PIPE)
        # contiguous chunks per worker keeps scene caches warm
        chunk = max(8, cfg["fps"])
        with ProcessPoolExecutor(args.workers, initializer=_init_worker, initargs=(cfg, base_dir, fonts)) as ex:
            for i, buf in enumerate(ex.map(render_frame, range(n_frames), chunksize=chunk)):
                ff.stdin.write(buf)
                if i % (cfg["fps"] * 2) == 0:
                    print(f"\r[collage-reel] frame {i}/{n_frames}", end="", file=sys.stderr)
        ff.stdin.close()
        ff.wait()
        print(file=sys.stderr)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", vid, "-i", wav, "-c:v", "copy", "-c:a", "aac",
                        "-b:a", "192k", "-shortest", "-movflags", "+faststart", args.out], check=True)
        print(f"[collage-reel] done -> {args.out}", file=sys.stderr)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
