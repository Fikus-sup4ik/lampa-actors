"""Генерує аватар бота: assets/bot-avatar.jpg (640x640, JPG — вимога setMyProfilePhoto)."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

S = 1280  # малюємо в 2x і зменшуємо — згладжування
OUT = Path(__file__).with_name('bot-avatar.jpg')


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# фон: діагональний градієнт індиго → пурпур → малиновий
c1, c2, c3 = (20, 16, 52), (88, 28, 135), (196, 32, 96)
bg = Image.new('RGB', (S, S))
px = bg.load()
for y in range(S):
    for x in range(S):
        t = (x * 0.35 + y * 0.65) / S
        px[x, y] = lerp(c1, c2, t / 0.6) if t < 0.6 else lerp(c2, c3, (t - 0.6) / 0.4)

# прожектор зверху
light = Image.new('L', (S, S), 0)
ImageDraw.Draw(light).polygon([(S * 0.42, -40), (S * 0.58, -40), (S * 0.86, S * 0.95), (S * 0.14, S * 0.95)], fill=70)
light = light.filter(ImageFilter.GaussianBlur(90))
bg = Image.composite(Image.new('RGB', (S, S), (255, 236, 200)), bg, light)

glow = Image.new('L', (S, S), 0)
ImageDraw.Draw(glow).ellipse([S * 0.22, S * 0.2, S * 0.78, S * 0.78], fill=45)
glow = glow.filter(ImageFilter.GaussianBlur(140))
bg = Image.composite(Image.new('RGB', (S, S), (255, 255, 255)), bg, glow)

# силует актора (голова + плечі)
fig = Image.new('L', (S, S), 0)
d = ImageDraw.Draw(fig)
cx = S * 0.47
d.ellipse([cx - 150, 330, cx + 150, 630], fill=255)                 # голова
d.ellipse([cx - 330, 690, cx + 330, 1350], fill=255)               # плечі — верх еліпса
d.rectangle([cx - 400, 1000, cx + 400, 1400], fill=0)              # рівний зріз знизу
fig = fig.filter(ImageFilter.GaussianBlur(1.5))

shadow = fig.filter(ImageFilter.GaussianBlur(28))
bg = Image.composite(Image.new('RGB', (S, S), (10, 6, 30)), bg, shadow.point(lambda v: v * 0.55))
bg = Image.composite(Image.new('RGB', (S, S), (250, 248, 255)), bg, fig)


def star(cx, cy, r_out, r_in, rot=-90):
    pts = []
    for i in range(10):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot + i * 36)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


# золота зірка-бейдж
sx, sy = S * 0.735, S * 0.34
sglow = Image.new('L', (S, S), 0)
ImageDraw.Draw(sglow).ellipse([sx - 230, sy - 230, sx + 230, sy + 230], fill=150)
sglow = sglow.filter(ImageFilter.GaussianBlur(70))
bg = Image.composite(Image.new('RGB', (S, S), (255, 200, 60)), bg, sglow)

st = Image.new('L', (S, S), 0)
ImageDraw.Draw(st).polygon(star(sx, sy, 185, 78), fill=255)
gold = Image.new('RGB', (S, S))
gp = gold.load()
for y in range(int(sy - 200), int(sy + 200)):
    for x in range(int(sx - 200), int(sx + 200)):
        gp[x, y] = lerp((255, 226, 92), (245, 158, 11), (y - (sy - 200)) / 400)
outline = Image.new('L', (S, S), 0)
ImageDraw.Draw(outline).polygon(star(sx, sy, 205, 90), fill=255)
bg = Image.composite(Image.new('RGB', (S, S), (40, 14, 70)), bg, outline)
bg = Image.composite(gold, bg, st)

img = bg.resize((640, 640), Image.LANCZOS)
img.save(OUT, 'JPEG', quality=92)
print('saved', OUT, img.size)
