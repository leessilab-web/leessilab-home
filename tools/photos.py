"""홈 화면 사진: 창을 자르지 않고 통째로, 두께·기울기·그림자를 준 '벽에 건 작품'으로 만든다. python tools/photos.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'assets/studio'
BASE = ROOT.parent; SRC = BASE / '홈페이지-기획/사진/원본'; WS = BASE / 'white-system'
PANEL, PAPER = (0xC1, 0xBD, 0xBA), (0xDA, 0xD9, 0xD5)
def load(n): return Image.open(SRC / n).convert('RGB')

def wall(size, color):  # 왼쪽 위에서 빛이 드는 벽
    w, h = size; y, x = np.mgrid[0:h, 0:w]
    light = 1.07 - .15 * ((x / w) * .5 + (y / h) * .7)
    a = np.array(color, np.float32) * light[..., None] + np.random.default_rng(1).normal(0, .7, (h, w))[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def coeffs(dst, src):
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return np.linalg.solve(A, b)

def slab(c, win, cx, cy, width, yaw=0.0, pitch=0.0, thick=14, lift=1.0):
    """win 을 두께 있는 판으로 (cx, cy) 에 width 너비로 건다. yaw·pitch 는 도."""
    w, h = win.size; s = width / w; S = 2  # 2배로 그려 줄여 계단을 없앤다
    ya, pa = np.radians(yaw), np.radians(pitch); f = max(w, h) * s * 2.6
    def proj(px, py, pz):
        x, y, z = (px - w / 2) * s, (py - h / 2) * s, pz
        x, z = x * np.cos(ya) + z * np.sin(ya), -x * np.sin(ya) + z * np.cos(ya)
        y, z = y * np.cos(pa) - z * np.sin(pa), y * np.sin(pa) + z * np.cos(pa)
        k = f / (f + z); return ((cx + x * k) * S, (cy + y * k) * S)
    big = (c.width * S, c.height * S)
    corners = [(0, 0), (w, 0), (w, h), (0, h)]
    front = [proj(px, py, 0) for px, py in corners]; back = [proj(px, py, thick) for px, py in corners]
    for dx, dy, blur, a in [(46, 70, 52, .30), (14, 20, 14, .24), (3, 5, 3, .30)]:  # 넓은 그늘, 가까운 그늘, 닿은 선
        m = Image.new('L', c.size, 0)
        ImageDraw.Draw(m).polygon([(x / S + dx * lift, y / S + dy * lift) for x, y in back], fill=int(255 * a))
        c.paste((28, 26, 24), (0, 0), m.filter(ImageFilter.GaussianBlur(blur * lift)))
    layer = Image.new('RGBA', big, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for i, col in enumerate([(232, 229, 224), (104, 101, 97), (86, 83, 80), (214, 211, 206)]):  # 옆면: 위·오른쪽·아래·왼쪽
        j = (i + 1) % 4; d.polygon([front[i], front[j], back[j], back[i]], fill=col + (255,))
    face = win.convert('RGBA').transform(big, Image.PERSPECTIVE, coeffs(front, corners), Image.BICUBIC)
    mask = Image.new('L', big, 0); ImageDraw.Draw(mask).polygon(front, fill=255)
    layer.paste(face, (0, 0), mask)
    small = layer.resize(c.size, Image.LANCZOS); c.paste(small, (0, 0), small)
    return c

def save(im, name, widths=(1600, 960)):
    for w in widths:
        w2 = min(w, im.width); r = im.resize((w2, round(im.height * w2 / im.width)), Image.LANCZOS)
        r.save(OUT / f'{name}-{w}.webp', quality=88, method=6); print(name, w, r.size, (OUT / f'{name}-{w}.webp').stat().st_size // 1024, 'KB')

files_i, files_l, snd, keys, notice = load('files2.png'), load('files0.png'), load('set1.png'), load('set0.png'), load('set4.png')
# 첫 화면: 뒤에 목록 창, 앞에 아이콘 창
c = wall((2400, 1230), PANEL)
slab(c, files_l, 850, 530, 1220, yaw=16, pitch=3, lift=.8)
slab(c, files_i, 1420, 660, 1380, yaw=-9, pitch=2, lift=1.3)
save(c, 'hero')
c = wall((1200, 900), PANEL); slab(c, files_l, 500, 320, 850, yaw=12, pitch=3, lift=.6); slab(c, files_i, 670, 560, 930, yaw=-8, pitch=2, lift=.9); save(c, 'hero-m', (960,))
# 창 하나씩
for name, win, yaw, col in [('sound', snd, 11, PAPER), ('keys', keys, -10, PAPER), ('notice', notice, 10, PAPER)]:
    c = wall((1760, 1200), col); slab(c, win, 880, 588, 1330, yaw=yaw, pitch=3); save(c, name)
    c = wall((1200, 998), col); slab(c, win, 600, 490, 1070, yaw=yaw * .5, pitch=2, lift=.8); save(c, name + '-m', (960,))
# 수납(4:5): 목록 창과 아이콘 창을 통째로 겹쳐 건다
c = wall((1200, 1500), PAPER)
slab(c, files_i, 540, 460, 920, yaw=17, pitch=4)
slab(c, files_l, 660, 1010, 1000, yaw=-12, pitch=3, lift=1.2)
save(c, 'list', (960,))
# 조작 확대: '언제, 얼마나 크게' 묶음 하나를 테두리째 꺼내 띄운다
c = wall((1200, 420), PANEL); slab(c, keys.crop((346, 604, 1420, 842)), 600, 205, 1040, yaw=8, pitch=8, thick=22, lift=.7); save(c, 'keys-zoom', (960,))
# 남색: 불러오는 화면을 판 하나로, 회색 벽에
boot = Image.open(WS / 'docs/부팅화면.png').convert('RGB')  # 위아래 두 장이 붙은 그림: 아래만
c = wall((960, 1200), PANEL); slab(c, boot.crop((352, 730, 928, 1450)), 480, 590, 700, yaw=-12, pitch=3, thick=24); save(c, 'loading', (960,))
# 아이콘: 하나씩 살짝 떠 있게
names = 'system folder folder_open disk trash trash_full document terminal gear display keyboard speaker clock mail calendar camera music search printer calc'.split()
c = wall((1120, 920), PAPER)
for i, n in enumerate(names):
    ic = Image.open(WS / f'app/art/out/{n}.ico'); ic.size = (64, 64); ic = ic.convert('RGBA').resize((128, 128), Image.NEAREST)
    x, y = 60 + i % 5 * 218, 68 + i // 5 * 219
    sh = Image.new('L', c.size, 0); sh.paste(ic.getchannel('A').point(lambda a: a * 90 // 255), (x + 10, y + 16))
    c.paste((28, 26, 24), (0, 0), sh.filter(ImageFilter.GaussianBlur(9))); c.paste(ic, (x, y), ic)
save(c, 'icons', (960,))
