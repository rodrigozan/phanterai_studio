#!/usr/bin/env python3
"""Post único PhanterAI (1080x1350): resposta genérica da IA, 3 frases para copiar. Rodar com o venv do carrossel (pillow, numpy)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
F = ROOT / "out/phanterai/post-carrossel/2026-11-16-ffmpeg9/fonts"
OUT = ROOT / "out/phanterai/post-comentarios/2026-11-29-v2"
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

line(d, M, 135, [("Você capricha no pedido.", "w")], 70)
line(d, M, 225, [("A IA responde ", "w"), ("no genérico.", "it")], 70)
d.text((M, 350), "Copie uma destas frases e mande junto:", font=font("r", 34), fill=BODY)

cards = [("PRA ELA ENTENDER O CASO", ["“Antes de responder, me pergunte", "o que falta você saber.”"]),
         ("PRA MELHORAR O QUE VEIO", ["“Aponte o ponto mais fraco da sua", "resposta e reescreva.”"]),
         ("PRA SAIR DO ÓBVIO", ["“Me dê 3 versões bem diferentes", "entre si.”"])]
for i, (label, text) in enumerate(cards):
    y = 420 + i * 178
    d.rounded_rectangle([M, y, 1000, y + 158], radius=22, fill=(17, 15, 26), outline=(52, 46, 72), width=2)
    d.text((M + 32, y + 22), label, font=font("mb", 21), fill=PINK)
    for k, t in enumerate(text):
        assert font("b", 38).getlength(t) < 860
        d.text((M + 32, y + 58 + k * 46), t, font=font("b", 38), fill=WHITE)

line(d, M, 1000, [("Aquele pedido", "w")], 60)
line(d, M, 1072, [("que deu errado", "w")], 60)
line(d, M, 1144, [("merece ", "w"), ("outra chance.", "it")], 60)

p = Image.open(ROOT / "public/phanterai/pantera/feliz.png").convert("RGBA")
p = p.resize((int(p.width * 300 / p.height), 300), Image.LANCZOS)
img.paste(p, (1040 - p.width, 975), p)
d.text((M, 1272), "@phanteraicreative", font=font("m", 22), fill=GRAY)

OUT.mkdir(parents=True, exist_ok=True)
img.save(OUT / "post.png")
