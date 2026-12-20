"""WS-02 화면의 재료를 원본에서 꺼낸다: 아이콘 모음, 커서, 글자 그림, 글꼴(쓰는 글자만). python tools/ws02.py"""
import json, re, struct, subprocess, sys, io
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; A = ROOT.parent / 'white-system/app'; OUT = ROOT / 'assets/ws02'; OUT.mkdir(exist_ok=True)
SIZES = [16, 20, 24, 32, 40, 48, 64]
rc = dict((int(i), n) for i, n in re.findall(r'(\d+) ICON "out/(\w+)\.ico"', (A / 'art/art.rc').read_text('utf-8')))
names = sorted(p.stem for p in (A / 'art/out').glob('*.ico')); assert len(names) == 84
def ico(n, z):
    i = Image.open(A / f'art/out/{n}.ico'); i.size = (z, z); return i.convert('RGBA')
sheet = Image.new('RGBA', (64 * len(names), sum(SIZES))); y = 0
for z in SIZES:
    for k, n in enumerate(names): sheet.paste(ico(n, z), (k * 64, y))
    y += z
sheet.save(OUT / 'icons.webp', lossless=True, method=6, quality=100)
cur = {}
for p in sorted((A / 'art/out').glob('*.cur')):  # 32·64 픽셀 그림과 가리키는 점. 바깥의 검은 바탕은 투명이다
    b = p.read_bytes(); n = struct.unpack('<H', b[4:6])[0]
    for i in range(n):
        w, _, _, _, hx, hy, size, off = struct.unpack('<BBBBHHII', b[6 + i * 16:22 + i * 16])
        if w not in (32, 64, 128): continue
        d = b[off:off + size]
        if d[:4] == b'\x89PNG': im = Image.open(io.BytesIO(d)).convert('RGBA')
        else:
            hs, W, H = struct.unpack('<Iii', d[:12]); bpp = struct.unpack('<H', d[14:16])[0]; H //= 2; assert bpp == 32, (p.name, bpp)
            im = Image.frombytes('RGBA', (W, H), d[hs:hs + W * H * 4], 'raw', 'BGRA').transpose(Image.FLIP_TOP_BOTTOM)
            if im.getchannel('A').getextrema()[1] == 0: raise SystemExit(p.name + ' 투명도 없음')
        im.save(OUT / f'{p.stem}-{w}.png', optimize=True)
        if w == 32: cur[p.stem[2:]] = [hx, hy]
assert len(cur) == 14
src = (A / 'src/draw.cpp').read_text('utf-8'); art = src[src.index('ART[] = {'):src.index('void Canvas::glyph')]
glyphs = [''.join(re.findall(r'"([.#|]*)"', l)) if False else g for l in art.split('\n')[1:] for g in re.findall(r'"([.#|]+)"', l.split('//')[0])]
kinds = re.search(r'enum \{ (G_MIN[^}]+)\}', (A / 'src/white.h').read_text('utf-8'))[1].replace('G_', '').replace(' ', '').split(','); assert len(kinds) == len(glyphs), (len(kinds), len(glyphs))
(ROOT / 'assets/ws02-data.js').write_text('// tools/ws02.py 가 만든다\nexport const ICONS=' + json.dumps({i: names.index(n) for i, n in rc.items()}) + ',NAMES=' + json.dumps(names) + ',SIZES=' + json.dumps(SIZES) + ',CURSORS=' + json.dumps(cur) + ',GLYPHS=' + json.dumps(dict(zip(kinds, glyphs))) + ';\n', 'utf-8')
# 글꼴: 화면에 나오는 글자만. 고친 글꼴은 원래 이름(Monoplex)을 쓰지 않는다(OFL 의 조건)
from fontTools import subset
from fontTools.ttLib import TTFont
text = ''.join((ROOT / f'assets/{f}').read_text('utf-8') for f in ('ws02.js', 'sound.js')); chars = set(text) | set(map(chr, range(32, 127))) | set('·…')
for face, new in (('Medium', 'WS02 M'), ('Text', 'WS02 T')):
    f = TTFont(A / f'fonts/MonoplexKR-{face}.ttf'); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; o.hinting = True; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars if ord(c) > 31]); s.subset(f)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = new.replace(' ', '-') if r.nameID == 6 else new
    f.flavor = 'woff2'; f.save(OUT / f'ws02-{face[0].lower()}.woff2')
(OUT / 'LICENSE-font.md').write_text((A / 'fonts/LICENSE-Monoplex.md').read_text('utf-8'), 'utf-8')
print({p.name: p.stat().st_size // 1024 for p in OUT.iterdir() if p.suffix in ('.webp', '.woff2')})
