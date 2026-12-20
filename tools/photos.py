"""홈 화면 사진 만들기: 원본(2배) 화면을 판·종이색 바탕에 올려 webp 1600·960 으로 낸다. python tools/photos.py"""
from PIL import Image
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'assets/studio'
BASE = ROOT.parent; SRC = BASE / '홈페이지-기획/사진/원본'; WS = BASE / 'white-system'
PANEL, PAPER = (0xC1, 0xBD, 0xBA), (0xDA, 0xD9, 0xD5)
def load(n): return Image.open(SRC / n).convert('RGB')
def mat(win, size, bg):
    c = Image.new('RGB', size, bg); c.paste(win, ((size[0] - win.width) // 2, (size[1] - win.height) // 2)); return c
def save(im, name, widths=(1600, 960)):
    for w in widths:
        w2 = min(w, im.width); r = im.resize((w2, round(im.height * w2 / im.width)), Image.LANCZOS)
        r.save(OUT / f'{name}-{w}.webp', quality=86, method=6); print(name, w, r.size, (OUT / f'{name}-{w}.webp').stat().st_size // 1024, 'KB')
f2 = load('files2.png')
save(mat(f2, (2400, 1230), PANEL), 'hero')
save(f2.crop((340, 60, 1380, 840)), 'hero-m', (960,))                      # 휴대폰: 아이콘 쪽 확대
save(mat(load('set1.png'), (1760, 1200), PAPER), 'sound')
save(load('set1.png').crop((330, 0, 1440, 923)), 'sound-m', (960,))
boot = Image.open(WS / 'docs/부팅화면.png').convert('RGB')                 # 위아래 두 장이 붙은 그림: 아래(불러오는 화면)만
save(boot.crop((352, 730, 928, 1450)), 'loading', (960,))
save(load('files0.png').crop((0, 0, 806, 1008)), 'list', (960,))          # 4:5, 고른 줄(주황)이 보인다
k = load('set0.png')
save(mat(k, (1760, 1200), PAPER), 'keys')
save(k.crop((330, 0, 1440, 923)), 'keys-m', (960,))
save(k.crop((950, 702, 1398, 766)).resize((1344, 192), Image.LANCZOS), 'keys-zoom', (960,))
save(mat(load('set4.png'), (1760, 1200), PAPER), 'notice')
save(load('set4.png').crop((330, 0, 1440, 923)), 'notice-m', (960,))
names = 'system folder folder_open disk trash trash_full document terminal gear display keyboard speaker clock mail calendar camera music search printer calc'.split()
c = Image.new('RGB', (1120, 920), PAPER)
for i, n in enumerate(names):
    p = WS / f'app/art/out/{n}.ico'
    if not p.exists(): print('없음', n); continue
    ic = Image.open(p); ic.size = (64, 64); ic = ic.convert('RGBA').resize((128, 128), Image.NEAREST)
    c.paste(ic, (60 + i % 5 * 218, 68 + i // 5 * 219), ic)
save(c, 'icons', (960,))
