#!/usr/bin/env python3
"""Post único PhanterAI (1080x1350): a pasta de salvos. Rodar com o venv do carrossel (pillow, numpy)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
F = ROOT / "out/phanterai/post-carrossel/2026-11-16-ffmpeg9/fonts"
OUT = ROOT / "out/phanterai/post-comentarios/2026-11-29"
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
    for text, st in parts:
        f = font("i" if st == "it" else "t", int(size * 1.04) if st == "it" else size)
        d.text((x, y + size), text, font=f, fill=WHITE if st == "w" else PINK, anchor="ls")
        x += f.getlength(text)
    assert x <= W - 50, f"linha estourou: {parts} {x}"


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
d.text((M, 60), "SEJA SINCERO.", font=font("mb", 24), fill=GRAY)

line(d, M, 150, [("Você salvou 47", "w")], 100)
line(d, M, 262, [("ferramentas de IA.", "w")], 100)
line(d, M, 374, [("Não usou ", "pink"), ("nenhuma.", "it")], 100)

# pasta de salvos
d.rounded_rectangle([M, 540, 1000, 912], radius=26, fill=(17, 15, 26), outline=(52, 46, 72), width=2)
d.text((M + 32, 566), "SALVOS  ›  IA PRA TESTAR DEPOIS", font=font("mb", 21), fill=PINK)
d.text((968, 566), "47", font=font("mb", 21), fill=GRAY, anchor="ra")
rows = [("Essa IA faz seu trabalho em 2 min", "há 4 meses"),
        ("10 prompts que mudam tudo", "há 3 meses"),
        ("Crie um agente hoje mesmo", "há 7 semanas")]
for i, (t, when) in enumerate(rows):
    y = 614 + i * 94
    d.rounded_rectangle([M + 20, y, 980, y + 80], radius=16, fill=(27, 24, 40))
    d.rounded_rectangle([M + 38, y + 14, M + 90, y + 66], radius=12, fill=(58, 22, 56))
    bx = M + 53
    d.polygon([(bx, y + 25), (bx + 22, y + 25), (bx + 22, y + 55), (bx + 11, y + 45), (bx, y + 55)], fill=PINK)
    d.text((M + 112, y + 13), t, font=font("b", 28), fill=WHITE)
    d.text((M + 112, y + 49), f"salvo {when}", font=font("m", 18), fill=GRAY)
    d.text((956, y + 40), "nunca aberto", font=font("mb", 18), fill=PINK, anchor="rm")

# provocação
line(d, M, 960, [("Vai. Salva", "w")], 76)
line(d, M, 1046, [("este também.", "w")], 76)
d.text((M, 1156), "Você não volta mesmo.", font=font("i", 46), fill=PINK)

p = Image.open(ROOT / "public/phanterai/pantera/apontando.png").convert("RGBA")
p = p.resize((int(p.width * 350 / p.height), 350), Image.LANCZOS)
img.paste(p, (1040 - p.width, 925), p)
d.text((M, 1272), "@phanteraicreative", font=font("m", 22), fill=GRAY)

OUT.mkdir(parents=True, exist_ok=True)
img.save(OUT / "post.png")
print(OUT / "post.png")
