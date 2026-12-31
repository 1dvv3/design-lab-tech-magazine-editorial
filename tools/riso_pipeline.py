#!/usr/bin/env python3
"""
Slow Circuit v4 — real 2-ink risograph pipeline.

Every artwork is drawn as TWO separate ink-density masks (hunter green,
fluorescent orange) at 3x supersample. Each mask is then:
  1. blurred slightly (ink bleed),
  2. given per-ink density noise + speckle dropout (ink starvation),
  3. screened through a rotated clustered-dot halftone (different angle
     per ink, so overlaps moire like a real second pass),
  4. the orange pass is shifted (+3, -2) px at 1200px reference width —
     the same misregistration direction on every piece in the issue,
  5. multiply-composited onto newsprint with paper grain.

Tones are halftone or nothing: there are no gradients in the output.
If a shape cannot survive two inks, it does not run.

Usage:  python3 tools/riso_pipeline.py [--fonts DIR]
Fonts:  Libre Franklin + Vollkorn variable TTFs (OFL). Looked up in
        --fonts, $MAG_FONTS, /tmp/magfonts, else DejaVu fallback.
Output: assets/riso/*.webp  +  og/*.png  (+ contact sheet if --sheet PATH)
"""
import argparse, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SS = 2                      # supersample factor for drawing
PAPER = (242, 240, 233)     # newsprint #F2F0E9 — cooler/greyer than cream
GREEN = (31, 92, 70)        # hunter green ink  #1F5C46
ORANGE = (255, 107, 26)     # fluorescent orange ink #FF6B1A
MISREG = (3, -2)            # orange pass offset at 1200px reference width
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- fonts
def find_font(name, fonts_dir):
    for d in [fonts_dir, os.environ.get("MAG_FONTS"), "/tmp/magfonts"]:
        if d and os.path.exists(os.path.join(d, name)):
            return os.path.join(d, name)
    return "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

FONTS_DIR = None
def font(name, size, wght=None):
    f = ImageFont.truetype(find_font(name, FONTS_DIR), int(size * SS))
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f
FRANK = "LibreFranklin.ttf"
VOLL = "Vollkorn.ttf"

