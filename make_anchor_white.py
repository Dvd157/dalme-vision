#!/usr/bin/env python3
"""Ancora PREMIUM Dalme Vision 1024x1024 — para donos de restaurantes/bares.
Preto fosco profundo, dourado champagne fosco, serifada elegante, linhas finas.
Tudo em ingles. Sem estrelas/coracao/triangulo/copo cartoon/neon.
Desenhada para rastreamento MindAR: alto contraste, detalhes finos, assimetria
em todos os quadrantes (cantos diferentes, bandas laterais diferentes,
pontilhado com densidade diferente por regiao, sunburst irregular).
"""
import math, random
from PIL import Image, ImageDraw, ImageFont

W = H = 1024
random.seed(20261208)

# --- fundo: gradiente vertical sutil, quase preto ---
top = (253, 253, 251)
bot = (243, 243, 241)
img = Image.new("RGB", (W, H), bot)
px = img.load()
for y in range(H):
    t = y / (H - 1)
    r = int(top[0] + (bot[0] - top[0]) * t)
    g = int(top[1] + (bot[1] - top[1]) * t)
    b = int(top[2] + (bot[2] - top[2]) * t)
    for x in range(W):
        px[x, y] = (r, g, b)
d = ImageDraw.Draw(img, "RGBA")

CHAMP = (24, 24, 26)           # preto solido (era dourado)
CHAMP_L = (8, 8, 10)            # preto profundo (titulo/D/textos)
CHAMP_D = (176, 142, 78)      # dourado champagne: SO acabamento fino
IVORY = (242, 237, 227)
MUTED = (45, 45, 48)         # preto suave (subtitulo)

SERIF_L = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Light.ttf"
SERIF_R = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Regular.ttf"
SERIF_SB = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-SemiBold.ttf"
SERIF_B = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def font(path, sz):
    return ImageFont.truetype(path, sz)

def tracked_text(cx, y, s, f, fill, tracking=0):
    """Desenha texto com tracking manual, centralizado em cx."""
    widths = [d.textlength(ch, font=f) for ch in s]
    total = sum(widths) + tracking * (len(s) - 1)
    x = cx - total / 2
    for ch, w in zip(s, widths):
        d.text((x, y), ch, font=f, fill=fill)
        x += w + tracking

def text_w(s, f, tracking=0):
    return sum(d.textlength(ch, font=f) for ch in s) + tracking * (len(s) - 1)

def diamond(cx, cy, r, fill, outline=None, width=1):
    d.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)],
              fill=fill, outline=outline, width=width)

def meander_strip(x0, x1, y, u, h, w, fill):
    """Faixa grega (meandro) classica de luxo: muitos cantos fortes para rastreamento."""
    d.line([x0, y + h, x1, y + h], fill=fill, width=w)
    x = x0
    while x + u <= x1:
        pts = [(x, y + h), (x, y), (x + u, y), (x + u, y + h * 0.62),
               (x + u * 0.42, y + h * 0.62), (x + u * 0.42, y + h * 0.28),
               (x + u * 0.72, y + h * 0.28)]
        d.line(pts, fill=fill, width=w, joint="curve")
        x += u

def hline(x0, x1, y, fill, width=1):
    d.line([x0, y, x1, y], fill=fill, width=width)

# ============ textura premium: pontilhado fino, densidade diferente por quadrante ============
# Regioes fora do medalhao central (r 235 em 512,520) e fora das faixas de texto.
def in_medallion(x, y):
    return (x - 512) ** 2 + (y - 520) ** 2 < 245 ** 2

def dot(x, y, r, a):
    d.ellipse([x - r, y - r, x + r, y + r], fill=(28, 28, 30, a))

# TL: denso e fino
for _ in range(340):
    x, y = random.randint(58, 480), random.randint(235, 480)
    if not in_medallion(x, y):
        dot(x, y, random.choice([1, 1, 1, 2]), random.randint(45, 130))
# TR: esparso + 3 hachuras diagonais
for _ in range(120):
    x, y = random.randint(544, 966), random.randint(235, 480)
    if not in_medallion(x, y):
        dot(x, y, random.choice([1, 2, 2]), random.randint(40, 110))
for (x0, y0) in [(880, 260), (910, 300), (860, 330)]:
    d.line([x0, y0, x0 + 34, y0 - 34], fill=(28, 28, 30, 70), width=1)
# BL: medio + hachura em canto
for _ in range(200):
    x, y = random.randint(58, 480), random.randint(560, 810)
    if not in_medallion(x, y):
        dot(x, y, random.choice([1, 1, 2]), random.randint(40, 120))
