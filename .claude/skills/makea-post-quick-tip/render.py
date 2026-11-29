#!/usr/bin/env python3
"""Post quick tip PhanterAI 1080x1350. Uso: render.py <pasta com post.json>."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SKILL = Path(__file__).resolve().parent
ROOT = SKILL.parents[2]
F = SKILL / "fonts"
SRC = Path(sys.argv[1]).resolve()
OUT = ROOT / "out/phanterai/posts" / SRC.name
POST = json.loads((SRC / "post.json").read_text())
assert len(POST["cartoes"]) == 3 and len(POST["gancho"]) == 2 and len(POST["fecho"]) == 3, "formato: gancho 2, cartoes 3, fecho 3"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONOB = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
W, H, M = 1080, 1350, 80
BG, PINK, WHITE, BODY, GRAY = (8, 8, 13), (222, 64, 200), (255, 255, 255), (205, 202, 222), (150, 150, 175)


def font(n, s):
    f = ImageFont.truetype(str({"t": F / "InterDisplay-ExtraBold.ttf", "b": F / "Inter-Bold.ttf",
                                "r": F / "Inter-Regular.ttf", "i": F / "Lora-Italic.ttf",
                                "m": MONO, "mb": MONOB}[n]), s)
    if n == "i":
        f.set_variation_by_name("SemiBold Italic")
    return f


def glow(img, cx, cy, radius, color):
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.clip(1 - np.hypot(xx - cx, yy - cy) / radius, 0, 1) ** 2
    a = np.asarray(img).astype(np.float32) + d[..., None] * np.array(color, np.float32)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def line(d, x, y, parts, size):
    """Linha com destaque; reduz o corpo até caber."""
    while True:
        fonts = [font("i" if s == "it" else "t", int(size * 1.04) if s == "it" else size) for _, s in parts]
        if x + sum(f.getlength(t) for f, (t, _) in zip(fonts, parts)) <= W - 72:
            break
        size -= 2
        assert size >= 44, f"linha longa demais, encurte: {parts}"
    for f, (t, s) in zip(fonts, parts):
        d.text((x, y + size), t, font=f, fill=WHITE if s == "w" else PINK, anchor="ls")
        x += f.getlength(t)


img = glow(glow(Image.new("RGB", (W, H), BG), W, 0, 760, (70, 18, 95)), 0, H, 760, (70, 12, 60)).convert("RGBA")
ov = Image.new("RGBA", (W, H))
d = ImageDraw.Draw(ov)
for x in range(0, W, 60):
    d.line([(x, 0), (x, H)], fill=(255, 255, 255, 10))
for y in range(0, H, 60):
    d.line([(0, y), (W, y)], fill=(255, 255, 255, 10))
img = Image.alpha_composite(img, ov).convert("RGB")
d = ImageDraw.Draw(img)

f = font("t", 38)
wa = f.getlength("AI")
d.text((1000 - wa, 50), "AI", font=f, fill=PINK)
d.text((1000 - wa - f.getlength("Phanter"), 50), "Phanter", font=f, fill=WHITE)

g = POST["gancho"]
line(d, M, 135, [(g[0], "w")], 70)
line(d, M, 225, [(g[1], "w"), (POST["ganchoDestaque"], "it")], 70)
assert font("r", 34).getlength(POST["instrucao"]) <= 920, "instrução longa demais"
d.text((M, 350), POST["instrucao"], font=font("r", 34), fill=BODY)

for i, c in enumerate(POST["cartoes"]):
    y = 420 + i * 178
    d.rounded_rectangle([M, y, 1000, y + 158], radius=22, fill=(17, 15, 26), outline=(52, 46, 72), width=2)
    d.text((M + 32, y + 22), c["rotulo"], font=font("mb", 21), fill=PINK)
    assert 1 <= len(c["texto"]) <= 2, "cartão: 1 ou 2 linhas"
    for k, t in enumerate(c["texto"]):
        assert font("b", 38).getlength(t) <= 860, f"linha de cartão longa demais: {t}"
        d.text((M + 32, y + 58 + k * 46), t, font=font("b", 38), fill=WHITE)

p = Image.open(ROOT / f"public/phanterai/pantera/{POST['pose']}.png").convert("RGBA")
p = p.resize((int(p.width * 300 / p.height), 300), Image.LANCZOS)
fecho = POST["fecho"]
rows = [[(fecho[0], "w")], [(fecho[1], "w")], [(fecho[2], "w"), (POST["fechoDestaque"], "it")]]
for i, parts in enumerate(rows):
    wide = sum(font("i" if s == "it" else "t", 62 if s == "it" else 60).getlength(t) for t, s in parts)
    assert M + wide <= 1030 - p.width, f"fecho encosta na panterinha: {parts}"
    line(d, M, 1000 + i * 72, parts, 60)
img.paste(p, (1040 - p.width, 975), p)
d.text((M, 1272), "@phanteraicreative", font=font("m", 22), fill=GRAY)

OUT.mkdir(parents=True, exist_ok=True)
img.save(OUT / "post.png")
print(OUT / "post.png")