# ---------------------------------------------------------------- canvas
class Art:
    """Two ink-density masks. Draw in final-pixel coordinates."""
    def __init__(self, w, h, seed=7):
        self.w, self.h, self.seed = w, h, seed
        self.masks = {k: np.zeros((h * SS, w * SS), np.float32)
                      for k in ("g", "o")}

    def _paint(self, ink, density, fn, mode="max", bbox=None):
        if bbox is None:
            bbox = (0, 0, self.w, self.h)
        pad = 6
        bx0 = max(0, int(bbox[0]) - pad); by0 = max(0, int(bbox[1]) - pad)
        bx1 = min(self.w, int(bbox[2]) + pad + 1); by1 = min(self.h, int(bbox[3]) + pad + 1)
        if bx1 <= bx0 or by1 <= by0:
            return
        tmp = Image.new("L", ((bx1 - bx0) * SS, (by1 - by0) * SS), 0)
        fn(ImageDraw.Draw(tmp), bx0 * SS, by0 * SS)
        t = np.asarray(tmp, np.float32) / 255.0
        sl = np.s_[by0 * SS:by1 * SS, bx0 * SS:bx1 * SS]
        m = self.masks[ink][sl]
        if mode == "max":
            self.masks[ink][sl] = np.maximum(m, t * density)
        elif mode == "erase":
            self.masks[ink][sl] = np.minimum(m, 1.0 - t)
        else:
            sel = t > 0
            m[sel] = (t * density)[sel]
            self.masks[ink][sl] = m

    def rect(self, ink, box, d=1.0, width=0, radius=0, mode="max"):
        def fn(dr, ox, oy):
            b = [box[0]*SS-ox, box[1]*SS-oy, box[2]*SS-ox, box[3]*SS-oy]
            kw = dict(fill=255 if not width else None,
                      outline=255 if width else None,
                      width=int(width*SS) if width else 1)
            if radius: dr.rounded_rectangle(b, radius*SS, **kw)
            else: dr.rectangle(b, **kw)
        self._paint(ink, d, fn, mode, bbox=box)

    def ellipse(self, ink, box, d=1.0, width=0, mode="max"):
        def fn(dr, ox, oy):
            b = [box[0]*SS-ox, box[1]*SS-oy, box[2]*SS-ox, box[3]*SS-oy]
            dr.ellipse(b, fill=255 if not width else None,
                       outline=255 if width else None,
                       width=int(width*SS) if width else 1)
        self._paint(ink, d, fn, mode, bbox=box)

    def circle(self, ink, cx, cy, r, d=1.0, width=0, mode="max"):
        self.ellipse(ink, [cx-r, cy-r, cx+r, cy+r], d, width, mode)

    def line(self, ink, pts, d=1.0, width=3, joint="curve", mode="max"):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        bbox = (min(xs)-width, min(ys)-width, max(xs)+width, max(ys)+width)
        def fn(dr, ox, oy):
            p = [(x*SS-ox, y*SS-oy) for x, y in pts]
            dr.line(p, fill=255, width=int(width*SS), joint=joint)
            r = width*SS/2
            for x, y in (p[0], p[-1]):
                dr.ellipse([x-r, y-r, x+r, y+r], fill=255)
        self._paint(ink, d, fn, mode, bbox=bbox)

    def poly(self, ink, pts, d=1.0, width=0, mode="max"):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        bbox = (min(xs)-width-2, min(ys)-width-2, max(xs)+width+2, max(ys)+width+2)
        def fn(dr, ox, oy):
            p = [(x*SS-ox, y*SS-oy) for x, y in pts]
            if width: dr.line(p+[p[0]], fill=255, width=int(width*SS), joint="curve")
            else: dr.polygon(p, fill=255)
        self._paint(ink, d, fn, mode, bbox=bbox)

    def pieslice(self, ink, box, a0, a1, d=1.0, mode="max"):
        def fn(dr, ox, oy):
            b = [box[0]*SS-ox, box[1]*SS-oy, box[2]*SS-ox, box[3]*SS-oy]
            dr.pieslice(b, a0, a1, fill=255)
        self._paint(ink, d, fn, mode, bbox=box)

    def arc(self, ink, box, a0, a1, d=1.0, width=3, mode="max"):
        def fn(dr, ox, oy):
            b = [box[0]*SS-ox, box[1]*SS-oy, box[2]*SS-ox, box[3]*SS-oy]
            dr.arc(b, a0, a1, fill=255, width=int(width*SS))
        self._paint(ink, d, fn, mode, bbox=box)

    def text(self, ink, xy, s, size=28, d=1.0, wght=700, fname=FRANK,
             anchor="la", tracking=0, mode="max"):
        f = font(fname, size, wght)
        w = self.text_width(s, size, wght, fname, tracking)
        bbox = (xy[0]-8, xy[1]-size*1.05, xy[0]+w+12, xy[1]+size*1.5)
        def fn(dr, ox, oy):
            x, y = xy[0]*SS-ox, xy[1]*SS-oy
            if not tracking:
                dr.text((x, y), s, font=f, fill=255, anchor=anchor)
            else:
                cx = x
                for ch in s:
                    dr.text((cx, y), ch, font=f, fill=255, anchor="la")
                    cx += dr.textlength(ch, font=f) + tracking*SS
        self._paint(ink, d, fn, mode, bbox=bbox)

    def text_width(self, s, size=28, wght=700, fname=FRANK, tracking=0):
        f = font(fname, size, wght)
        dr = ImageDraw.Draw(Image.new("L", (8, 8)))
        return (dr.textlength(s, font=f) + tracking*SS*max(0, len(s)-1)) / SS

# ---------------------------------------------------------------- print
def halftone(density, cell, angle_deg, rng):
    """Rotated clustered-dot screen. density 0..1 -> ink coverage 0/1."""
    h, w = density.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = math.radians(angle_deg)
    u = (xx * math.cos(a) + yy * math.sin(a)) / cell
    v = (-xx * math.sin(a) + yy * math.cos(a)) / cell
    du, dv = u - np.floor(u) - 0.5, v - np.floor(v) - 0.5
    thresh = (du * du + dv * dv) * 2.0          # 0 centre -> 1 corners
    d = density * (1.0 + (rng.random((h, w), dtype=np.float32) - 0.5) * 0.22)
    ink = ((d > thresh) & (density > 0.02)).astype(np.float32)
    # speckle dropout: the drum never lays a perfect solid
    drop = rng.random((h, w), dtype=np.float32)
    ink[(density > 0.85) & (drop < 0.006)] = 0
    return ink