for i in range(5):
    x0, y0 = 70 + i * 16, 800 - i * 16
    d.line([x0, y0, x0 + 26, y0 + 26], fill=(28, 28, 30, 60), width=1)
# BR: denso perto do canto inferior direito
for _ in range(260):
    x = random.randint(544, 966)
    y = random.randint(560, 810)
    if not in_medallion(x, y):
        dot(x, y, random.choice([1, 1, 1, 2]), random.randint(50, 140))
for (x0, y0, L) in [(880, 700, 26), (905, 740, 18)]:
    hline(x0, x0 + L, y0, (28, 28, 30, 80), 1)

# ============ moldura dupla ============
d.rectangle([26, 26, W - 26, H - 26], outline=CHAMP, width=4)
d.rectangle([42, 42, W - 42, H - 42], outline=CHAMP_D, width=2)

# ============ cantos: ornamentos diferentes entre si (assimetria) ============
# TL: L duplo
d.line([26, 26, 26 + 96, 26], fill=CHAMP_L, width=6)
d.line([26, 26, 26, 26 + 96], fill=CHAMP_L, width=6)
d.line([42, 42, 42 + 62, 42], fill=CHAMP, width=3)
d.line([42, 42, 42, 42 + 62], fill=CHAMP, width=3)
# TR: L curto + losango
d.line([W - 26, 26, W - 26 - 58, 26], fill=CHAMP_L, width=6)
d.line([W - 26, 26, W - 26, 26 + 58], fill=CHAMP_L, width=6)
diamond(W - 72, 72, 12, None, CHAMP, 3)
# BL: L medio + losango preenchido abaixo
d.line([26, H - 26, 26 + 72, H - 26], fill=CHAMP_L, width=6)
d.line([26, H - 26, 26, H - 26 - 72], fill=CHAMP_L, width=6)
diamond(72, H - 72, 9, CHAMP)
# BR: L duplo longo + ponto
d.line([W - 26, H - 26, W - 26 - 104, H - 26], fill=CHAMP_L, width=6)
d.line([W - 26, H - 26, W - 26, H - 26 - 104], fill=CHAMP_L, width=6)
d.line([W - 42, H - 42, W - 42 - 66, H - 42], fill=CHAMP, width=3)
d.line([W - 42, H - 42, W - 42, H - 42 - 66], fill=CHAMP, width=3)
dot(W - 84, H - 84, 5, 255)

# ============ topo: marca ============
tracked_text(512, 88, "DALME VISION", font(SERIF_SB, 54), CHAMP_L, tracking=12)
# regra com losango central
hline(298, 478, 162, CHAMP_D, 1)
hline(546, 726, 162, CHAMP_D, 1)
diamond(512, 162, 7, CHAMP)
tracked_text(512, 182, "AUGMENTED REALITY", font(SANS, 22), MUTED, tracking=9)
hline(360, 664, 216, (176, 142, 78, 150), 1)

# ============ faixas gregas (meandro) sob o topo: unidades diferentes por lado ============
meander_strip(96, 470, 236, 52, 36, 7, CHAMP)
meander_strip(560, 928, 238, 40, 30, 6, (28, 28, 30, 220))

# ============ bandas laterais: padroes diferentes ============
# Esquerda: coluna de losangos (tamanhos variados, alternando cheio/contorno)
for i, y in enumerate([300, 372, 444, 516, 588, 660, 732]):
    r = [15, 11, 17, 11, 15, 10, 13][i]
    if i % 2 == 0:
        diamond(104, y, r, CHAMP)
    else:
        diamond(104, y, r, None, CHAMP, 4)
# Direita: coluna de circulos + tracinhos
for i, y in enumerate([312, 384, 452, 540, 624, 704]):
    r = [11, 8, 12, 8, 11, 7][i]
    d.ellipse([920 - r, y - r, 920 + r, y + r], outline=CHAMP, width=4)
    if i % 2 == 0:
        d.ellipse([920 - 3, y - 3, 920 + 3, y + 3], fill=CHAMP)

# Selos dourados nas diagonais do medalhao (ornamento de luxo, alto contraste)
for (sx, sy, filled) in [(300, 340, True), (724, 340, False), (300, 700, False), (724, 700, True)]:
    d.ellipse([sx - 26, sy - 26, sx + 26, sy + 26], outline=CHAMP, width=4)
    if filled:
        d.ellipse([sx - 18, sy - 18, sx + 18, sy + 18], fill=CHAMP)
        diamond(sx, sy, 8, (250, 250, 248))
    else:
        diamond(sx, sy, 12, CHAMP)
