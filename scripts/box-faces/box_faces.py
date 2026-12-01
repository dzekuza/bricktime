#!/usr/bin/env python3
"""Un-warp a product box photo into the front / left-spine / top textures the
/lentyna 3D shelf uses (public/shelf/boxes/ + manifest.json).

Each product gets one hand-made annotation file: annotations/<id>.json with the
corner points of the visible faces, in the pixel frame of the cached photo
(see `fetch`). Corner order for every quad: top-left, top-right, bottom-right,
bottom-left, as the corners appear in the photo.

  python3 box_faces.py fetch   [ids...]   download + downscale photos to the cache
  python3 box_faces.py grid    <id>       cache/<id>-grid.png with a labelled pixel grid
  python3 box_faces.py build   <id>       write webps + manifest entry for one product
  python3 box_faces.py preview <id>       cache/<id>-preview.png: quads over the photo + the outputs
  python3 box_faces.py pending            list ids with no manifest entry yet

annotation: {"front": [[x,y]*4], "left": [[x,y]*4], "top": [[x,y]*4] | null}
"""
import fcntl
import json
import os
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
BOXES = os.path.join(ROOT, "public", "shelf", "boxes")
MANIFEST = os.path.join(BOXES, "manifest.json")
ANNOTATIONS = os.path.join(HERE, "annotations")
CACHE = os.environ.get("BOX_FACES_CACHE", os.path.join(HERE, ".cache"))
BASE = "https://yzqaiqgzvlmxnehtqazq.supabase.co/storage/v1/object/public/products/"
MAX_SIDE = 1600
# Same conventions as the first 13 hand-made sets: the photo is shot ~26 degrees
# off the front, so the real width is the apparent one / cos and the real depth
# is the apparent spine width / sin.
WIDTH_FACTOR = 1.113
DEPTH_FACTOR = 2.27


def products():
    rows = {}
    with open(os.path.join(HERE, "products.tsv")) as fh:
        for line in fh:
            pid, name = line.strip().split("\t")
            rows[int(pid)] = name
    return rows


def manifest():
    with open(MANIFEST) as fh:
        return json.load(fh)


def pending():
    done = manifest()
    return [i for i, n in products().items() if BASE + n not in done]


def cache_path(pid):
    return os.path.join(CACHE, f"{pid}.png")


def fetch(pids):
    os.makedirs(CACHE, exist_ok=True)
    rows = products()
    for pid in pids:
        dest = cache_path(pid)
        if os.path.exists(dest):
            continue
        tmp = dest + ".dl"
        req = urllib.request.Request(BASE + rows[pid], headers={"User-Agent": "box-faces"})
        with urllib.request.urlopen(req) as resp, open(tmp, "wb") as out:
            out.write(resp.read())
        img = Image.open(tmp).convert("RGB")
        os.remove(tmp)
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        img.save(dest)
        print(pid, img.size)


def grid(pid):
    img = Image.open(cache_path(pid)).convert("RGB")
    draw = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    for x in range(0, w, 100):
        draw.line([(x, 0), (x, h)], fill=(255, 0, 255, 140 if x % 500 else 230), width=1)
        draw.text((x + 3, 3), str(x), fill=(255, 0, 255, 255))
        draw.text((x + 3, h - 14), str(x), fill=(255, 0, 255, 255))
    for y in range(0, h, 100):
        draw.line([(0, y), (w, y)], fill=(0, 160, 255, 140 if y % 500 else 230), width=1)
        draw.text((3, y + 3), str(y), fill=(0, 160, 255, 255))
        draw.text((w - 30, y + 3), str(y), fill=(0, 160, 255, 255))
    out = os.path.join(CACHE, f"{pid}-grid.png")
    img.save(out)
    print(out, img.size)


def load_annotation(pid):
    with open(os.path.join(ANNOTATIONS, f"{pid}.json")) as fh:
        return json.load(fh)


def dist(a, b):
    return float(np.hypot(a[0] - b[0], a[1] - b[1]))


def quad_size(q):
    w = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2
    h = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2
    return w, h


def coeffs(src, w, h):
    """PIL perspective coefficients mapping output (0..w, 0..h) to the source quad."""
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    a = []
    b = []
    for (x, y), (u, v) in zip(dst, src):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        a.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        b.extend([u, v])
    return np.linalg.solve(np.array(a, dtype=float), np.array(b, dtype=float)).tolist()


def warp(img, quad, w, h):
    # Work at 2x, then shrink: cheap anti-aliasing for the perspective resample.
    big = img.transform((w * 2, h * 2), Image.PERSPECTIVE, coeffs(quad, w * 2, h * 2), Image.BICUBIC)
    return big.resize((w, h), Image.LANCZOS)


