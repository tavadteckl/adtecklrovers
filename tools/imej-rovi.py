#!/usr/bin/env python3
"""Hasilkan lapisan Rovi yang boleh digerakkan daripada tools/rovi/rovi-asal.webp.

  pip install pillow numpy opencv-python-headless
  python3 tools/imej-rovi.py [folder_keluaran]

1. Tindih lencana yang herot dalam imej janaan AI: KELANASISWA, logo HINEX, bendera Malaysia, lencana ungu,
   tanda nama, warna skarf, epolet KELANA dan beg galas.
2. Buang latar putih dan asingkan badan, kepala, mata, mulut, lengan bawah, tapak tangan, siku dan lengan bertongkat.
3. Simpan assets/img/site/rovi-*.webp dan cetak kedudukan setiap lapisan untuk LAPIS dalam assets/js/rovi.js.

Koordinat di bawah khusus untuk imej asal 2048 x 2048 ini; imej dengan postur lain perlukan koordinat baharu."""
import json, math, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AKAR = Path(__file__).resolve().parent
KELUAR = Path(sys.argv[1]) if len(sys.argv) > 1 else AKAR.parent / "assets/img/site"
FON = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SKALA = 0.42
asal = Image.open(AKAR / "rovi/rovi-asal.webp").convert("RGB")
assert asal.size == (2048, 2048), asal.size

# ---------- Latar ----------
UNGU = (255, 0, 255)
m = asal.copy()
for p in [(0, 0), (2047, 0), (0, 2047), (2047, 2047), (720, 1300), (1024, 1700)]:
    ImageDraw.floodfill(m, p, UNGU, thresh=16)
siluet = (np.any(np.array(m) != UNGU, axis=2) * 255).astype(np.uint8)
siluet = cv2.GaussianBlur(cv2.erode(cv2.medianBlur(siluet, 5), np.ones((3, 3))), (0, 0), 1.1)

# ---------- Lencana ----------
S = 4  # lukis 4x kemudian kecilkan
def kanvas(b): return Image.new("RGBA", ((b[2] - b[0]) * S, (b[3] - b[1]) * S), (0, 0, 0, 0))
tindih = []  # tampalan 4x disimpan supaya JPEG resolusi tinggi guna grafik asal yang tajam
def tampal(im, lap, b):
    tindih.append((lap, b))
    lap = lap.resize((b[2] - b[0], b[3] - b[1]), Image.LANCZOS)
    im.alpha_composite(lap, (b[0], b[1]))

# Buang lencana lama pada lengan baju, termasuk sisa di tepi lengan: kain dibina semula daripada kain sekeliling,
# dan garis luar lengan dilukis semula. Titik garis luar: dari bahu ke hujung lengan.
TEPI = [([(806, 842), (795, 852), (780, 866), (770, 880), (760, 895), (750, 910.5), (740, 926), (730, 941), (720, 956), (710, 970.5), (700, 984.5), (687, 1000)], (-22, -16)),
        ([(1240, 833), (1262, 843.5), (1281, 852.5), (1300, 862.5), (1325, 875.5), (1345, 885)], (9, -22))]
LAMA = [[(760 + 53 * math.cos(i / 20 * math.tau), 940 + 53 * math.sin(i / 20 * math.tau)) for i in range(20)],
        [(764, 878), (780, 857), (812, 864), (840, 896), (822, 920), (800, 902), (768, 890)],
        [(1236, 868), (1264, 840), (1312, 866), (1284, 906), (1256, 892), (1230, 878)],
        [(1117, 909), (1210, 907), (1210, 944), (1117, 946)],
        [(1172 + 20.5 * math.cos(i / 20 * math.tau), 1042 + 35 * math.sin(i / 20 * math.tau)) for i in range(20)]]
