"""Professional-network artwork for the KeepExpert landing.

Composes the collection's AI-generated fictional portraits into network images
(no third-party photos). Text stays in HTML, so images carry no lettering.
Output: expert/assets/network/*.webp
"""
from pathlib import Path
import base64, io, json, math, re, random
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
DEMOS = ROOT / 'expert' / 'demos'
OUT = ROOT / 'expert' / 'assets' / 'network'
S = 2  # supersampling
INK, NIGHT, INDIGO, SKY, GLOW, DAWN = '#141A2E', '#0E1226', '#23306B', '#4A5BB0', '#B4BEF0', '#F2A541'
PEOPLE = {p['slug']: p for p in json.loads((DEMOS / 'profiles.json').read_text(encoding='utf-8'))}


def rgb(h, a=255):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def portrait(slug):
    s = (DEMOS / slug / 'portrait.svg').read_text(encoding='utf-8')
    data = re.search(r'base64,([^"]+)', s).group(1)
    return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')


def disc(slug, d, ring, ring_w):
    im = portrait(slug)
    w, h = im.size
    side = min(w, int(h * .62))
    top = int(h * .06)
    im = im.crop(((w - side) // 2, top, (w + side) // 2, top + side)).resize((d, d), Image.LANCZOS)
    full = d + ring_w * 2
    out = Image.new('RGBA', (full, full), (0, 0, 0, 0))
    dr = ImageDraw.Draw(out)
    dr.ellipse((0, 0, full - 1, full - 1), fill=rgb(ring))
    mask = Image.new('L', (d, d), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, d - 1, d - 1), fill=255)
    out.paste(im, (ring_w, ring_w), mask)
    return out


def gradient(w, h, stops, center=(.75, .2)):
    """Radial gradient through colour stops [(pos, hex)]."""
    small = Image.new('RGB', (w // 8, h // 8))
    px = small.load()
    cx, cy = center[0] * small.width, center[1] * small.height
    maxd = math.hypot(max(cx, small.width - cx), max(cy, small.height - cy))
    for y in range(small.height):
        for x in range(small.width):
            t = math.hypot(x - cx, y - cy) / maxd
            for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
                if t <= p1:
                    k = (t - p0) / (p1 - p0 or 1); a, b = rgb(c0), rgb(c1)
                    px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3)); break
            else:
                px[x, y] = rgb(stops[-1][1])[:3]
    return small.resize((w, h), Image.BICUBIC).convert('RGBA')


def curve(dr, a, b, bend, fill, width, dash=0):
    (x0, y0), (x1, y1) = a, b
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -(y1 - y0), x1 - x0
    cx, cy = mx + nx * bend, my + ny * bend
    pts = [((1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1)
           for t in [i / 80 for i in range(81)]]
    if dash:
        for i in range(0, 80, 2):
            dr.line(pts[i:i + 2], fill=fill, width=width)
    else:
        dr.line(pts, fill=fill, width=width, joint='curve')
    return pts


def glow_dot(layer, xy, r, color):
    g = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((xy[0] - r * 3, xy[1] - r * 3, xy[0] + r * 3, xy[1] + r * 3), fill=rgb(color, 90))
    layer.alpha_composite(g.filter(ImageFilter.GaussianBlur(r * 1.6)))
    ImageDraw.Draw(layer).ellipse((xy[0] - r, xy[1] - r, xy[0] + r, xy[1] + r), fill=rgb(color))


def keep_arch(dr, cx, cy, size, color, width):
    # Keep121 master arch: M12 40V22a12 12 0 0 1 24 0v18 on a 48 grid
    k = size / 48
    x = lambda v: cx + (v - 24) * k
    y = lambda v: cy + (v - 28) * k
    dr.line([(x(12), y(40)), (x(12), y(22))], fill=color, width=width)
    dr.line([(x(36), y(22)), (x(36), y(40))], fill=color, width=width)
    dr.arc((x(12), y(10), x(36), y(34)), 180, 360, fill=color, width=width)
    for px, py in [(x(12), y(40)), (x(36), y(40))]:
        dr.ellipse((px - width / 2, py - width / 2, px + width / 2, py + width / 2), fill=color)


def save(img, name, w, h):
    OUT.mkdir(parents=True, exist_ok=True)
    img.convert('RGB').resize((w, h), Image.LANCZOS).save(OUT / f'{name}.webp', 'WEBP', quality=84, method=6)


def network_map():
    W, H = 1600 * S, 900 * S
    img = gradient(W, H, [(0, '#2d3c8c'), (.45, '#1B2347'), (1, NIGHT)], (.5, .45))
    rnd = random.Random(121)
    stars = ImageDraw.Draw(img)
    for _ in range(260):
        x, y, r = rnd.randrange(W), rnd.randrange(H), rnd.choice([1, 1, 2, 2, 3]) * S
        stars.ellipse((x - r, y - r, x + r, y + r), fill=rgb(GLOW, rnd.randrange(40, 120)))
    hub = (W / 2, H / 2)
    inner = ['academic', 'executive', 'founder', 'creative', 'mentor']
    outer = ['author', 'educator', 'tech', 'health', 'professional', 'next-chapter', 'portfolio']
    nodes = {}
    for ring, slugs, rx, ry, off in [(0, inner, 330, 200, -90), (1, outer, 640, 315, -64)]:
        for i, slug in enumerate(slugs):
            a = math.radians(off + i * 360 / len(slugs))
            nodes[slug] = (hub[0] + math.cos(a) * rx * S, hub[1] + math.sin(a) * ry * S, ring)
    lines = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(lines)
    for slug, (x, y, ring) in nodes.items():
        curve(dl, hub, (x, y), .08 if ring else -.06, rgb(GLOW, 70), 2 * S)
    links = [('academic', 'founder'), ('founder', 'tech'), ('executive', 'professional'), ('mentor', 'portfolio'),
             ('academic', 'health'), ('creative', 'author'), ('educator', 'mentor'), ('executive', 'next-chapter'),
             ('tech', 'creative'), ('health', 'professional')]
    mids = []
    for a, b in links:
        pa, pb = nodes[a][:2], nodes[b][:2]
        pts = curve(dl, pa, pb, .18, rgb(DAWN, 150), 3 * S)
        mids.append(pts[40])
    img.alpha_composite(lines.filter(ImageFilter.GaussianBlur(.6 * S)))
    for m in mids:
        glow_dot(img, m, 6 * S, DAWN)
    # hub
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((hub[0] - 150 * S, hub[1] - 150 * S, hub[0] + 150 * S, hub[1] + 150 * S), fill=rgb('#4A5BB0', 120))
    img.alpha_composite(g.filter(ImageFilter.GaussianBlur(50 * S)))
    d = ImageDraw.Draw(img)
    r = 84 * S
    d.ellipse((hub[0] - r, hub[1] - r, hub[0] + r, hub[1] + r), fill=rgb('#ffffff'), outline=rgb(GLOW), width=4 * S)
    keep_arch(d, hub[0], hub[1], 104 * S, rgb(INDIGO), 9 * S)
    d.ellipse((hub[0] + 34 * S, hub[1] + 20 * S, hub[0] + 48 * S, hub[1] + 34 * S), fill=rgb(DAWN))
    for slug, (x, y, ring) in nodes.items():
        size = (128 if ring == 0 else 108) * S
        p = disc(slug, size, PEOPLE[slug]['theme'][2], 5 * S)
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((x - size / 2 - 8 * S, y - size / 2 + 6 * S, x + size / 2 + 8 * S, y + size / 2 + 20 * S), fill=(0, 0, 0, 120))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14 * S)))
        img.alpha_composite(p, (int(x - p.width / 2), int(y - p.height / 2)))
    save(img, 'network-map', 1600, 900)
    return {k: [round(v[0] / W * 100, 2), round(v[1] / H * 100, 2)] for k, v in nodes.items()}