def vivid_color(img):
    small = img.resize((64, 64))
    px = np.asarray(small, dtype=float).reshape(-1, 3)
    mx = px.max(axis=1)
    mn = px.min(axis=1)
    sat = (mx - mn) / np.maximum(mx, 1)
    wgt = sat * sat * (mx / 255) + 0.001
    rgb = (px * wgt[:, None]).sum(axis=0) / wgt.sum() * 0.8
    r, g, b = (int(round(v)) for v in rgb)
    return f"rgb({r},{g},{b})"


def build(pid):
    ann = load_annotation(pid)
    img = Image.open(cache_path(pid)).convert("RGB")
    fw, fh = quad_size(ann["front"])
    aspect = fw / fh
    if aspect >= 1:
        out_w = 1024
        out_h = round(1024 / aspect)
    else:
        out_h = 900
        out_w = round(900 * aspect)
    front = warp(img, ann["front"], out_w, out_h)
    lw, lh = quad_size(ann["left"])
    left_w = max(24, round(out_h * lw / fh))
    left = warp(img, ann["left"], left_w, out_h)

    stem = f"p{pid:03d}"
    os.makedirs(BOXES, exist_ok=True)
    front.save(os.path.join(BOXES, f"{stem}-front.webp"), quality=88, method=6)
    left.save(os.path.join(BOXES, f"{stem}-left.webp"), quality=88, method=6)
    top_url = None
    if ann.get("top"):
        tw, th = quad_size(ann["top"])
        top_h = max(24, round(out_w * th / tw))
        top = warp(img, ann["top"], out_w, top_h)
        top.save(os.path.join(BOXES, f"{stem}-top.webp"), quality=88, method=6)
        top_url = f"/shelf/boxes/{stem}-top.webp"

    entry = {
        "width": round(aspect * WIDTH_FACTOR, 3),
        "depth": round(left_w / out_h * DEPTH_FACTOR, 3),
        "color": vivid_color(front),
        "front": f"/shelf/boxes/{stem}-front.webp",
        "left": f"/shelf/boxes/{stem}-left.webp",
        "top": top_url,
    }
    # Several products may be built at once: serialise the read-modify-write.
    with open(os.path.join(BOXES, ".manifest.lock"), "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        data = manifest()
        data[BASE + products()[pid]] = entry
        tmp = MANIFEST + f".{os.getpid()}.tmp"
        with open(tmp, "w") as fh:
            json.dump(data, fh, indent=1)
            fh.write("\n")
        os.replace(tmp, MANIFEST)
    print(pid, entry)


def preview(pid):
    ann = load_annotation(pid)
    img = Image.open(cache_path(pid)).convert("RGB")
    over = img.copy()
    draw = ImageDraw.Draw(over)
    for key, color in (("front", "#ff0000"), ("left", "#00c800"), ("top", "#0064ff")):
        quad = ann.get(key)
        if quad:
            pts = [tuple(p) for p in quad]
            draw.line(pts + [pts[0]], fill=color, width=4)
            draw.text(pts[0], key, fill=color)
    stem = f"p{pid:03d}"
    parts = [over]
    entry = manifest().get(BASE + products()[pid])
    if entry:
        for key in ("front", "left", "top"):
            if entry.get(key):
                parts.append(Image.open(os.path.join(ROOT, "public", entry[key].lstrip("/"))).convert("RGB"))
    height = over.height
    canvas_w = sum(int(p.width * height / p.height) if i else p.width for i, p in enumerate(parts)) + 10 * len(parts)
    canvas = Image.new("RGB", (canvas_w, height), "#888888")
    x = 0
    for i, p in enumerate(parts):
        if i:
            p = p.resize((max(1, int(p.width * height / p.height)) if p.height else p.width, height))
            if p.width > 1400:
                p = p.resize((1400, int(p.height * 1400 / p.width)))
        canvas.paste(p, (x, 0))
        x += p.width + 10
    # Keep the preview a reasonable size for viewing.
    canvas.thumbnail((2000, 1100), Image.LANCZOS)
    out = os.path.join(CACHE, f"{pid}-preview.png")
    canvas.save(out)
    print(out, canvas.size, "(left=photo+quads, then front, left, top)", stem)


def main(argv):
    cmd = argv[1]
    ids = [int(a) for a in argv[2:]]
    if cmd == "pending":
        print(" ".join(map(str, pending())))
    elif cmd == "fetch":
        fetch(ids or pending())
    elif cmd == "grid":
        grid(ids[0])
    elif cmd == "build":
        for pid in ids:
            build(pid)
    elif cmd == "preview":
        preview(ids[0])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