def poli(ts): t = np.zeros((2048, 2048), np.uint8); cv2.fillPoly(t, [np.round(np.float32(ts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return t
a = np.array(asal).astype(np.float32); buang_, luar_ = np.zeros((2048, 2048), np.uint8), np.zeros((2048, 2048), np.uint8)
for ts in LAMA: buang_ = np.maximum(buang_, poli(ts))
for ts, (ox, oy) in TEPI:
    luar_ = np.maximum(luar_, poli(ts + [(x + ox, y + oy) for x, y in ts[::-1]]))
    buang_ = np.maximum(buang_, poli([(x + ox * .3, y + oy * .3) for x, y in ts[1:-1]] + [(x - ox * .3, y - oy * .3) for x, y in ts[1:-1][::-1]]))
tahu = ((buang_ == 0) & (luar_ == 0) & (cv2.erode(siluet, np.ones((5, 5))) > 250) & (a[..., 2] - a[..., 0] > 30) & (a[..., 1] > 90)).astype(np.float32)
isi_, berat = np.zeros_like(a), np.zeros((2048, 2048, 1), np.float32)
for sg in (9, 18, 36):  # dekat dahulu; jauh hanya jika tiada kain berhampiran
    w1 = cv2.GaussianBlur(tahu, (0, 0), sg)[..., None]; baki = np.clip(w1 * 12, 0, 1) * (1 - berat)
    isi_ += cv2.GaussianBlur(a * tahu[..., None], (0, 0), sg) / np.maximum(w1, 1e-4) * baki; berat += baki
isi_ += np.random.default_rng(3).normal(0, 1.6, (2048, 2048, 1)); isi_ = np.where(berat > .5, isi_, a)
w = cv2.GaussianBlur(cv2.dilate(buang_, np.ones((5, 5))), (0, 0), 2)[..., None].astype(np.float32) / 255
w = np.maximum(w, buang_[..., None] / 255.); a = a * (1 - w) + isi_ * w
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
luar_halus = cv2.GaussianBlur(luar_, (0, 0), .8); dekat_tepi = (cv2.dilate(buang_, np.ones((3, 3))) > 0) | (luar_ > 0)
siluet = np.where(cv2.dilate(buang_, np.ones((3, 3))) > 0, 255 - luar_halus, np.minimum(siluet, 255 - luar_halus)).astype(np.uint8)

# Lencana lengan "dijahit": tekstur rata dibalut pada silinder lengan baju, kemudian diberi bayang lipatan kain,
# tepi timbul dan bayang jatuh. `asalan` = titik pada tepi luar lengan, `lebar_` = arah merentas lengan (dari tepi luar),
# `panjang` = arah sepanjang lengan, J = jejari lengan. Tekstur U piksel bagi setiap piksel imej; pusatnya di (lengkok0, s0).
U = 8
def jahit(im, tek, b, asalan, lebar_, panjang, J, lengkok0, s0, melintang=True, kain=True):
    yy, xx = np.mgrid[b[1]:b[3]:1 / S, b[0]:b[2]:1 / S].astype(np.float32)
    dx, dy = xx - asalan[0], yy - asalan[1]
    u = dx * lebar_[0] + dy * lebar_[1]; s = dx * panjang[0] + dy * panjang[1]
    sudut_ = np.arcsin(np.clip((u - J) / J, -.999, .999)); q = (J * sudut_ - lengkok0) * U; s = (s - s0) * U
    h_, w_ = tek.shape[:2]
    mx, my = (q, s) if melintang else (s, q)
    k = tek.astype(np.float32).copy(); k[..., :3] *= k[..., 3:] / 255  # pra-darab alfa
    k = cv2.remap(cv2.GaussianBlur(k, (0, 0), .9), (mx + w_ / 2).astype(np.float32), (my + h_ / 2).astype(np.float32), cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    k[(u < 0) | (u > 2 * J)] = 0
    al = k[..., 3:] / 255; warna = k[..., :3] / np.maximum(al, .01)
    # bayang kain: kecerahan kain di bawah lencana berbanding purata
    kain_ = np.array(im.convert("RGB"))[b[1]:b[3], b[0]:b[2]].astype(np.float32) @ np.float32([.3, .59, .11])
    kain_ = cv2.resize(cv2.GaussianBlur(kain_, (0, 0), 1.5), (al.shape[1], al.shape[0]), interpolation=cv2.INTER_CUBIC)
    teduh_ = (np.clip(kain_ / np.median(kain_[al[..., 0] > .9]), .5, 1.2) if kain else 1) * np.clip(np.cos(sudut_), .05, 1) ** .35
    benang = 1 + .05 * np.sin((q + s) / U * 2 * np.pi / 1.5) * np.sin((q - s) / U * 2 * np.pi / 3)
    a1 = al[..., 0]; kabur = cv2.GaussianBlur(a1, (0, 0), 3)
    timbul = np.clip((np.roll(kabur, (-3, -3), (0, 1)) - np.roll(kabur, (3, 3), (0, 1))) * .45, -.3, .3)
    warna = warna * (teduh_ * benang + timbul)[..., None]
    sh = np.zeros((*a1.shape, 4), np.float32); sh[..., :3] = (18, 40, 46)
    sh[..., 3] = np.roll(cv2.GaussianBlur(a1, (0, 0), 6), (7, 4), (0, 1)) * 150
    sh[:8] = 0; sh[:, :5] = 0  # np.roll membalut tepi
    for x in (sh, np.dstack([warna, a1 * 255])): tampal(im, Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)), b)

# Lengan kanan pemakai: jalur KELANASISWA melengkung di atas logo HINEX, sepusat dan searah dengan lengan
W_, H_ = 130 * U, 150 * U; T = Image.new("RGBA", (W_, H_), (0, 0, 0, 0)); d = ImageDraw.Draw(T)
px, py = W_ / 2, H_ / 2; R1 = 38 * U
logo = Image.open(AKAR / "rovi/logo-hinex.jpeg").convert("RGBA").resize((2 * R1, 2 * R1), Image.LANCZOS)
l = np.array(logo).astype(np.float32); yy, xx = np.mgrid[:2 * R1, :2 * R1] - R1 + .5; jj = np.hypot(xx, yy); sd = np.arctan2(yy, xx)
l[..., :3] *= np.where(jj > R1 * .95, 1 + .13 * np.sin(sd * 170), 1)[..., None]  # jahitan tepi
l[..., 3] = np.clip(R1 - 3 - jj, 0, 1) * 255
T.alpha_composite(Image.fromarray(np.clip(l, 0, 255).astype(np.uint8)), (round(px - R1), round(py - R1)))
def lengkung(r, a0, a1): return [(px + r * U * math.cos(math.radians(a)), py + r * U * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 60)]
def jalur(r0, r1, a0, a1, w): d.polygon(lengkung(r1, a0, a1) + lengkung(r0, a1, a0), fill=w)
jalur(41.5, 57.5, -134, -46, (205, 224, 214, 255)); jalur(42.8, 56.2, -132.4, -47.6, (12, 74, 58, 255))
f = ImageFont.truetype(FON, 59)
huruf = "KELANASISWA"; lebar = [f.getlength(h) + 6 for h in huruf]; r = 49.4 * U
a = -90 - math.degrees(sum(lebar) / r) / 2
for h, w in zip(huruf, lebar):
    g = Image.new("RGBA", (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(g).text((80, 80), h, font=f, fill="white", anchor="mm")
    s = a + math.degrees(w / r) / 2; g = g.rotate(-(s + 90), resample=Image.BICUBIC)
    T.alpha_composite(g, (round(px + r * math.cos(math.radians(s))) - 80, round(py + r * math.sin(math.radians(s))) - 80))
    a += math.degrees(w / r)
T = T.resize((round(W_ * .9), round(H_ * .9)), Image.LANCZOS)  # rapat ke bahu seperti maskot TIJ, tetapi bebas daripada tali beg
jahit(im, np.array(T), (690, 800, 870, 1040), (745, 925), (.807, .59), (-.59, .807), 73, -43.5, -23)

# Bendera Malaysia (nisbah 2:1, 14 jalur, bulan sabit dan bintang 14 bucu) pada lengan kiri pemakai.
# Rujukan maskot TIJ: kanton di kiri atas dekat bahu, jalur condong naik ke arah tepi luar lengan.
B = Image.new("RGBA", (1120, 560), "white"); d = ImageDraw.Draw(B)
for i in range(0, 14, 2): d.rectangle((0, i * 40, 1120, i * 40 + 39), fill=(204, 0, 0))
d.rectangle((0, 0, 559, 319), fill=(1, 0, 102))
d.ellipse((90, 40, 330, 280), fill=(255, 204, 0)); d.ellipse((145, 55, 355, 265), fill=(1, 0, 102))
d.polygon([(355 + (110 if i % 2 == 0 else 60) * math.sin(i * math.pi / 14), 160 - (110 if i % 2 == 0 else 60) * math.cos(i * math.pi / 14)) for i in range(28)], fill=(255, 204, 0))
T = Image.new("RGBA", (72 * U, 44 * U), (0, 0, 0, 0)); T.alpha_composite(B.resize((60 * U, 30 * U), Image.LANCZOS), (6 * U, 7 * U))
T = T.rotate(-34, expand=True, resample=Image.BICUBIC)
jahit(im, np.array(T)[:, ::-1], (1205, 815, 1355, 965), (1225, 830), (-.412, .911), (.911, .412), 75, -34, 77)

# Lencana ungu bulat pada poket kanan pemakai
b = (965, 962, 1005, 1002); k = kanvas(b); d = ImageDraw.Draw(k)
d.ellipse((14, 14, 146, 146), fill=(92, 45, 130)); d.ellipse((24, 24, 136, 136), outline="white", width=5)
d.text((80, 82), "\u269c", font=ImageFont.truetype(FON.replace("-Bold", ""), 92), fill="white", anchor="mm")
tampal(im, k, b)

# Tanda nama: biru kehijauan, bingkai hijau gelap, huruf putih (rujukan: tag nama sebenar)
N = Image.new("RGB", (1088, 344), (12, 61, 52)); d = ImageDraw.Draw(N)
d.rectangle((38, 38, 1049, 305), fill=(15, 118, 144))
d.text((544, 174), "KAY-EL", font=ImageFont.truetype(FON.replace("DejaVuSans-Bold", "../liberation/LiberationSans-Bold"), 196), fill="white", anchor="mm")
b = (890, 900, 1010, 950)
sudut = np.float32([(902.5, 912.5), (993.8, 910.2), (994.6, 939.4), (904, 942.6)])
P = cv2.getPerspectiveTransform(np.float32([(0, 0), (1088, 0), (1088, 344), (0, 344)]), (sudut - np.float32(b[:2])) * S)
w = cv2.warpPerspective(np.array(N.convert("RGBA").filter(ImageFilter.GaussianBlur(1.5))), P, ((b[2] - b[0]) * S, (b[3] - b[1]) * S), flags=cv2.INTER_AREA)
tampal(im, Image.fromarray(w), b)

# Skarf: warna asas biru, dengan jalur kuning, biru muda dan merah (rujukan: skarf pengakap sebenar).
# Jalur asal dibuang, bayang lipatan kain dikekalkan, kemudian jalur baharu dilukis. Titik dalam skala 3x dari (890, 760).
def skala3(ts): return np.array([(890 + x / 3, 760 + y / 3) for x, y in ts])
def isi(ts):
    t = np.zeros((2048, 2048), np.uint8); cv2.fillPoly(t, [np.round(skala3(ts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return t
KIRI = [(446, 425), (518, 415), (546, 640), (548, 800), (540, 1000), (536, 1100), (474, 1250), (452, 1200), (444, 1140), (416, 1040), (410, 830), (416, 600), (430, 480)]
KANAN = [(512, 415), (574, 428), (606, 500), (634, 600), (664, 780), (680, 900), (678, 1060), (662, 1240), (628, 1205), (582, 1100), (570, 1010), (556, 830), (543, 640)]
LEHER = [[(302, 278), (340, 190), (398, 186), (478, 265), (486, 292), (436, 304), (430, 322), (376, 330), (318, 306)], [(504, 292), (540, 240), (606, 176), (634, 200), (664, 265), (640, 308), (580, 330), (572, 298)]]
a = np.array(im.convert("RGB")).astype(np.float32); r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
baju = ((b_ - r_ > 40) & (g_ > 84)).astype(np.uint8)
_, lbl, st, _ = cv2.connectedComponentsWithStats(baju)
baju = cv2.GaussianBlur((baju * (st[lbl, 4] > 3000)).astype(np.float32), (0, 0), .8)
ekor = np.maximum(isi(KIRI), isi(KANAN)); leher = np.maximum(isi(LEHER[0]), isi(LEHER[1]))
kain = np.maximum(ekor, leher).astype(np.float32) / 255 * (1 - baju)
terang = a @ np.float32([.3, .59, .11])
lama = ((a.max(axis=2) > 105) & (kain > .2)).astype(np.uint8)
jingga = np.clip((cv2.GaussianBlur(((r_ - b_ > 60) & (leher > 0)).astype(np.float32), (0, 0), 1.8) - .5) * 2.4 + .5, 0, 1)
bayang = cv2.inpaint(np.clip(terang, 0, 255).astype(np.uint8), cv2.dilate(lama, np.ones((5, 5))), 7, cv2.INPAINT_TELEA).astype(np.float32)
bayang = np.clip((bayang / np.median(bayang[(kain > .9) & (lama == 0)])) ** .8, .45, 1.16)[..., None]
baru = np.tile(np.float32([36, 106, 144]), (2048, 2048, 1))
def warnai(top, w):
    global baru
    baru = baru * (1 - top[..., None]) + np.float32(w) * top[..., None]
for puncak, w in ((650, (206, 208, 92)), (830, (172, 206, 236)), (1010, (222, 78, 82))):
    for bentuk, tepi, cerun in ((KIRI, 390, 1.3), (KANAN, 700, 1.75)):
        x0 = 545; y1 = puncak - cerun * abs(tepi - x0)
        warnai(isi([(x0, puncak - 44), (tepi, y1 - 44), (tepi, y1), (x0, puncak)]).astype(np.float32) / 255 * (isi(bentuk) > 127), w)
warnai(jingga, (222, 78, 82))
a = a * (1 - kain[..., None]) + np.clip(baru * bayang, 0, 255) * kain[..., None]
im = Image.fromarray(a.astype(np.uint8)).convert("RGBA")

# ---------- Lencana daripada gambar rujukan sebenar ----------
def rujukan(nama, kotak, besar_):
    """Potong gambar rujukan kecil dan besarkan dengan licin."""
    g = np.array(Image.open(AKAR / f"rovi/{nama}").convert("RGB").crop(kotak)).astype(np.float32)
    g = cv2.resize(g, None, fx=besar_, fy=besar_, interpolation=cv2.INTER_CUBIC)
    return np.clip(g + .8 * (g - cv2.GaussianBlur(g, (0, 0), besar_ * .9)), 0, 255)
KIRA = np.float32([.3, .59, .11])

# Wogel: lambang daripada rujukan, tulisan PENGAKAP MALAYSIA, dibalut pada silinder menegak
W_, H_ = 92 * U, 50 * U; T = Image.new("RGBA", (W_, H_), (0, 0, 0, 0)); d = ImageDraw.Draw(T)
def badan_wogel(m, warna):  # sedikit tirus ke tepi, seperti yang sebenar
    xs = np.linspace(0, W_, 60); h_ = (24 - m - 3 * np.sin(np.abs(xs / W_ - .5) * math.pi) ** 2) * U
    d.polygon([(x, H_ / 2 - h) for x, h in zip(xs, h_)] + [(x, H_ / 2 + h) for x, h in zip(xs[::-1], h_[::-1])], fill=warna)
badan_wogel(0, (38, 104, 104, 255)); badan_wogel(1.9, (58, 68, 86, 255))
e = rujukan("wogel.png", (68, 20, 102, 57), 8) @ KIRA
yy, xx = np.mgrid[:e.shape[0], :e.shape[1]] / 8.; e[(np.hypot(xx - 16.4, yy - 18) > 15.7) & (yy < 28)] = 0  # buang hujung huruf rujukan
e = cv2.resize(np.clip((e - 105) / 75, 0, 1), (32 * U, 35 * U), interpolation=cv2.INTER_CUBIC)
lambang = e
T.alpha_composite(Image.fromarray(np.dstack([np.full((*e.shape, 3), 238, np.uint8), (np.clip(e, 0, 1) * 255).astype(np.uint8)])), (round(W_ / 2 - 15.6 * U), round(H_ / 2 - 17 * U)))
f = ImageFont.truetype(FON.replace("DejaVuSans-Bold", "../liberation/LiberationSans-Bold"), 52)
for tulis, pusat in (("PENGAKAP", -25.4), ("MALAYSIA", 25.4)):
    g = Image.new("RGBA", (round(f.getlength(tulis)), 60), (0, 0, 0, 0)); ImageDraw.Draw(g).text((g.width / 2, 30), tulis, font=f, fill=(238, 238, 238), anchor="mm")
    g = g.resize((18 * U, 60), Image.LANCZOS); T.alpha_composite(g, (round(W_ / 2 + (pusat - 9) * U), round(H_ / 2 - 30)))
jahit(im, np.array(T), (1015, 845, 1100, 915), (1028.5, 880), (1, 0), (0, 1), 29, 0, 0, kain=False)

# Lencana topi: sulaman emas atas tapak hitam, terus daripada rujukan
g = rujukan("lencana-topi.png", (22, 4, 112, 112), 11)
c = cv2.cvtColor(g.astype(np.uint8), cv2.COLOR_RGB2YCrCb); emas_ = np.clip((c[..., :1].astype(np.float32) - 45) / 70, 0, 1)  # ratakan hingar warna benang
c[..., 1:] = (np.float32([143, 98]) * emas_ + np.float32([128, 131]) * (1 - emas_)).astype(np.uint8); g = cv2.cvtColor(c, cv2.COLOR_YCrCb2RGB)
tp = ((np.array(Image.open(AKAR / "rovi/lencana-topi.png").convert("RGB").crop((22, 4, 112, 112))).astype(np.float32) @ KIRA) < 130).astype(np.uint8) * 255
garis = max(cv2.findContours(tp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
tp = np.zeros(g.shape[:2], np.uint8); cv2.fillPoly(tp, [((garis + .5) * 11).astype(np.int32)], 255)
tp = np.clip((cv2.GaussianBlur(cv2.erode(tp, np.ones((9, 9))).astype(np.float32), (0, 0), 14) - 127) * .12 + .5, 0, 1) * 255
jahit(im, np.dstack([g, tp]), (1100, 155, 1245, 325), (1171 - 400, 216), (.9986, .0523), (-.0523, .9986), 400, 0, 0, kain=False)
LENCANA_TOPI = len(tindih) - 1

# Lencana poket kiri mengikut maskot TIJ. Ruang di atas poket sengaja kosong.
g = rujukan("lencana-poket.png", (0, 0, 38, 50), 12); W_, H_ = 38 * 12, 50 * 12
# ratakan hingar JPEG kepada tiga warna sulaman: hitam, putih dan emas
c = cv2.GaussianBlur(g, (0, 0), 14); emas_ = np.clip((c[..., 0] - c[..., 2] - 18) / 22, 0, 1)[..., None]
k = np.clip((cv2.GaussianBlur(g @ KIRA, (0, 0), 3) - 62) / 95, 0, 1)[..., None]
yy, xx = np.mgrid[:H_, :W_] / 12.; k[((xx - 19.2) / 11.8) ** 2 + ((yy - 25.2) / 17.6) ** 2 > 1] = 0  # tepi luar sulaman: buang warna baju
g = np.float32([20, 22, 26]) * (1 - k) + (np.float32([240, 238, 240]) * (1 - emas_) + np.float32([222, 184, 74]) * emas_) * k
tp = np.zeros((H_, W_), np.uint8); q = np.linspace(0, math.pi, 40)
cx, y0, y1 = 19.2 * 12, 5.2 * 12, 45.2 * 12
sisi = [(14.6 * 12 * math.sin(x) ** 1.12, y0 + (y1 - y0) * (1 - math.cos(x)) / 2) for x in q]
cv2.fillPoly(tp, [np.int32([(cx + a_, y) for a_, y in sisi] + [(cx - a_, y) for a_, y in sisi[::-1]])], 255)
tp = cv2.GaussianBlur(tp, (0, 0), 3)
g = cv2.resize(np.dstack([g, tp]).astype(np.float32), None, fx=U * 1.62 / 12, fy=U * 1.62 / 12, interpolation=cv2.INTER_AREA)
jahit(im, g, (1140, 1000, 1205, 1085), (1171.5 - 200, 1042), (.9995, .03), (-.03, .9995), 200, 0, 0, kain=False)

# Kepala tali pinggang: buang corak rekaan AI, kemudian timbulkan lambang yang sama seperti pada wogel
# (gambar rujukan tali pinggang terlalu kecil untuk ditindih terus, tetapi menunjukkan lambang bunga lili dalam bulatan yang sama)
a = np.array(im.convert("RGB")); t = np.zeros((2048, 2048), np.uint8); cv2.ellipse(t, (1067, 1241), (22, 23), 0, 0, 360, 255, -1)
for x, y in ((1052, 1257), (1096, 1223)): cv2.circle(t, (x, y), 4, 255, -1)
bersih = cv2.inpaint(a, t, 5, cv2.INPAINT_TELEA).astype(np.float32); bersih = cv2.GaussianBlur(bersih, (0, 0), 3) + np.random.default_rng(5).normal(0, 2, (2048, 2048, 1))
w = cv2.GaussianBlur(t, (0, 0), 1.2)[..., None] / 255.; im = Image.fromarray(np.clip(a * (1 - w) + bersih * w, 0, 255).astype(np.uint8)).convert("RGBA")
b = (1015, 1200, 1120, 1280); m_ = np.zeros(((b[3] - b[1]) * S, (b[2] - b[0]) * S), np.float32)
g = cv2.resize(np.clip(lambang, 0, 1), (38 * S, 41 * S), interpolation=cv2.INTER_AREA)
y0, x0 = round((1220.5 - b[1]) * S), round((1067 - 18.6 - b[0]) * S); m_[y0:y0 + g.shape[0], x0:x0 + g.shape[1]] = g
h = cv2.GaussianBlur(m_, (0, 0), 1.8); cerun_ = (np.roll(h, (-2, -2), (0, 1)) - np.roll(h, (2, 2), (0, 1))) * 1.5
k = np.dstack([np.where(cerun_[..., None] > 0, 250, 30) * np.ones(3), np.clip(np.abs(cerun_) * 230, 0, 210)])
muka = np.dstack([np.full((*m_.shape, 3), 214.), cv2.GaussianBlur(m_, (0, 0), 1) * 70])
for x in (muka, k): tampal(im, Image.fromarray(x.astype(np.uint8)), b)

# Beret: biru gelap seperti rujukan (imej AI terlalu ungu)
a = np.array(im.convert("RGB")).astype(np.float32); t = np.zeros((2048, 2048), np.uint8)
cv2.fillPoly(t, [np.int32([(640, 100), (1400, 100), (1400, 420), (1290, 350), (1130, 325), (900, 330), (780, 380), (740, 440), (640, 440)])], 255)
w = np.clip((a[..., 2] - a[..., 0] - 8) / 14, 0, 1) * np.clip((135 - a[..., 1]) / 25, 0, 1) * (t > 0)
x0, y0, x1, y1 = 1100, 155, 1245, 325; w[y0:y1, x0:x1] *= 1 - np.array(tindih[LENCANA_TOPI][0].resize((x1 - x0, y1 - y0)))[..., 3] / 255.
w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 1.2)[..., None]
im = Image.fromarray(np.clip(a * (1 - w) + a * np.float32([.58, .8, .86]) * w, 0, 255).astype(np.uint8)).convert("RGBA")

asal_a = np.array(asal)
T_KEPALA_KASAR = np.zeros((2048, 2048), np.uint8); cv2.ellipse(T_KEPALA_KASAR, (1030, 520), (330, 268), 0, 0, 360, 255, -1)
im_asal = np.array(im.convert("RGB")).astype(np.float32); w = (np.where(dekat_tepi, luar_halus, 0) / 255.)[..., None]
im_asal = Image.fromarray((im_asal * (1 - w) + 254 * w).astype(np.uint8))  # latar putih dan bayang lantai asal, untuk JPEG
# Tepi siluet bercampur putih latar: gantikan dengan warna bahagian dalam yang terdekat
def bersih_tepi(rgb_, alfa_):
    dalam = cv2.erode((alfa_ > 250).astype(np.uint8), np.ones((3, 3)))
    _, lbl = cv2.distanceTransformWithLabels(1 - dalam, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(dalam > 0); peta = np.zeros(lbl.max() + 1, np.int64); peta[lbl[ys, xs]] = ys * 2048 + xs
    dekat = rgb_.reshape(-1, 3)[peta[lbl]]
    return np.where(((dalam == 0) & (alfa_ > 0))[..., None], dekat, rgb_).astype(rgb_.dtype)
# Beg galas: diambil daripada imej Rovi versi pertama (tools/rovi/rovi-beg.webp), yang badannya sejajar dengan imej ini.
# Beg menjadi lapisan di belakang badan; talinya dilukis pada baju. Titik `p650` relatif kepada (650, 700).
beg = np.array(Image.open(AKAR / "rovi/rovi-beg.webp").convert("RGB"))
def p650(ts): t = np.zeros((2048, 2048), np.uint8); cv2.fillPoly(t, [np.int32(ts) + np.int32([650, 700])], 255); return t
gelap = ((beg @ np.float32([.3, .59, .11]) < 112) & (beg.max(axis=2).astype(int) - beg.min(axis=2) < 45) & (beg[..., 2].astype(int) - beg[..., 0] < 31)).astype(np.uint8) * 255
gelap = cv2.morphologyEx(gelap, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
def terbesar(t, n=1):
    _, lbl, st, _ = cv2.connectedComponentsWithStats((t > 0).astype(np.uint8))
    return np.isin(lbl, 1 + np.argsort(-st[1:, 4])[:n]).astype(np.uint8) * 255
elips = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def halus(t, s=3.2):
    """Licinkan garis luar yang bergerigi: kabur, kemudian tajamkan semula di sekitar separuh."""
    t = cv2.GaussianBlur(cv2.erode(t, np.ones((3, 3))).astype(np.float32) / 255, (0, 0), s)
    return (np.clip((t - .5) * s * 1.6 + .5, 0, 1) * 255).astype(np.uint8)
T_BEG = p650([(252, 75), (177, 79), (134, 85), (110, 99), (101, 126), (100, 152), (108, 200), (92, 300), (91, 367), (74, 374), (68, 408), (62, 436), (66, 446), (73, 440), (75, 511), (94, 525), (102, 543), (134, 562), (182, 571), (182, 300), (182, 114), (252, 114)])
bukan = (T_BEG > 0) & (cv2.erode(gelap, np.ones((5, 5))) == 0)  # lengan baju lama di hadapan beg
beg_isi = beg.copy(); beg_isi[(bukan & (beg @ np.float32([.3, .59, .11]) > 80)) | (cv2.dilate((np.ptp(beg.astype(int), axis=2) > 34).astype(np.uint8), np.ones((5, 5))) > 0)] = (44, 55, 64)
isian = np.any(beg_isi != beg, axis=2) & (T_BEG > 0)
isian = cv2.morphologyEx(cv2.dilate(isian.astype(np.uint8), elips(7)), cv2.MORPH_CLOSE, elips(21)) > 0
w = cv2.GaussianBlur(isian.astype(np.float32), (0, 0), 5)[..., None]; w = np.where(isian[..., None], 1, w)
rng = np.random.default_rng(7); bintik = cv2.GaussianBlur(rng.normal(0, 1, (2048, 2048)).astype(np.float32), (0, 0), .9)[..., None] * 9
berat_ = cv2.GaussianBlur(((T_BEG > 0) & ~isian).astype(np.float32), (0, 0), 22)[..., None]
purata = cv2.GaussianBlur(beg * (((T_BEG > 0) & ~isian)[..., None]).astype(np.float32), (0, 0), 22) / np.maximum(berat_, .02)
beg_isi = np.where(berat_ > .02, beg_isi * (1 - w) + (purata + bintik) * w, beg_isi).clip(0, 255).astype(np.uint8)
T_BEG = halus(T_BEG, 5)
# Sedikit badan beg kelihatan di sebelah kanan kolar
siluet_epolet = np.zeros((2048, 2048), np.uint8)
c = halus(p650([(462, 74), (500, 81), (512, 84), (519, 92), (521, 112), (490, 114), (462, 105)]), 2)
depan = cv2.GaussianBlur(cv2.erode(np.where((np.mgrid[:2048, :2048][0] >= 781) & (asal_a.min(axis=2) > 185), 0, siluet).astype(np.uint8), elips(5)), (0, 0), .8)[..., None] / 255.  # badan dan kepala kekal di hadapan beg
w = np.where(gelap[..., None] > 0, beg, np.uint8([44, 52, 62])).astype(np.float32); w = np.clip(w * .8, 0, 70)
w = w * (1 - depan) + np.array(im.convert("RGB")) * depan; k = c[..., None] / 255.
im = Image.fromarray((np.array(im.convert("RGB")) * (1 - k) + w * k).astype(np.uint8)).convert("RGBA"); siluet_epolet = np.maximum(siluet_epolet, c)

# Epolet merah KELANA: melengkung mengikut bahu (menggantikan lidah epolet baju), di BAWAH tali beg.
# Tepi atas dan bawah setiap epolet, dari kolar ke hujung bahu. Tulisan menghala ke hujung bahu.
E = np.array(Image.open(AKAR / "rovi/epolet-kelana.png").convert("RGB")).astype(np.float32)
def lengkok(ts, n):
    ts = np.float32(ts); q = np.r_[0, np.cumsum(np.hypot(*np.diff(ts, axis=0).T))]; q /= q[-1]; h = np.linspace(0, 1, n)
    return np.stack([np.polyval(np.polyfit(q, ts[:, i], 3), h) for i in (0, 1)], 1)
b = (780, 780, 1260, 880)
for atas, bawah, songsang in (([(902, 799), (870, 803), (843, 811), (818, 823), (801, 838)], [(908, 824), (888, 829), (862, 839), (842, 848), (822, 861)], False),
                              ([(1143, 798), (1180, 803), (1206, 810), (1226, 822), (1238, 837)], [(1143, 822), (1176, 830), (1200, 839), (1216, 848), (1227, 859)], True)):
    n, m = 1100, 420; A, B_ = lengkok(atas, n), lengkok(bawah, n); v = np.linspace(0, 1, m)[None, :, None]
    P = (A[:, None] * (1 - v) + B_[:, None] * v - np.float32(b[:2])) * S  # kedudukan setiap titik epolet
    q = np.broadcast_to(np.linspace(0, 1, n)[:, None], (n, m)); vv = np.broadcast_to(v[..., 0], (n, m))
    lx, rx = 72 + (65 - 72) * q, 158 + (172 - 158) * q
    s = 1 - vv if songsang else vv
    w = cv2.remap(E, (lx + (rx - lx) * s).astype(np.float32), (4 + 225 * q).astype(np.float32), cv2.INTER_CUBIC)
    # silinder bahu: terang di atas, gelap ke tepi bawah dan ke hujung
    w = np.clip(w * (1.1 - .42 * vv ** 2 - .16 * q ** 3 - .25 * np.clip((.07 - vv) / .07, 0, 1))[..., None], 0, 255)
    uk = ((b[2] - b[0]) * S, (b[3] - b[1]) * S); jum = np.zeros((uk[1], uk[0], 4), np.float32)
    ix, iy = np.round(P[..., 0]).astype(int).ravel(), np.round(P[..., 1]).astype(int).ravel()
    np.add.at(jum, (iy, ix), np.c_[w.reshape(-1, 3), np.ones(n * m)])
    warna = jum[..., :3] / np.maximum(jum[..., 3:], 1)
    tp = np.zeros(uk[::-1], np.uint8); cv2.fillPoly(tp, [np.int32(np.r_[P[:, 0], P[::-1, -1]])], 255)
    tp = cv2.morphologyEx(tp, cv2.MORPH_OPEN, elips(25)); lubang = ((jum[..., 3] == 0) & (tp > 0)).astype(np.uint8)
    warna = cv2.inpaint(warna.astype(np.uint8), lubang, 3, cv2.INPAINT_TELEA); warna = cv2.GaussianBlur(warna, (0, 0), 1.2)
    tp = cv2.GaussianBlur(cv2.erode(tp, elips(5)), (0, 0), 1.5)
    sh = np.zeros((*tp.shape, 4), np.uint8); sh[..., :3] = (14, 34, 40); sh[..., 3] = np.roll(cv2.GaussianBlur(tp, (0, 0), 9), 12, axis=0) * .55
    tampal(im, Image.fromarray(sh), b); tampal(im, Image.fromarray(np.dstack([warna, tp])), b)
    c = np.zeros((2048, 2048), np.uint8); c[b[1]:b[3], b[0]:b[2]] = cv2.resize(tp, (b[2] - b[0], b[3] - b[1]), interpolation=cv2.INTER_AREA)
    siluet_epolet = np.maximum(siluet_epolet, c)
siluet = np.maximum(siluet, siluet_epolet)
n_tali = len(tindih)
TALI = (np.maximum(terbesar(np.minimum(gelap, p650([(175, 112), (178, 102), (189, 98), (215, 95), (228, 92), (236, 95), (240, 104), (246, 125), (250, 200), (236, 300), (212, 375), (170, 495), (130, 490), (165, 375), (172, 300), (182, 220)]))),
                        terbesar(np.minimum(gelap, p650([(503, 111), (490, 97), (515, 98), (530, 104), (546, 111), (556, 124), (568, 146), (580, 170), (589, 200), (594, 300), (595, 345), (589, 368), (612, 485), (578, 485), (560, 380), (555, 210), (541, 172), (526, 145), (516, 127)])))))
TALI[cv2.dilate((beg.min(axis=2) > 150).astype(np.uint8), np.ones((3, 3))) > 0] = 0
TALI = cv2.morphologyEx(cv2.morphologyEx(TALI, cv2.MORPH_CLOSE, elips(13)), cv2.MORPH_OPEN, elips(9))
TALI[1062:1086, 1231:1300] = 0  # benang terjuntai di bawah gancu
TALI = halus(terbesar(TALI, 2), 2.4)
beg_tali = cv2.inpaint(beg, cv2.dilate((beg.min(axis=2) > 120).astype(np.uint8), np.ones((3, 3))) * (cv2.dilate(TALI, np.ones((5, 5))) > 0), 4, cv2.INPAINT_TELEA)
a = np.array(im.convert("RGB"))
a = bersih_tepi(a, siluet); a = np.where((siluet == 0)[..., None] & (T_BEG > 0)[..., None], beg_isi, a).astype(np.float32)
teduh = np.roll(cv2.GaussianBlur(TALI, (0, 0), 7), (5, 3), axis=(0, 1)).astype(np.float32)[..., None] / 255
w = TALI.astype(np.float32)[..., None] / 255
a = a * (1 - .32 * teduh) * (1 - w) + beg_tali * w
im = Image.fromarray(a.astype(np.uint8)).convert("RGBA"); 
# Celah putih kecil (ketiak, kolar) jelas kelihatan di hadapan beg gelap: keluarkan daripada siluet
c = np.zeros((2048, 2048), np.uint8)
for x0, y0, x1, y1 in ((765, 1040, 865, 1125), (870, 740, 908, 792), (1130, 740, 1180, 800)): c[y0:y1, x0:x1] = 255
c[(asal_a.min(axis=2) < 215) | (T_KEPALA_KASAR > 0)] = 0
terang_im = np.array(im.convert("RGB")).min(axis=2)
for x0, y0, x1, y1, had in ((815, 1120, 838, 1245, 175),): c[y0:y1, x0:x1] = np.where(terang_im[y0:y1, x0:x1] > had, 255, c[y0:y1, x0:x1])
siluet = np.minimum(siluet, 255 - cv2.GaussianBlur(cv2.dilate(c, np.ones((3, 3))), (0, 0), 1))
siluet = np.maximum(np.maximum(siluet, TALI), siluet_epolet)

# ---------- Lapisan ----------
rgb = np.array(im.convert("RGB"))
def topeng(titik):
    t = np.zeros((2048, 2048), np.uint8); cv2.fillPoly(t, [np.array(titik, np.int32)], 255); return t
DAGU = [(860, 755), (880, 766), (900, 774), (940, 781), (1000, 787), (1060, 788), (1100, 785), (1125, 780), (1150, 773), (1180, 764), (1220, 750)]
T_KEPALA = topeng([(660, 100), (1375, 100), (1375, 765)] + DAGU[::-1] + [(660, 758)])
T_TANGAN = topeng([(1380, 500), (1700, 500), (1700, 790), (1565, 815), (1553, 822), (1535, 822), (1519, 818), (1505, 806), (1492, 797), (1478, 790), (1465, 788), (1452, 782), (1443, 770), (1437, 758), (1380, 700)])
T_LENGAN = topeng([(1379, 893), (1380, 925), (1388, 948), (1400, 961), (1412, 976), (1428, 987), (1445, 992), (1482, 998), (1700, 960), (1700, 500), (1379, 500)])
T_TONGKAT = topeng([(440, 560), (640, 560), (640, 1000), (655, 1034), (690, 1042), (703, 1047), (720, 1058), (735, 1077), (742, 1095), (744, 1115), (743, 1135), (740, 1152), (742, 1178), (700, 1200), (700, 1960), (440, 1960)])
lap = {}
def simpan(nama, warna, alfa): lap[nama] = np.dstack([warna, alfa])
sil = lambda t: np.minimum(siluet, t)
simpan("beg", beg_isi, T_BEG)

badan = rgb.copy(); alfa = siluet.copy()
for t in (T_KEPALA, T_LENGAN, T_TONGKAT): alfa[t > 0] = 0
# Sambung leher dan kolar ke atas supaya tiada ruang kosong apabila kepala senget
dy = np.interp(np.arange(2048), [p[0] for p in DAGU], [p[1] for p in DAGU]).astype(int)
for x in range(908, 1130):
    y = dy[x] + 5
    badan[y - 40:y, x] = badan[y, x]; alfa[y - 40:y, x] = alfa[y, x]
alfa[1440:] = 0
alfa[:784, :905] = 0; alfa[:784, 1134:] = 0  # sisa garis dagu di kiri/kanan kolar
# Buang serpihan tepi yang tertinggal: kekalkan komponen terbesar sahaja
_, lbl, st, _ = cv2.connectedComponentsWithStats((alfa > 60).astype(np.uint8))
utama = cv2.dilate((lbl == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((5, 5)))
alfa[utama == 0] = 0
simpan("badan", badan, alfa)

# Skrin muka dibersihkan, kemudian mata dan mulut menjadi lapisan cahaya
muka = np.zeros((2048, 2048), np.uint8)
for c, r in (((927, 527), (68, 90)), ((1149, 527), (68, 90)), ((1039, 650), (104, 60))): cv2.ellipse(muka, c, r, 0, 0, 360, 255, -1)
bersih = rgb.copy(); y0, y1, x0, x1 = 400, 740, 800, 1290
bersih[y0:y1, x0:x1] = cv2.inpaint(rgb[y0:y1, x0:x1], muka[y0:y1, x0:x1], 7, cv2.INPAINT_TELEA)
lembut = cv2.GaussianBlur(bersih, (0, 0), 9); w = cv2.GaussianBlur(muka, (0, 0), 4)[..., None] / 255
bersih = (bersih * (1 - w) + lembut * w).astype(np.uint8)
simpan("kepala", bersih, sil(T_KEPALA))
beza = np.clip(rgb.astype(float) - bersih, 0, 255); cahaya = np.clip(beza.max(axis=2) / 200, 0, 1) * np.clip((rgb[..., 2].astype(float) - rgb[..., 0] - 25) / 40, 0, 1)
warna = np.clip(bersih + beza / np.maximum(cahaya, .02)[..., None], 0, 255).astype(np.uint8)
for nama, x0, y0, x1, y1 in (("mata", 850, 430, 1225, 622), ("mulut", 930, 598, 1150, 712)):
    t = np.zeros((2048, 2048)); t[y0:y1, x0:x1] = 1
    simpan(nama, warna, (cahaya * t * 255 * (cahaya > .08)).astype(np.uint8))

simpan("tangan", rgb, sil(T_TANGAN))
lengan = rgb.copy(); alfa = sil(T_LENGAN); alfa[cv2.dilate(T_TANGAN, np.ones((7, 7))) > 0] = 0
sendi = np.zeros((2048, 2048), np.uint8); cv2.ellipse(sendi, (1500, 803), (52, 20), 28, 0, 360, 255, -1); sendi[T_TANGAN == 0] = 0
lengan[sendi > 0] = (30, 32, 40); alfa = np.maximum(alfa, sendi)
simpan("lengan", lengan, alfa)
# Cakera siku di atas lengan; bahagian yang dahulu terlindung diisi dengan pusingan 180 darjah
siku = rgb.copy(); cx, cy, r = 1388, 985, 27
for y in range(cy - r, cy + r + 1):
    for x in range(cx - r, cx + r + 1):
        if T_LENGAN[y, x]: siku[y, x] = rgb[2 * cy - y, 2 * cx - x]
t = np.zeros((2048, 2048), np.uint8); cv2.circle(t, (cx, cy), r, 255, -1, cv2.LINE_AA)
simpan("siku", siku, t)
alfa = sil(T_TONGKAT); alfa[1600:][np.ptp(rgb[1600:].astype(int), axis=2) < 30] = 0  # bayang di lantai
simpan("tongkat", rgb, alfa)

pos = {}
for nama, a in lap.items():
    ys, xs = np.where(a[..., 3] > 6); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
    p = Image.fromarray(a[y0:y1, x0:x1].astype(np.uint8), "RGBA").convert("RGBa")
    p = p.resize((round((x1 - x0) * SKALA), round((y1 - y0) * SKALA)), Image.LANCZOS).convert("RGBA")
    p.save(KELUAR / f"rovi-{nama}.webp", quality=86, method=6)
    pos[nama] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]

# Avatar bulat
badan_penuh = im.copy(); badan_penuh.putalpha(Image.fromarray(siluet))
penuh = Image.fromarray(np.dstack([beg_isi, T_BEG])); penuh.alpha_composite(badan_penuh); av = penuh.crop((625, 85, 1405, 865))
bg = Image.new("RGBA", av.size, (214, 238, 248, 255)); bg.alpha_composite(av)
bg.convert("RGB").resize((224, 224), Image.LANCZOS).save(KELUAR / "rovi-avatar.webp", quality=86)
if "--semak" in sys.argv: penuh.save("/tmp/rovi-penuh.png")

# JPEG resolusi tinggi untuk dikongsi: python3 tools/imej-rovi.py KELUAR --jpeg fail.jpg
if "--jpeg" in sys.argv:
    G = 2; N2 = 2048 * G
    besar = lambda x: cv2.resize(x, (N2, N2), interpolation=cv2.INTER_LANCZOS4)
    f = lambda x: np.clip(besar(x.astype(np.float32)) / 255, 0, 1)[..., None]
    dasar = np.array(im.convert("RGB")).astype(np.float32); putih = np.array(im_asal.convert("RGB")).astype(np.float32)
    # dalam zon beg, warna beg diteruskan di bawah baju supaya tiada garis putih di sempadan
    # luar siluet: latar putih asal + beg; dalam siluet: badan yang sudah lengkap
    s1, b1 = siluet.astype(np.float32)[..., None] / 255, T_BEG.astype(np.float32)[..., None] / 255
    luar = putih * (1 - b1) + beg_isi * b1
    dekat_beg = cv2.dilate(np.maximum(T_BEG, np.maximum(TALI, siluet_epolet)), np.ones((9, 9)))[..., None] > 0
    dekat_beg |= cv2.erode(siluet, np.ones((7, 7)))[..., None] > 254
    h = np.where(dekat_beg, luar * (1 - s1) + dasar * s1, putih)
    h = besar(h); h = np.clip(h + .55 * (h - cv2.GaussianBlur(h, (0, 0), 1.6)), 0, 255)
    tali2, ted2 = f(TALI), f(teduh[..., 0] * 255)
    for i, (lap_, b) in enumerate(tindih):
        l = np.array(lap_.resize(((b[2] - b[0]) * G, (b[3] - b[1]) * G), Image.LANCZOS)).astype(np.float32)
        k = (slice(b[1] * G, b[3] * G), slice(b[0] * G, b[2] * G)); w = l[..., 3:] / 255
        if i < n_tali: l = l * (1 - .32 * ted2[k]); w = w * (1 - tali2[k])
        h[k] = h[k] * (1 - w) + l[..., :3] * w
    # potret 4:5 dengan ruang di sekeliling
    J = Image.fromarray(np.clip(h, 0, 255).astype(np.uint8)).crop((500, 60, 3700, 4060))
    J.save(sys.argv[sys.argv.index("--jpeg") + 1], quality=95, subsampling=0, dpi=(300, 300), optimize=True)
print(json.dumps(pos))