def scene(name, slugs, bg, accent):
    W, H = 1200 * S, 760 * S
    img = gradient(W, H, [(0, '#ffffff'), (.55, bg), (1, '#dfe4f2')], (.5, .35))
    bgl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(bgl)
    rnd = random.Random(name)
    # faint background network
    pts = [(rnd.randrange(W), rnd.randrange(H)) for _ in range(34)]
    for i, a in enumerate(pts):
        for b in pts[i + 1:]:
            if math.dist(a, b) < 230 * S:
                d.line([a, b], fill=rgb(SKY, 40), width=2 * S)
    for p in pts:
        d.ellipse((p[0] - 5 * S, p[1] - 5 * S, p[0] + 5 * S, p[1] + 5 * S), fill=rgb(SKY, 80))
    img.alpha_composite(bgl)
    n = len(slugs)
    big = {2: 250, 3: 196, 4: 158}[n] * S
    xs = [W * (.17 + .66 * i / (n - 1)) for i in range(n)]
    ys = [H * (.43 + (.10 if i % 2 else 0)) for i in range(n)]
    centers = list(zip(xs, ys))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(lay)
    mids = []
    for i in range(n - 1):
        pts_ = curve(dl, centers[i], centers[i + 1], -.28, rgb(accent, 255), 5 * S, dash=1)
        mids.append(pts_[40])
    if n >= 3:
        pts_ = curve(dl, centers[0], centers[-1], -.2, rgb(INDIGO, 150), 3 * S, dash=1)
        mids.append(pts_[40])
    img.alpha_composite(lay)
    for (x, y), slug in zip(centers, slugs):
        p = disc(slug, big, '#ffffff', 9 * S)
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((x - big / 2, y - big / 2 + 22 * S, x + big / 2, y + big / 2 + 34 * S), fill=rgb(INK, 70))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22 * S)))
        img.alpha_composite(p, (int(x - p.width / 2), int(y - p.height / 2)))
        cw, ch = big * 1.05, 92 * S  # mini profile card
        cx0, cy0 = x - cw / 2, y + big / 2 + 26 * S
        card = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle((cx0, cy0 + 8 * S, cx0 + cw, cy0 + ch + 8 * S), 18 * S, fill=rgb(INK, 40))
        card = card.filter(ImageFilter.GaussianBlur(10 * S))
        img.alpha_composite(card)
        cd = ImageDraw.Draw(img)
        cd.rounded_rectangle((cx0, cy0, cx0 + cw, cy0 + ch), 18 * S, fill=rgb('#ffffff'))
        th = PEOPLE[slug]['theme']
        cd.rounded_rectangle((cx0 + 18 * S, cy0 + 20 * S, cx0 + cw * .55, cy0 + 34 * S), 7 * S, fill=rgb(th[0]))
        cd.rounded_rectangle((cx0 + 18 * S, cy0 + 46 * S, cx0 + cw - 18 * S, cy0 + 56 * S), 5 * S, fill=rgb('#D8DEEA'))
        cd.rounded_rectangle((cx0 + 18 * S, cy0 + 64 * S, cx0 + cw * .7, cy0 + 74 * S), 5 * S, fill=rgb('#E6E9F4'))
        cd.ellipse((cx0 + cw - 40 * S, cy0 + 16 * S, cx0 + cw - 18 * S, cy0 + 38 * S), fill=rgb(th[2]))
        tr = 20 * S  # theme badge
        bx, by = x + big * .33, y + big * .33
        ImageDraw.Draw(img).ellipse((bx - tr, by - tr, bx + tr, by + tr), fill=rgb(PEOPLE[slug]['theme'][0]), outline=rgb('#ffffff'), width=4 * S)
    for m in mids:
        glow_dot(img, m, 12 * S, accent)
        ImageDraw.Draw(img).ellipse((m[0] - 5 * S, m[1] - 5 * S, m[0] + 5 * S, m[1] + 5 * S), fill=rgb('#ffffff'))
    save(img, name, 1200, 760)


SCENES = [
    ('connect-research', ['academic', 'founder', 'health'], '#e7ecf8', DAWN),
    ('connect-advisory', ['executive', 'tech', 'professional'], '#e9ebf6', '#4A5BB0'),
    ('connect-mentoring', ['next-chapter', 'mentor', 'educator', 'portfolio'], '#f3ece2', DAWN),
]

if __name__ == '__main__':
    pos = network_map()
    for args in SCENES:
        scene(*args)
    (OUT / 'network.json').write_text(json.dumps({'note': 'AI 생성 가상 인물 초상을 합성한 자체 제작 네트워크 이미지', 'map': pos}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('network art written to', OUT)