for (y, L) in [(348, 20), (496, 26), (664, 16)]:
    hline(898, 898 + L, y, (28, 28, 30, 110), 2)

# Tracos deco ao lado do medalhao (assimetricos)
for (x0, L) in [(296, 42), (296, 26), (296, 42)]:
    pass
hline(296, 338, 500, CHAMP, 2)
hline(296, 322, 522, (28, 28, 30, 120), 1)
hline(296, 338, 544, CHAMP, 2)
hline(686, 742, 512, CHAMP, 2)
hline(700, 730, 534, (28, 28, 30, 120), 1)

# ============ fileira harlequin (losangos alternados cheio/contorno) acima do rodape ============
for i, x in enumerate(range(130, 900, 46)):
    if 480 < x < 545:  # gap central
        continue
    if x == 628:  # assimetria: um quadrado no lugar de um losango
        d.rectangle([x - 12, 800, x + 12, 824], outline=CHAMP, width=4)
        continue
    if i % 2 == 0:
        diamond(x, 812, 16, CHAMP)
    else:
        diamond(x, 812, 16, None, CHAMP, 4)

# ============ medalhao central ============
cx, cy = 512, 520
# sunburst irregular (comprimentos variados, nao repetitivos)
for k in range(28):
    a = k * math.pi / 14 + 0.11
    L = 52 + ((k * 37) % 34)  # 52..86, padrao irregular
    x0, y0 = cx + 118 * math.cos(a), cy + 118 * math.sin(a)
    x1, y1 = cx + (118 + L) * math.cos(a), cy + (118 + L) * math.sin(a)
    d.line([x0, y0, x1, y1], fill=(28, 28, 30, 110), width=2)
# guilloche: 3 circulos tracejados
for R in (148, 164, 180):
    for k in range(48):
        a0 = k * math.pi / 24
        a1 = a0 + math.pi / 48
        d.arc([cx - R, cy - R, cx + R, cy + R], math.degrees(a0), math.degrees(a1),
              fill=(28, 28, 30, 130), width=2)
# circulos duplos do medalhao
d.ellipse([cx - 226, cy - 226, cx + 226, cy + 226], outline=CHAMP, width=6)
d.ellipse([cx - 211, cy - 211, cx + 211, cy + 211], outline=CHAMP_D, width=2)

# Monograma D (serifada, grande e com presenca)
fD = font(SERIF_SB, 250)
dw = d.textlength("D", font=fD)
d.text((cx - dw / 2, cy - 218), "D", font=fD, fill=CHAMP_L)
# filete sob o D
hline(cx - 52, cx + 52, cy + 62, CHAMP_D, 2)
diamond(cx, cy + 62, 7, CHAMP)

# Taca de coquetel em traco dourado, abaixo do D
# borda da taca
d.arc([cx - 72, cy + 78, cx + 72, cy + 156], 0, 180, fill=CHAMP, width=5)
d.line([cx - 72, cy + 78, cx + 72, cy + 78], fill=CHAMP, width=5)
# haste e base
d.line([cx, cy + 156, cx, cy + 188], fill=CHAMP, width=5)
hline(cx - 40, cx + 40, cy + 190, CHAMP, 5)
# bolha subindo da taca: 3 circulos
for (ox, oy, r) in [(-30, 96, 7), (20, 88, 6), (42, 106, 5)]:
    d.ellipse([cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r],
              outline=CHAMP_L, width=3)
# losangos flanqueando o medalhao, dentro do circulo
diamond(cx - 168, cy, 11, None, CHAMP, 3)
diamond(cx + 168, cy, 11, None, CHAMP, 3)

# ============ rodape ============
hline(268, 480, 852, CHAMP_D, 1)
hline(544, 756, 852, CHAMP_D, 1)
diamond(512, 852, 7, CHAMP)
tracked_text(512, 872, "SCAN TO EXPERIENCE", font(SANS, 26), CHAMP_L, tracking=8)
# mini losango + filetes
hline(452, 492, 930, (176, 142, 78, 160), 1)
hline(532, 572, 930, (176, 142, 78, 160), 1)
diamond(512, 930, 6, None, CHAMP, 2)

img.save("/home/hatch/workspace/dalme-vision-real/ancora-dalme-vision-white.png")
print("ancora WHITE salva, 1024x1024")