def render(art):
    rng = np.random.default_rng(art.seed)
    out = np.ones((art.h, art.w, 3), np.float32) * np.array(PAPER, np.float32)
    scale = art.w / 1200.0
    passes = [("g", GREEN, 6.5 * max(scale, 0.75), 15, (0, 0)),
              ("o", ORANGE, 5.5 * max(scale, 0.75), 75,
               (round(MISREG[0] * scale), round(MISREG[1] * scale)))]
    for ink, colour, cell, angle, (dx, dy) in passes:
        m = Image.fromarray((art.masks[ink] * 255).astype(np.uint8))
        m = m.resize((art.w, art.h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.55))
        dens = np.asarray(m, np.float32) / 255.0
        screened = halftone(dens, cell, angle, rng)
        soft = np.asarray(Image.fromarray((screened * 255).astype(np.uint8))
                          .filter(ImageFilter.GaussianBlur(0.45)), np.float32) / 255.0
        if dx or dy:
            soft = np.roll(np.roll(soft, dy, axis=0), dx, axis=1)
            if dy > 0: soft[:dy] = 0
            if dy < 0: soft[dy:] = 0
            if dx > 0: soft[:, :dx] = 0
            if dx < 0: soft[:, dx:] = 0
        a = soft[..., None]
        out = out * (1 - a) + (out * np.array(colour, np.float32) / 255.0) * a
    # paper grain + fibres
    small = rng.random((art.h // 6 + 1, art.w // 6 + 1), dtype=np.float32)
    grain = np.asarray(Image.fromarray((small * 255).astype(np.uint8))
                       .resize((art.w, art.h), Image.BICUBIC), np.float32) / 255.0
    grain = 1.0 + (grain[..., None] - 0.5) * 0.035
    out = np.clip(out * grain, 0, 255).astype(np.uint8)
    return Image.fromarray(out)

def save(art, name, quality=74):
    img = render(art)
    path = os.path.join(ROOT, "assets", "riso", name)
    img.save(path, "WEBP", quality=quality, method=4)
    print(f"  {name:34s} {img.width}x{img.height}  {os.path.getsize(path)//1024}KB")
    return img

# ================================================================ ARTWORK
def cover_fan():
    a = Art(1600, 1200, seed=14)
    cx, cy, R = 760, 540, 430
    a.circle("o", 1080, 330, 330, d=0.30)                 # halftone sun, offset
    for i in range(3):                                    # blades, swept
        a0 = i * 120 + 24
        a.pieslice("o", [cx - 378, cy - 378, cx + 378, cy + 378], a0, a0 + 86, d=0.88)
        a.pieslice("o", [cx - 392, cy - 392, cx + 392, cy + 392], a0 + 52, a0 + 96,
                   d=0, mode="erase")                     # concave trailing edge
        a.circle("o", cx, cy, 118, d=0, mode="erase")     # blade roots clear of hub
    a.circle("g", cx, cy, R, d=0.06)                      # grille shadow tone
    for r in range(70, R, 34):                            # concentric grille
        a.circle("g", cx, cy, r, width=3)
    for deg in range(0, 360, 6):                          # radial spokes
        t = math.radians(deg)
        a.line("g", [(cx + 58 * math.cos(t), cy + 58 * math.sin(t)),
                     (cx + (R - 6) * math.cos(t), cy + (R - 6) * math.sin(t))], width=2.6)
    a.circle("g", cx, cy, R, width=16)
    a.circle("g", cx, cy, R - 26, width=4)
    a.circle("o", cx, cy, 86, d=1.0)                      # hub
    a.circle("g", cx, cy, 86, width=6)
    a.circle("g", cx, cy, 20)
    for deg in (45, 135, 225, 315):                       # grille screws
        t = math.radians(deg)
        x, y = cx + (R - 13) * math.cos(t), cy + (R - 13) * math.sin(t)
        a.circle("o", x, y, 11); a.line("g", [(x - 7, y), (x + 7, y)], width=3)
    a.rect("g", [cx - 26, cy + R - 6, cx + 26, cy + R + 96])          # neck
    a.poly("g", [(cx - 215, 1132), (cx + 215, 1132), (cx + 150, 1058), (cx - 150, 1058)])
    a.rect("o", [cx - 215, 1118, cx + 215, 1132])                     # base stripe
    pts = [(cx + 190, 1100 + 26 * math.sin(i / 9)) for i in range(0, 90, 3)]
    pts = [(cx + 190 + i * 4.4, 1104 + 30 * math.sin(i / 8)) for i in range(80)]
    a.line("g", pts, width=7)                                         # cord
    a.rect("g", [cx + 540, 1064, cx + 596, 1112], radius=8)           # plug
    a.line("g", [(cx + 596, 1078), (cx + 632, 1078)], width=7)
    a.line("g", [(cx + 596, 1098), (cx + 632, 1098)], width=7)
    return a

def spot_machines():
    a = Art(1200, 900, seed=21)
    a.rect("g", [150, 110, 1050, 790], d=0.08, radius=36)
    a.rect("g", [150, 110, 1050, 790], width=9, radius=36)
    a.rect("g", [205, 165, 700, 470], width=5, radius=18)             # battery bay
    a.rect("o", [228, 188, 677, 447], d=0.45, radius=12)
    for i in range(4):
        a.rect("g", [268 + i * 108, 188, 276 + i * 108, 447], d=0.55)
    a.rect("g", [740, 165, 995, 400], width=5, radius=18)             # fan housing
    a.circle("g", 867, 282, 92, width=6)
    for i in range(7):
        t = math.radians(i * 51)
        a.line("g", [(867 + 22 * math.cos(t), 282 + 22 * math.sin(t)),
                     (867 + 84 * math.cos(t + 0.55), 282 + 84 * math.sin(t + 0.55))], width=13)
    a.circle("o", 867, 282, 24)
    a.rect("g", [205, 515, 640, 585], width=5)                        # RAM sticks
    a.rect("g", [205, 610, 640, 680], width=5)
    for i in range(8):
        a.rect("g", [228 + i * 52, 530, 262 + i * 52, 570], d=0.7)
        a.rect("g", [228 + i * 52, 625, 262 + i * 52, 665], d=0.7)
    a.rect("g", [690, 450, 995, 735], width=5, radius=14)             # drive
    a.circle("g", 842, 592, 105, width=5); a.circle("g", 842, 592, 34, width=5)
    a.line("g", [(842, 592), (925, 512)], width=10)
    for x, y in [(185, 145), (1015, 145), (185, 755), (1015, 755),
                 (600, 145), (600, 755), (185, 450), (1015, 450)]:    # case screws
        a.circle("g", x, y, 15, width=5)
        a.line("g", [(x - 9, y), (x + 9, y)], width=4)
        a.line("g", [(x, y - 9), (x, y + 9)], width=4)
    a.circle("o", 1015, 145, 44, width=7)                             # the one that matters
    a.line("o", [(1042, 116), (1108, 58)], width=6)
    return a

def spot_night_shift():
    a = Art(1200, 900, seed=32)
    a.rect("g", [0, 0, 1200, 900], d=0.07)
    a.rect("g", [330, 60, 870, 840], d=0, mode="erase")
    a.rect("g", [330, 60, 870, 840], width=10)
    for i in range(8):
        y = 92 + i * 92
        pulled = (i == 5)
        x0 = 356 - (86 if pulled else 0)
        if pulled:
            a.rect("o", [x0, y, 844, y + 72], d=0.5)
            a.rect("g", [x0, y, 844, y + 72], width=6)
        else:
            a.rect("g", [356, y, 844, y + 72], width=5)
        for v in range(9):                                            # vents
            a.line("g", [(386 + v * 26, y + 20), (386 + v * 26, y + 52)], width=6)
        for led in range(3):                                          # status LEDs
            a.circle("o" if (i + led) % 3 else "g", 724 + led * 44, y + 36, 10)
    for i, x in enumerate((392, 470, 548)):                           # cables to floor
        pts = [(x + 34 * math.sin(t / 46 + i), 840 + t) for t in range(0, 58, 4)]
        a.line("o" if i == 1 else "g", pts, width=8)
    a.circle("o", 1056, 152, 46, d=0.85)                              # 3 a.m. moon, one ink
    a.circle("g", 1056, 152, 46, width=5)
    return a

def spot_group_chats():
    a = Art(1200, 900, seed=43)
    a.rect("g", [110, 130, 1090, 770], width=9, radius=20)
    a.rect("g", [110, 130, 1090, 215], d=0.85)
    a.text("g", (150, 146), "PATCH BAY — FLAT 4", size=40, wght=800, tracking=2, mode="erase")
    sockets = []
    for row in range(3):
        for col in range(6):
            x, y = 215 + col * 156, 330 + row * 165
            sockets.append((x, y))
            a.circle("g", x, y, 34, width=7)
            a.circle("g", x, y, 12)
    def cable(p, q, ink, sag):
        pts = []
        for i in range(41):
            t = i / 40
            x = p[0] + (q[0] - p[0]) * t
            y = p[1] + (q[1] - p[1]) * t + sag * math.sin(math.pi * t)
            pts.append((x, y))
        a.line(ink, pts, width=11)
        a.circle(ink, p[0], p[1], 17); a.circle(ink, q[0], q[1], 17)
    cable(sockets[0], sockets[11], "o", 150)
    cable(sockets[2], sockets[13], "g", 120)
    cable(sockets[5], sockets[7], "o", 185)
    cable(sockets[4], sockets[16], "g", 95)
    cable(sockets[9], sockets[15], "o", 130)
    return a

def doc_changelog():
    a = Art(1200, 1500, seed=54)
    a.rect("g", [0, 0, 1200, 1500], d=0.07)
    a.rect("g", [130, 90, 1070, 1410], d=0, mode="erase")
    a.rect("g", [130, 90, 1070, 1410], width=6)
    a.text("g", (190, 150), "CHANGELOG", size=54, wght=850, tracking=4)
    a.rect("o", [190, 228, 1010, 240])
    rows = [("2.4.1", "Fixed the timetable import"),
            ("2.4.0", "Departure board, second platform"),
            ("2.3.9", "Do not paginate the ferry"),
            ("2.3.8", "Reverted 2.3.7"),
            ("2.3.7", "Paginated the ferry"),
            ("2.3.6", "Kettle timer, again"),
            ("2.3.5", "Names are not identifiers"),
            ("2.3.4", "Removed the banner"),
            ("2.3.3", "Added the banner")]
    y = 300
    for i, (ver, note) in enumerate(rows):
        a.text("g", (190, y), ver, size=38, wght=800)
        a.text("g", (370, y + 2), note, size=36, wght=500, fname=VOLL)
        a.line("g", [(190, y + 66), (1010, y + 66)], d=0.35, width=3)
        if i in (0, 3, 6):
            a.line("o", [(1028, y + 6), (1052, y + 30), (1096, y - 18)], width=9)
        y += 112
    a.ellipse("o", [168, 612, 1032, 736], width=8)                    # circled entry
    a.text("g", (190, 1330), "kept by hand since 2019", size=32, wght=500, fname=VOLL)
    return a

def doc_invoice():
    a = Art(1200, 1500, seed=65)
    a.rect("g", [0, 0, 1200, 1500], d=0.07)
    a.rect("g", [130, 90, 1070, 1410], d=0, mode="erase")
    a.rect("g", [130, 90, 1070, 1410], width=6)
    a.text("g", (190, 150), "REPAIR INVOICE", size=52, wght=850, tracking=3)
    a.text("g", (190, 222), "No. 0117 — fan, box, 20 years old", size=34, wght=500, fname=VOLL)
    a.rect("o", [190, 282, 1010, 294])
    items = [("Capacitor, start", "4.20"), ("Bearing oil", "0.60"),
             ("Grille screws × 4", "1.10"), ("Labour, 40 min", "30.00"),
             ("Advice (unsolicited)", "0.00")]
    y = 370
    for name, price in items:
        a.text("g", (190, y), name, size=38, wght=500, fname=VOLL)
        w = a.text_width(price, size=38, wght=700)
        a.text("g", (1010 - w, y), price, size=38, wght=700)
        a.line("g", [(190, y + 62), (1010, y + 62)], d=0.35, width=3)
        y += 108
    a.text("g", (190, y + 20), "TOTAL", size=44, wght=850, tracking=3)
    w = a.text_width("35.90", size=52, wght=850)
    a.text("g", (1010 - w, y + 8), "35.90", size=52, wght=850)
    a.line("g", [(190, y + 96), (1010, y + 96)], width=6)
    a.text("g", (190, 1300), "Warranty: we will look at it again.", size=34, wght=500, fname=VOLL)
    # PAID stamp, drawn on its own layer then rotated into the orange mask
    stamp = Art(560, 240, seed=1)
    stamp.rect("o", [14, 14, 546, 226], width=12, radius=18)
    tw = stamp.text_width("PAID", size=120, wght=900, tracking=10)
    stamp.text("o", ((560 - tw) / 2, 52), "PAID", size=120, wght=900, tracking=10)
    m = Image.fromarray((stamp.masks["o"] * 255).astype(np.uint8))
    m = m.resize((560, 240), Image.LANCZOS).rotate(11, expand=True, resample=Image.BICUBIC)
    full = Image.fromarray((a.masks["o"] * 255).astype(np.uint8)).resize((1200, 1500), Image.LANCZOS)
    full.paste(Image.new("L", m.size, 255), (430, 1010), m.point(lambda v: int(v * 0.92)))
    a.masks["o"] = np.asarray(full.resize((1200 * SS, 1500 * SS), Image.LANCZOS),
                              np.float32) / 255.0
    return a

def spot_specimen():
    a = Art(1200, 900, seed=76)
    size, baseline, x0 = 660, 700, 350
    f = font(VOLL, size, 700)
    probe = Image.new("L", (size * SS, size * SS), 0)
    ImageDraw.Draw(probe).text((0, size * SS * 0.8), "a", font=f, fill=255, anchor="ls")
    ib = probe.getbbox()
    xh = (ib[3] - ib[1]) / SS                 # true ink height = x-height
    ink_w = (ib[2] - ib[0]) / SS
    desc = baseline + 104
    a.text("g", (x0, baseline), "a", size=size, wght=700, fname=VOLL, anchor="ls")
    for y, label in [(baseline - xh, "x-height"), (baseline, "baseline"),
                     (desc, "descender")]:
        x = 120
        while x < 1080:
            a.line("o", [(x, y), (min(x + 34, 1080), y)], width=5)
            x += 54
        a.text("o", (112, y - 48), label, size=30, wght=700, tracking=1)
    stem_x = x0 + ink_w + 150
    a.line("o", [(stem_x, baseline - xh), (stem_x, baseline)], width=5)
    a.line("o", [(stem_x - 20, baseline - xh), (stem_x + 20, baseline - xh)], width=5)
    a.line("o", [(stem_x - 20, baseline), (stem_x + 20, baseline)], width=5)
    a.circle("o", x0 + ink_w * 0.50, baseline - xh * 0.44, xh * 0.30, width=6)
    return a

def spot_kettle():
    a = Art(900, 900, seed=87)
    body = [(300, 330), (600, 330), (655, 720), (245, 720)]
    a.poly("g", body, d=0.28)
    a.poly("g", [(450, 330), (600, 330), (655, 720), (450, 720)], d=0.5, mode="over")
    a.poly("g", body, width=10)
    a.poly("g", [(300, 380), (168, 300), (150, 372), (272, 478)], width=10)   # spout
    a.poly("g", [(300, 380), (168, 300), (150, 372), (272, 478)], d=0.28)
    pts = []
    for i in range(41):
        t = i / 40
        x = (1-t)**3*588 + 3*(1-t)**2*t*806 + 3*(1-t)*t*t*836 + t**3*646
        y = (1-t)**3*348 + 3*(1-t)**2*t*300 + 3*(1-t)*t*t*566 + t**3*612
        pts.append((x, y))
    a.line("g", pts, width=17)                                        # handle
    a.rect("g", [330, 292, 570, 332], radius=10)                      # lid
    a.circle("o", 450, 268, 30)                                       # knob
    a.rect("g", [225, 720, 675, 756])                                 # base
    a.rect("o", [225, 720, 675, 734])
    for i, x in enumerate((180, 240)):                                # steam
        pts = [(x + 26 * math.sin(t / 34 + i * 2), 268 - t) for t in range(0, 190, 5)]
        a.line("o", pts, width=9)
    a.line("g", [(120, 756), (780, 756)], width=6)
    return a

def spot_cups():
    a = Art(1200, 800, seed=98)
    a.line("g", [(90, 640), (1110, 640)], width=7)
    for i in range(5):
        x = 150 + i * 205
        cup = [(x, 330), (x + 150, 330), (x + 128, 640), (x + 22, 640)]
        if i == 3:
            a.poly("o", cup, d=0.9)
        else:
            a.poly("g", cup, d=0.16)
        a.poly("g", cup, width=8)
        a.rect("g", [x - 8, 296, x + 158, 332], radius=8)             # lid
        a.line("g", [(x + 96, 296), (x + 140, 168)], width=13)        # straw
        a.circle("o", x + 75, 478, 27, width=7, mode="erase") if i == 3 else a.circle("g", x + 75, 478, 27, width=6)
    return a

def spot_envelope():
    a = Art(1200, 800, seed=109)
    a.rect("g", [130, 150, 1070, 680], d=0.06)
    a.rect("g", [130, 150, 1070, 680], width=9)
    a.line("g", [(130, 150), (600, 470), (1070, 150)], width=7)       # flap
    a.rect("g", [878, 190, 1030, 362], d=0, mode="erase")
    a.rect("o", [884, 196, 1024, 356], d=0.85)                        # stamp
    for x in range(884, 1025, 20):
        a.circle("o", x, 196, 7, mode="erase"); a.circle("o", x, 356, 7, mode="erase")
    for y in range(196, 357, 20):
        a.circle("o", 884, y, 7, mode="erase"); a.circle("o", 1024, y, 7, mode="erase")
    a.circle("o", 954, 276, 42, d=0, mode="erase")
    a.circle("g", 954, 276, 42, width=6)
    for r in (58, 84):                                                # postmark
        a.circle("g", 838, 250, r, width=5)
    for i in range(3):
        pts = [(700 + t * 3, 214 + i * 34 + 9 * math.sin(t / 3.2)) for t in range(46)]
        a.line("g", pts, d=0.75, width=6)
    for i, w in enumerate((430, 520, 360)):                           # address rules
        a.line("g", [(230, 520 + i * 52), (230 + w, 520 + i * 52)], d=0.55, width=5)
    return a

def spot_abacus():
    a = Art(900, 900, seed=120)
    a.rect("g", [120, 150, 780, 760], width=14, radius=16)
    counts = [7, 3, 9, 1, 5]
    for row, n in enumerate(counts):
        y = 250 + row * 112
        a.line("g", [(140, y), (760, y)], d=0.6, width=5)
        for i in range(10):
            x = 205 + i * 56 + (64 if i >= n else 0)
            if x > 745: continue
            ink = "o" if i < n else "g"
            a.ellipse(ink, [x - 24, y - 34, x + 24, y + 34], d=0.92 if i < n else 0.22)
            a.ellipse("g", [x - 24, y - 34, x + 24, y + 34], width=4)
    return a

def spot_pencil():
    a = Art(1200, 700, seed=131)
    a.line("g", [(120, 560), (1080, 560)], d=0.4, width=4)
    body = [(240, 470), (880, 190), (930, 300), (300, 580)]
    a.poly("o", body, d=0.8)
    a.poly("g", body, width=8)
    a.poly("g", [(880, 190), (1010, 150), (930, 300)], d=0.25)        # sharpened wood
    a.poly("g", [(880, 190), (1010, 150), (930, 300)], width=8)
    a.poly("g", [(962, 168), (1010, 150), (982, 232)])                # lead
    a.poly("g", [(240, 470), (300, 580), (232, 606), (176, 498)])     # ferrule
    a.poly("g", [(176, 498), (232, 606), (168, 632), (116, 528)], d=0.45)  # eraser
    a.poly("g", [(176, 498), (232, 606), (168, 632), (116, 528)], width=8)
    pts = [(300 + t * 7.4, 616 + 12 * math.sin(t / 4)) for t in range(72)]
    a.line("g", pts, width=6)                                         # the line it drew
    return a

ART = [
    ("cover-fan.webp", cover_fan),
    ("spot-machines.webp", spot_machines),
    ("spot-night-shift.webp", spot_night_shift),
    ("spot-group-chats.webp", spot_group_chats),
    ("doc-changelog.webp", doc_changelog),
    ("doc-invoice.webp", doc_invoice),
    ("spot-specimen.webp", spot_specimen),
    ("spot-kettle.webp", spot_kettle),
    ("spot-cups.webp", spot_cups),
    ("spot-envelope.webp", spot_envelope),
    ("spot-abacus.webp", spot_abacus),
    ("spot-pencil.webp", spot_pencil),
]

# ---------------------------------------------------------------- OG cards
def og_card(name, kicker, title_lines, foot, art_img=None):
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    dr = ImageDraw.Draw(img)
    if art_img is not None:
        thumb = art_img.copy()
        thumb.thumbnail((520, 630))
        img.paste(thumb, (W - thumb.width, (H - thumb.height) // 2))
        dr = ImageDraw.Draw(img)
    def F(fname, size, wght):
        f = ImageFont.truetype(find_font(fname, FONTS_DIR), size)
        try: f.set_variation_by_axes([wght])
        except Exception: pass
        return f
    dr.text((64, 52), "Slow Circuit", font=F(FRANK, 54, 850), fill=GREEN)
    dr.rectangle([64, 132, 560, 142], fill=ORANGE)
    dr.text((64, 168), kicker.upper(), font=F(FRANK, 27, 700), fill=ORANGE)
    y = 222
    for line in title_lines:
        dr.text((64, y), line, font=F(FRANK, 62, 800), fill=(24, 28, 25))
        y += 74
    dr.text((64, 548), foot, font=F(VOLL, 30, 500), fill=GREEN)
    img = img.quantize(colors=160, method=Image.MEDIANCUT)
    path = os.path.join(ROOT, "og", name)
    img.save(path, "PNG", optimize=True)
    print(f"  og/{name:36s} {os.path.getsize(path)//1024}KB")

def main():
    global FONTS_DIR
    ap = argparse.ArgumentParser()
    ap.add_argument("--fonts", default=None)
    ap.add_argument("--sheet", default=None, help="write contact sheet PNG here")
    ap.add_argument("--only", default=None, help="comma-separated art names to rebuild")
    args = ap.parse_args()
    FONTS_DIR = args.fonts
    os.makedirs(os.path.join(ROOT, "assets", "riso"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "og"), exist_ok=True)
    print("riso passes:")
    imgs = {}
    only = set(args.only.split(",")) if args.only else None
    for name, fn in ART:
        if only and name not in only:
            imgs[name] = Image.open(os.path.join(ROOT, "assets", "riso", name))
            continue
        imgs[name] = save(fn(), name)
    print("og cards:")
    og_card("issue-14.png", "No. 14 · Winter 2026",
            ["The Keeping", "Issue"], "A quarterly about maintenance and repair",
            imgs["cover-fan.webp"])
    og_card("machines-we-refuse-to-replace.png", "Features",
            ["The Machines We", "Refuse to Replace"], "June Okafor",
            imgs["spot-machines.webp"])
    og_card("night-shift-data-centre.png", "Features",
            ["The Night Shift at", "the Data Centre"], "Ruth Calder",
            imgs["spot-night-shift.webp"])
    og_card("group-chats-ate-the-forum.png", "Features",
            ["Group Chats Ate", "the Forum"], "June Okafor",
            imgs["spot-group-chats.webp"])
    og_card("field-guide-to-boring-software.png", "Annotation",
            ["A Field Guide to", "Boring Software"], "Tomas Lindqvist",
            imgs["doc-changelog.webp"])
    og_card("typefaces-are-interfaces.png", "Specimen",
            ["Typefaces Are", "Interfaces Too"], "Ellis Vane",
            imgs["spot-specimen.webp"])
    og_card("what-the-model-cannot-taste.png", "Polemic",
            ["What the Model", "Cannot Taste"], "Ruth Calder",
            imgs["spot-cups.webp"])
    og_card("contributors.png", "Contributors & colophon",
            ["Who made", "this issue"], "Slow Circuit No. 14",
            imgs["spot-pencil.webp"])
    og_card("archive.png", "Archive",
            ["Back issues,", "No. 9–14"], "Slow Circuit",
            imgs["spot-abacus.webp"])
    if args.sheet:
        cols, tw = 3, 560
        rows = math.ceil(len(imgs) / cols)
        sheet = Image.new("RGB", (cols * tw, rows * 470), PAPER)
        for i, (name, im) in enumerate(imgs.items()):
            t = im.copy(); t.thumbnail((tw - 24, 400))
            x, y = (i % cols) * tw + 12, (i // cols) * 470 + 12
            sheet.paste(t, (x, y))
            ImageDraw.Draw(sheet).text((x + 4, y + 408), name, fill=(24, 28, 25))
        sheet.save(args.sheet)
        print("sheet:", args.sheet)

if __name__ == "__main__":
    main()
