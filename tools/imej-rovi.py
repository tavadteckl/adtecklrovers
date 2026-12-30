#!/usr/bin/env python3
"""Tukar imej Rovi: python3 tools/imej-rovi.py IMEJ_ASAL.png [folder_keluaran]

Imej asal: Rovi seluruh badan, latar putih atau lutsinar. Skrip membuang latar dan menghasilkan
assets/img/site/rovi.webp (separuh badan) dan rovi-avatar.webp (kepala). Perlu Pillow."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

asal = Image.open(sys.argv[1]).convert("RGBA")
keluar = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / "assets/img/site"
im = Image.new("RGBA", asal.size, "white")
im.alpha_composite(asal)
im = im.convert("RGB")
s = 2048 / max(im.size)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
W, H = im.size

# Latar: kawasan hampir putih yang bersambung ke tepi, atau ruang putih besar yang terkepung (cth. antara lengan dan tongkat)
UNGU = (255, 0, 255)
m = im.copy()
for x in range(0, W, 64):
    for p in ((x, 0), (x, H - 1)):
        if min(m.getpixel(p)) > 235 and m.getpixel(p) != UNGU:
            ImageDraw.floodfill(m, p, UNGU, thresh=16)
for y in range(0, H, 64):
    for p in ((0, y), (W - 1, y)):
        if min(m.getpixel(p)) > 235 and m.getpixel(p) != UNGU:
            ImageDraw.floodfill(m, p, UNGU, thresh=16)
for y in range(0, H, 24):
    for x in range(0, W, 24):
        if min(m.getpixel((x, y))) >= 253:
            cuba = m.copy()
            ImageDraw.floodfill(cuba, (x, y), UNGU, thresh=16)
            if ImageChops.difference(cuba, m).convert("L").point(lambda v: 255 * (v > 0)).histogram()[255] > 12000:
                m = cuba
topeng = ImageChops.difference(m, Image.new("RGB", m.size, UNGU)).convert("L").point(lambda v: 255 * (v > 0))
topeng = topeng.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
potong = im.convert("RGBA")
potong.putalpha(topeng)

x0, y0, x1, y1 = topeng.point(lambda v: 255 * (v > 128)).filter(ImageFilter.MedianFilter(9)).getbbox()
t = y1 - y0
# Separuh badan: 65% bahagian atas; lebar diambil daripada bahagian itu sahaja supaya bayang di lantai tidak dikira
atas = topeng.crop((0, y0, W, y0 + round(t * .65))).point(lambda v: 255 * (v > 128)).filter(ImageFilter.MedianFilter(9)).getbbox()
badan = potong.crop((atas[0] - 10, y0 - 10, atas[2] + 10, y0 + round(t * .65)))
badan.resize((420, round(420 * badan.height / badan.width)), Image.LANCZOS).save(keluar / "rovi.webp", quality=86)
# Avatar: segi empat sama di sekeliling beret dan kepala
kep = topeng.crop((0, y0, W, y0 + round(t * .2))).point(lambda v: 255 * (v > 128)).getbbox()
sisi = round(t * .42)
cx = (kep[0] + kep[2]) // 2
kepala = potong.crop((cx - sisi // 2, y0 - round(t * .024), cx - sisi // 2 + sisi, y0 - round(t * .024) + sisi))
bg = Image.new("RGBA", kepala.size, (214, 238, 248, 255))
bg.alpha_composite(kepala)
bg.convert("RGB").resize((224, 224), Image.LANCZOS).save(keluar / "rovi-avatar.webp", quality=86)
print("Siap:", keluar / "rovi.webp", badan.size, "dan rovi-avatar.webp", kepala.size)
