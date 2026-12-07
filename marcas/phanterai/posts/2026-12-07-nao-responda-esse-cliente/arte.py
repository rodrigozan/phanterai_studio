#!/usr/bin/env python3
"""Post único 1080x1080 · 07/12/2026 v2 · NÃO RESPONDA ESSE CLIENTE AINDA (PhanterAI).

Textos exclusivamente da Annabeth (roteiros.md, seção 2.1 v2):
  título   NÃO RESPONDA ESSE CLIENTE AINDA
  apoio    Cliente reclamou no WhatsApp? Antes, cola a mensagem no Claude e pede:
  blocos   3 pedidos, palavra por palavra (balões do Claude, não do WhatsApp)
  rodapé   Você confere e envia. · @phanteraicreative
Sem selo de simulação, sem texto inventado.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = Path("/var/lib/openbot/OpenBot/Shared/repos/phanterai_studio")
SKILL = REPO / ".claude/skills/make-a-post-quick-tip"
F = SKILL / "fonts"
SLUG = "2026-12-07-nao-responda-esse-cliente"
OUT = REPO / "out/phanterai/posts" / SLUG
OUT.mkdir(parents=True, exist_ok=True)

W, H, M = 1080, 1080, 72
BG = (8, 8, 13)
PINK = (222, 64, 200)
GREEN = (37, 211, 102)
WHITE = (255, 255, 255)
BODY = (228, 226, 238)
GRAY = (150, 150, 175)
CARD = (26, 26, 34)
LINE = (72, 72, 90)

BLOCO = [
    "Responde essa reclamação com calma e sem prometer o que eu não posso.",
    "Encurta pra caber em 2 linhas.",
    "Deixa mais simpático, sem emoji.",
]


def font(kind, size):
    path = {
        "t": "InterDisplay-ExtraBold.ttf",
        "b": "Inter-Bold.ttf",
        "r": "Inter-Regular.ttf",
        "s": "Inter-SemiBold.ttf",
    }[kind]
    return ImageFont.truetype(str(F / path), size)


def glow(img, cx, cy, radius, color):
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.clip(1 - np.hypot(xx - cx, yy - cy) / radius, 0, 1) ** 2
    a = np.asarray(img).astype(np.float32) + d[..., None] * np.array(color, np.float32)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def wrap(draw, text, f, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=f) <= max_w:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


img = glow(glow(Image.new("RGB", (W, H), BG), W, 0, 760, (12, 62, 38)), 0, H, 700, (52, 12, 60)).convert("RGBA")
ov = Image.new("RGBA", (W, H))
d = ImageDraw.Draw(ov)
for x in range(0, W, 60):
    d.line([(x, 0), (x, H)], fill=(255, 255, 255, 8))
for y in range(0, H, 60):
    d.line([(0, y), (W, y)], fill=(255, 255, 255, 8))
img = Image.alpha_composite(img, ov).convert("RGB")
d = ImageDraw.Draw(img)

# logo
f = font("t", 34)
wa = f.getlength("AI")
d.text((W - M - wa, 44), "AI", font=f, fill=GREEN)
d.text((W - M - wa - f.getlength("Phanter"), 44), "Phanter", font=f, fill=WHITE)

# kicker de contexto
fk = font("s", 27)
kicker = "CLIENTE RECLAMOU NO WHATSAPP?"
d.text((M, 114), kicker, font=fk, fill=GREEN)

# título
ft = font("t", 84)
y = 178
for ln in wrap(d, "NÃO RESPONDA ESSE CLIENTE AINDA", ft, W - 2 * M - 20):
    d.text((M, y), ln, font=ft, fill=WHITE)
    y += 94

# apoio
fa = font("r", 31)
y += 16
for ln in wrap(d, "Antes, cola a mensagem no Claude e pede:", fa, W - 2 * M):
    d.text((M, y), ln, font=fa, fill=BODY)
    y += 44

# painel de chat do Claude
y += 26
panel_top = y
panel_h = 352
d.rounded_rectangle([M, panel_top, W - M, panel_top + panel_h], radius=24, outline=(58, 58, 74), width=2)

# etiqueta do chat
chip_f = font("b", 24)
chip_w = chip_f.getlength("Claude") + 46
d.rounded_rectangle([M + 24, panel_top - 17, M + 24 + chip_w, panel_top + 19], radius=18, fill=(20, 20, 26), outline=(100, 100, 120), width=2)
d.text((M + 24 + 23, panel_top - 11), "Claude", font=chip_f, fill=(240, 158, 122))

# balões (mensagens do usuário, alinhados à direita)
by = panel_top + 38
bw = W - 2 * M - 60
for txt in BLOCO:
    tf = font("r", 32)
    lines = wrap(d, txt, tf, bw - 44)
    line_h = 44
    bh = 32 + line_h * len(lines)
    x1, x2 = W - M - 26 - bw, W - M - 26
    d.rounded_rectangle([x1, by, x2, by + bh], radius=20, fill=CARD, outline=LINE, width=2)
    ty = by + 16
    for ln in lines:
        d.text((x1 + 22, ty), ln, font=tf, fill=BODY)
        ty += line_h
    by += bh + 16

# panterinha
p = Image.open(REPO / "public/phanterai/pantera/feliz.png").convert("RGBA")
ph = 150
p = p.resize((int(p.width * ph / p.height), ph), Image.LANCZOS)
img.paste(p, (W - M - p.width + 22, H - 52 - ph), p)

# rodapé
d.text((M, H - 96), "Você confere e envia.", font=font("s", 30), fill=WHITE)
d.text((M, H - 58), "@phanteraicreative", font=font("r", 27), fill=GRAY)

img.save(OUT / "post.png", optimize=True)
print(OUT / "post.png")
