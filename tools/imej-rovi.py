#!/usr/bin/env python3
"""Hasilkan lapisan Rovi yang boleh digerakkan daripada tools/rovi/rovi-asal.webp.

  pip install pillow numpy opencv-python-headless
  python3 tools/imej-rovi.py [folder_keluaran]

1. Tindih lencana yang herot dalam imej janaan AI: KELANASISWA, tag HINEX di lengan, bendera Malaysia, lencana ungu,
   tanda nama, warna skarf, epolet KELANA dan beg galas.
2. Buang latar putih dan asingkan badan, kepala, mata, mulut, lengan bawah, tapak tangan, siku dan lengan bertongkat.
3. Simpan assets/img/site/rovi-*.webp dan cetak kedudukan setiap lapisan untuk LAPIS dalam assets/js/rovi.js.

Rujukan uniform: Tatacara Pemakaian Pakaian Seragam No. 3, Persekutuan Pengakap Malaysia (12 Ogos 2025), bahagian 6.2.9
Pengakap Kelana (Perdana). Fail tools/rovi/pk-*.png diambil terus daripada buku itu.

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
# Warna kemeja (Emerald Sea) dan seluar (Aspen Green) dipadankan dengan gambar uniform sebenar, muka surat 102
sebelum = a.copy()
t = poli([(690, 1010), (740, 1040), (800, 1120), (838, 1215), (1235, 1215), (1262, 1080), (1350, 1050), (1415, 960), (1400, 880), (1262, 800), (1180, 770), (870, 770), (780, 850)])
w = np.clip((a[..., 2] - a[..., 0] - 14) / 16, 0, 1) * np.clip((a[..., 1] - 38) / 30, 0, 1) * (t > 0) * (a[..., 2] - a[..., 1] < 26)
w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), .8)[..., None]; c = a * np.float32([1.15, 1.25, 1.255]); c = np.where(c > 215, 215 + (c - 215) * .5, c)
a = a * (1 - w) + c * w
w = np.clip((a[..., 1] - a[..., 0] - 8) / 12, 0, 1); w[:1215] = 0; w[1880:] = 0; w[:, :655] = 0
w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), .8)[..., None]; a = a * (1 - w) + a * np.float32([1.02, 1.05, 1.17]) * w
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
luar_halus = cv2.GaussianBlur(luar_, (0, 0), .8); dekat_tepi = (cv2.dilate(buang_, np.ones((3, 3))) > 0) | (luar_ > 0)
siluet = np.where(cv2.dilate(buang_, np.ones((3, 3))) > 0, 255 - luar_halus, np.minimum(siluet, 255 - luar_halus)).astype(np.uint8)

# Lencana lengan "dijahit": tekstur rata dibalut pada silinder lengan baju, kemudian diberi bayang lipatan kain,
# tepi timbul dan bayang jatuh. `asalan` = titik pada tepi luar lengan, `lebar_` = arah merentas lengan (dari tepi luar),
# `panjang` = arah sepanjang lengan, J = jejari lengan. Tekstur U piksel bagi setiap piksel imej; pusatnya di (lengkok0, s0).
U = 8
def jahit(im, tek, b, asalan, lebar_, panjang, J, lengkok0, s0, melintang=True, kain=True, lentur=0):
    yy, xx = np.mgrid[b[1]:b[3]:1 / S, b[0]:b[2]:1 / S].astype(np.float32)
    dx, dy = xx - asalan[0], yy - asalan[1]
    u = dx * lebar_[0] + dy * lebar_[1]; s = dx * panjang[0] + dy * panjang[1]
    sudut_ = np.arcsin(np.clip((u - J) / J, -.999, .999)); q = (J * sudut_ - lengkok0) * U
    s = (s - s0 - lentur * J * (1 - np.cos(sudut_))) * U  # lentur: gelang lengan kelihatan melengkung apabila lengan menghala ke penonton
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

# Lengan kanan pemakai. Tag bahu KELANASISWA: bentuk, warna dan kedudukan tag nama negeri/daerah (Gambar rajah 22 dan 193):
# biru kehijauan, bingkai hijau gelap, huruf kuning, melengkung ke atas tepat di bawah epolet.
HIJAU, BIRU_TAG, KUNING = (12, 61, 52, 255), (23, 103, 125, 255), (246, 236, 38, 255)
LIB = FON.replace("DejaVuSans-Bold", "../liberation/LiberationSans-Bold")
def tag_bahu(tulis, besar_):
    W_, H_ = 100 * U, 60 * U; T = Image.new("RGBA", (W_ * 2, H_ * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(T); V = 2 * U
    R_, TB, SD = 66, 15.5, 33.5; px, py = W_, 14 * V + R_ * V  # jejari luar, tebal dan separuh sudut tag
    def tag(r0, r1, sd, w): d.polygon([(px + r * V * math.sin(math.radians(q)), py - r * V * math.cos(math.radians(q))) for r, qs in ((r1, np.linspace(-sd, sd, 80)), (r0, np.linspace(sd, -sd, 80))) for q in qs], fill=w)
    tag(R_ - TB, R_, SD, HIJAU); tag(R_ - TB + 1.7, R_ - 1.7, SD - 1.7, BIRU_TAG)
    f = ImageFont.truetype(LIB, round(besar_ * V)); r = (R_ - TB / 2) * V
    lebar = [f.getlength(h) for h in tulis]; q = -sum(lebar) / r / 2
    for h, w in zip(tulis, lebar):
        g = Image.new("RGBA", (400, 400), (0, 0, 0, 0)); ImageDraw.Draw(g).text((200, 200 + .36 * besar_ * V), h, font=f, fill=KUNING, anchor="ms")
        s = q + w / r / 2; g = g.rotate(-math.degrees(s), resample=Image.BICUBIC)
        T.alpha_composite(g, (round(px + r * math.sin(s)) - 200, round(py - r * math.cos(s)) - 200)); q += w / r
    return np.array(T.resize((W_, H_), Image.LANCZOS))
PAKSI = ((745, 925), (.807, .59), (-.59, .807), 73)
# Susunan seperti Gambar rajah 193: dua tag melengkung, kemudian tag segi empat di tempat abjad pasukan
jahit(im, tag_bahu("KELANASISWA", 8.3), (690, 800, 880, 1040), *PAKSI, -47.5, -72)
jahit(im, tag_bahu("ADTEC KL", 9.6), (690, 800, 880, 1040), *PAKSI, -46.5, -53)
T = Image.new("RGBA", (46 * U, 22 * U), (0, 0, 0, 0)); d = ImageDraw.Draw(T)
d.rectangle((2 * U, 2 * U, 44 * U, 20 * U), fill=HIJAU); d.rectangle((3.7 * U, 3.7 * U, 42.3 * U, 18.3 * U), fill=BIRU_TAG)
d.text((23 * U, 11.2 * U), "HINEX", font=ImageFont.truetype(LIB, round(11 * U)), fill=KUNING, anchor="mm")
jahit(im, np.array(T), (690, 800, 880, 1040), *PAKSI, -44, -37)
# Ruang di atas tanda nama sengaja dikosongkan (arahan pengguna); lencana HINEX hanya pada lengan kanan

def rujukan(nama, kotak, besar_):
    """Potong gambar rujukan kecil dan besarkan dengan licin."""
    g = np.array(Image.open(AKAR / f"rovi/{nama}").convert("RGB").crop(kotak)).astype(np.float32)
    g = cv2.resize(g, None, fx=besar_, fy=besar_, interpolation=cv2.INTER_CUBIC)
    return np.clip(g + .8 * (g - cv2.GaussianBlur(g, (0, 0), besar_ * .9)), 0, 255)
KIRA = np.float32([.3, .59, .11])
def wajib(nama, tinggi):
    """Lencana daripada buku tatacara, dipotong daripada latar putih; `tinggi` dalam piksel imej asal."""
    g = np.array(Image.open(AKAR / f"rovi/{nama}").convert("RGB")).astype(np.float32); g = cv2.resize(g, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
    m = (cv2.GaussianBlur(g, (0, 0), 2).min(axis=2) < 150).astype(np.uint8)
    garis = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    garis = cv2.convexHull(garis); x, y, w_, h_ = cv2.boundingRect(garis); m = np.zeros_like(m); cv2.fillPoly(m, [garis], 255)
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((7, 7))), (0, 0), 2); k = tinggi * U / h_
    g = cv2.resize(np.dstack([g, m]).astype(np.float32)[y:y + h_, x:x + w_], None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    return np.clip(cv2.copyMakeBorder(g, 16, 16, 16, 16, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)), 0, 255)

# Bendera Malaysia (Gambar rajah 21 dan 194): bahagian atas lengan kiri, terus di bawah epolet, bingkai hijau gelap,
# membalut ke belakang lengan seperti Gambar rajah 195; bulan dan bintang kekal di hadapan
T = Image.fromarray(wajib("pk-bendera.png", 36).astype(np.uint8)).rotate(-13, expand=True, resample=Image.BICUBIC)
jahit(im, np.array(T)[:, ::-1], (1205, 815, 1355, 965), (1225, 828.5), (-.412, .911), (.911, .412), 75, -75, 58, lentur=.32)

# Tanda nama: biru kehijauan, bingkai hijau gelap, huruf putih (rujukan: tag nama sebenar)
N = Image.new("RGB", (1088, 344), (12, 61, 52)); d = ImageDraw.Draw(N)
d.rectangle((30, 30, 1057, 313), fill=(16, 119, 144))
d.text((544, 174), "KAY-EL", font=ImageFont.truetype(FON.replace("DejaVuSans-Bold", "../liberation/LiberationSans-Bold"), 196), fill="white", anchor="mm")
b = (890, 900, 1010, 950)
sudut = np.float32([(902.5, 912.5), (993.8, 910.2), (994.6, 939.4), (904, 942.6)])
P = cv2.getPerspectiveTransform(np.float32([(0, 0), (1088, 0), (1088, 344), (0, 344)]), (sudut - np.float32(b[:2])) * S)
w = cv2.warpPerspective(np.array(N.convert("RGBA").filter(ImageFilter.GaussianBlur(1.5))), P, ((b[2] - b[0]) * S, (b[3] - b[1]) * S), flags=cv2.INTER_AREA)
tampal(im, Image.fromarray(w), b)

# Skarf (Gambar rajah 34, 192 dan 195): biru gelap, jalur kuning, putih, merah dan kuning bertulisan; gulungan leher merah dan putih.
# Jalur asal dibuang, bayang lipatan kain dikekalkan, kemudian jalur baharu dilukis. Titik dalam skala 3x dari (890, 760).
def skala3(ts): return np.array([(890 + x / 3, 760 + y / 3) for x, y in ts])
def isi(ts):
    t = np.zeros((2048, 2048), np.uint8); cv2.fillPoly(t, [np.round(skala3(ts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return t
KIRI = [(446, 425), (518, 415), (546, 640), (548, 800), (540, 1000), (536, 1100), (474, 1250), (452, 1200), (444, 1140), (416, 1040), (410, 830), (416, 600), (430, 480)]
KANAN = [(512, 415), (574, 428), (606, 500), (634, 600), (664, 780), (680, 900), (678, 1060), (662, 1240), (628, 1205), (582, 1100), (570, 1010), (556, 830), (543, 640)]
LEHER = [[(302, 278), (340, 190), (398, 186), (478, 265), (486, 292), (436, 304), (430, 322), (376, 330), (318, 306)], [(504, 292), (540, 240), (606, 176), (634, 200), (664, 265), (640, 308), (580, 330), (572, 298)]]
a = sebelum; r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]  # topeng dikira sebelum warna kemeja dicerahkan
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
baru = np.tile(np.float32([38, 80, 112]), (2048, 2048, 1))
def warnai(top, w):
    global baru
    baru = baru * (1 - top[..., None]) + np.float32(w) * top[..., None]
xx = (np.mgrid[:2048, :2048][1] - 890) * 3
putih_ = np.clip((np.abs(xx - 503) - 105) / 6, 0, 1).astype(np.float32)
warnai(jingga * (1 - putih_), (214, 44, 56)); warnai(jingga * putih_, (232, 238, 242))
a = np.array(im.convert("RGB")).astype(np.float32)
a = a * (1 - kain[..., None]) + np.clip(baru * bayang, 0, 255) * kain[..., None]
im = Image.fromarray(a.astype(np.uint8)).convert("RGBA")
# Jalur ekor skarf dilukis 4x supaya tulisannya tajam, kemudian diberi bayang lipatan kain yang sama
b = (1015, 890, 1130, 1185); uk = ((b[2] - b[0]) * S, (b[3] - b[1]) * S); jum = np.zeros((uk[1], uk[0], 4), np.float32); TJ = 14.5
for bentuk, arah, cerun, tulis in ((KIRI, -1, 1.3, "PENGAKAP MALAYSIA"), (KANAN, 1, 1.75, "PENGAKAP MALAYSIA")):
    m = cv2.resize(isi(bentuk)[b[1]:b[3], b[0]:b[2]], uk, interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    for puncak, w, h in ((640, (232, 222, 48), (24, 50, 70)), (790, (236, 241, 244), (24, 50, 70)), (940, (222, 44, 56), (255, 255, 255)), (1090, (232, 222, 48), (24, 50, 70))):
        tek = Image.new("RGBA", (1600, round(TJ * 16)), (*w, 255)); d = ImageDraw.Draw(tek); d.rectangle((0, 0, 1600, 9), fill=(20, 48, 66)); d.rectangle((0, TJ * 16 - 10, 1600, TJ * 16), fill=(20, 48, 66))
        fj = ImageFont.truetype(LIB, 100); d.text((1030 if arah < 0 else 570, TJ * 8 + 2), tulis, font=fj, fill=h, anchor="mm")
        # tekstur: lebar 1600 = 62 px mendatar, condong mengikut lipatan; (x0, y0) = puncak V di tengah skarf
        x0, y0 = 890 + 545 / 3 - b[0], 760 + (puncak - 44) / 3 - b[1]; L_ = 62
        kiri_, kanan_ = (x0 - L_, x0) if arah < 0 else (x0, x0 + L_)
        yk, yn = (y0 - cerun * L_, y0) if arah < 0 else (y0, y0 - cerun * L_)
        P = cv2.getAffineTransform(np.float32([(0, 0), (1600, 0), (0, TJ * 16)]), np.float32([(kiri_, yk), (kanan_, yn), (kiri_, yk + TJ)]) * S)
        g = cv2.warpAffine(np.array(tek).astype(np.float32), P, uk, flags=cv2.INTER_AREA); al = g[..., 3:] / 255 * m[..., None]
        jum[..., :3] = jum[..., :3] * (1 - al) + g[..., :3] / np.maximum(g[..., 3:] / 255, .01) * al; jum[..., 3:] = np.maximum(jum[..., 3:], al * 255)
k = lambda x: cv2.resize(x[b[1]:b[3], b[0]:b[2]].astype(np.float32), uk, interpolation=cv2.INTER_CUBIC)
jum[..., :3] = np.clip(jum[..., :3] / np.maximum(jum[..., 3:] / 255, .01) * np.clip(k(bayang[..., 0]), .5, 1.06)[..., None], 0, 255); jum[..., 3] *= np.clip(k(kain), 0, 1)
tampal(im, Image.fromarray(jum.astype(np.uint8)), b)

# ---------- Lencana daripada gambar rujukan sebenar ----------

# Wogel rasmi (Gambar rajah 35): hijau gelap, bingkai biru kehijauan, lambang putih; bahagian tengahnya dibalut pada silinder menegak
g = np.array(Image.open(AKAR / "rovi/pk-wogel.png").convert("RGB").crop((92, 4, 446, 220))).astype(np.float32)
g[88:112, :104] = g[84, 60]; g[88:112, 246:] = g[84, 60]  # seperti pada gambar 195, hanya lambang kelihatan dari hadapan
g = cv2.resize(g, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC); m = (cv2.GaussianBlur(g, (0, 0), 2).min(axis=2) < 128).astype(np.uint8) * 255
m = cv2.morphologyEx(cv2.copyMakeBorder(m, 0, 0, 200, 200, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, np.ones((9, 9)))[:, 200:-200]
garis = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); m = np.zeros_like(m); cv2.fillPoly(m, [garis], 255)
g = np.dstack([g, cv2.GaussianBlur(cv2.erode(m, np.ones((7, 7))), (0, 0), 2)]).astype(np.float32)
k = 49 * U / g.shape[0]; g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
jahit(im, np.clip(cv2.copyMakeBorder(g, 8, 8, 0, 0, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)), 0, 255), (1015, 840, 1100, 920), (1028.5, 880), (1, 0), (0, 1), 29, 0, 0, kain=False)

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

# Lencana Keahlian di tengah poket kiri; ruang di atas poket sengaja kosong. Lencana WOSM pada penutup poket kanan, sebelah skaf.
jahit(im, wajib("pk-keahlian.png", 68), (1135, 990, 1210, 1090), (1171 - 200, 1041), (.9998, .02), (-.02, .9998), 200, 0, 0, kain=False)
jahit(im, wajib("pk-wosm.png", 28), (955, 945, 1005, 997), (980 - 200, 971), (.9999, -.012), (.012, .9999), 200, 0, 0, kain=False)

# Kepala tali pinggang emas berlogo Pengakap untuk Pengakap Kelana (Gambar rajah 38)
g = np.array(Image.open(AKAR / "rovi/pk-gancu.png").convert("RGB")).astype(np.float32)
b = (1015, 1200, 1120, 1280); lebar_g, tinggi_g = 760, 520
P = cv2.getPerspectiveTransform(np.float32([(110.5, 50.5), (395, 56), (368.5, 246), (117, 249.5)]), np.float32([(0, 0), (lebar_g, 0), (lebar_g, tinggi_g), (0, tinggi_g)]))
g = np.clip(cv2.warpPerspective(g, P, (lebar_g, tinggi_g), flags=cv2.INTER_CUBIC) * np.float32([1.0, .95, .74]), 0, 255)
m = Image.new("L", (lebar_g, tinggi_g), 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, lebar_g - 4, tinggi_g - 4), 42, fill=255)
P = cv2.getPerspectiveTransform(np.float32([(0, 0), (lebar_g, 0), (lebar_g, tinggi_g), (0, tinggi_g)]), (np.float32([(1028.6, 1214.2), (1104.6, 1213.8), (1104.8, 1266.6), (1029.2, 1267)]) - np.float32(b[:2])) * S)
g = cv2.warpPerspective(np.dstack([g, np.array(m)]).astype(np.float32), P, ((b[2] - b[0]) * S, (b[3] - b[1]) * S), flags=cv2.INTER_AREA)
g[..., :3] /= np.maximum(g[..., 3:] / 255, .01)
tampal(im, Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)), b)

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
E = np.array(Image.open(AKAR / "rovi/pk-epolet.png").convert("RGB")).astype(np.float32)  # Gambar rajah 190
def lengkok(ts, n):
    ts = np.float32(ts); q = np.r_[0, np.cumsum(np.hypot(*np.diff(ts, axis=0).T))]; q /= q[-1]; h = np.linspace(0, 1, n)
    return np.stack([np.polyval(np.polyfit(q, ts[:, i], 3), h) for i in (0, 1)], 1)
b = (780, 780, 1260, 880)
for atas, bawah, songsang in (([(902, 799), (870, 803), (843, 810), (815, 822), (796, 837)], [(910, 827), (890, 832), (864, 842), (843, 852), (823, 866)], False),
                              ([(1143, 798), (1180, 803), (1207, 809), (1230, 821), (1243, 836)], [(1141, 825), (1174, 833), (1197, 842), (1213, 852), (1225, 865)], True)):
    n, m = 1100, 420; A, B_ = lengkok(atas, n), lengkok(bawah, n); v = np.linspace(0, 1, m)[None, :, None]
    P = (A[:, None] * (1 - v) + B_[:, None] * v - np.float32(b[:2])) * S  # kedudukan setiap titik epolet
    q = np.broadcast_to(np.linspace(0, 1, n)[:, None], (n, m)); vv = np.broadcast_to(v[..., 0], (n, m))
    # nisbah asal dikekalkan di hujung bahu supaya lambang dan KELANA kelihatan penuh di luar tali beg; selebihnya merah kosong
    pj = np.hypot(*np.diff((A + B_) / 2, axis=0).T).sum(); lb = np.hypot(*(A[-1] - B_[-1])); baris = np.maximum(341 - (1 - q) * pj * 182 / lb, 60)
    tepi_ = (346 - baris) * 14 / 346; lx, rx = 5 + tepi_, 189 - tepi_
    s = 1 - vv if songsang else vv
    w = cv2.remap(E, (lx + (rx - lx) * s).astype(np.float32), baris.astype(np.float32), cv2.INTER_CUBIC)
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
# Tali rambu merah di bahu kiri. Bentuk, tebal dan panjang diukur daripada maskot TIJ (Awang Nelang), hanya warnanya merah:
# tebal 7.7% lebar baju, gelung kecil, gelang perak bulat di paras tali pinggang, dan lima utas jumbai sepanjang 24% lebar baju.
# Tali keluar dari bawah epolet, di hadapan tali beg, di sisi luar poket supaya lencana Keahlian tidak terlindung.
b = (1125, 800, 1255, 1330); uk = ((b[2] - b[0]) * S, (b[3] - b[1]) * S); rb = np.zeros((uk[1], uk[0], 4), np.float32); MERAH = np.float32([206, 24, 38])
gy, gx = np.mgrid[:uk[1], :uk[0]].astype(np.float32)
def helai(x, y, pj, lb, sd, warna=MERAH, serat=1.0):
    """Satu helai tali: elips berbentuk gelendong dengan bayang silinder dan serat benang."""
    global rb
    x, y, pj, lb = x * S, y * S, pj * S, lb * S; r = int(pj + 6)
    k = (slice(max(int(y) - r, 0), int(y) + r), slice(max(int(x) - r, 0), int(x) + r)); dx, dy = gx[k] - x, gy[k] - y
    u = dx * math.cos(sd) + dy * math.sin(sd); v = -dx * math.sin(sd) + dy * math.cos(sd); j = np.sqrt((u / pj) ** 2 + (v / lb) ** 2)
    al = np.clip((1 - j) * lb * .9, 0, 1)[..., None]; h = np.sqrt(np.clip(1 - np.minimum(j, 1) ** 2, 0, 1))
    c = .42 + .62 * h - .16 * (v / lb) * np.sign(math.cos(sd)) + serat * .07 * np.sin((u * .55 + v * 1.5) * 1.1)
    kilat = np.clip(h - .86, 0, 1)[..., None] * 230
    rb[k] = rb[k] * (1 - al) + np.dstack([np.clip(warna * c[..., None] + kilat, 0, 255), np.full(h.shape, 255.)]) * al
def laluan(ts, langkah):
    ts = np.float32(ts); q = np.r_[0, np.cumsum(np.hypot(*np.diff(ts, axis=0).T))]; n = int(q[-1] / langkah); h = np.linspace(0, q[-1], n)
    x, y = (np.polyval(np.polyfit(q, ts[:, i], 5), h) for i in (0, 1)); return x, y, np.arctan2(np.gradient(y), np.gradient(x))
xs, ys, sds = laluan([(1153, 812), (1164, 850), (1184, 900), (1202, 950), (1212, 1010), (1213, 1070), (1207, 1120), (1201, 1160)], 4.1)
for i, (x, y, sd) in enumerate(zip(xs, ys, sds)):  # pintalan tebal: utas kiri dan kanan bersilih ganti
    g = 1 if i % 2 else -1; jr = 6.7 if i < len(xs) - 3 else 5.2
    helai(x - b[0] - g * jr * math.sin(sd), y - b[1] + g * jr * math.cos(sd), 10.6, 4.9, sd - g * .66)
x0, y0 = xs[-1] - b[0], ys[-1] - b[1]
def utas(x1, x2, ya, yb, lb, gelap_):
    """Satu utas jumbai: tiub lurus yang mengembang ke bawah, hujungnya dipotong rata."""
    global rb
    t = np.clip((gy / S - ya) / (yb - ya), 0, 1); v = (gx / S - (x1 + (x2 - x1) * t)) / (lb * (.82 + .18 * t))
    al = np.clip((1 - np.abs(v)) * lb * S * .8, 0, 1) * np.clip((gy / S - ya) * S, 0, 1) * np.clip((yb - 1.1 * v ** 2 - gy / S) * S, 0, 1)
    c = .46 + .6 * np.sqrt(np.clip(1 - v ** 2, 0, 1)) - .12 * v + .035 * np.sin(v * 11 + gy * .05); c *= gelap_ * (.72 + .28 * np.clip(t * 5, 0, 1))
    kilat = np.exp(-((v + .3) / .22) ** 2) * 34 + 30 * np.clip((t - .975) / .025, 0, 1)
    al = al[..., None]; rb = rb * (1 - al) + np.dstack([np.clip(MERAH * c[..., None] + kilat[..., None], 0, 255), np.full(t.shape, 255.)]) * al
ym = y0 + 48
for x1, x2, yb, g in ((-5, -10, 87, .8), (6, 11.5, 86, .8), (-9, -18.5, 85, .97), (9.5, 21, 84, .95), (0, 1, 89, 1.04)): utas(x0 + x1, x0 + x2, ym, ym + yb, 4.9, g)
for q in np.linspace(0, math.tau, 26): helai(x0 + 8.3 * math.sin(q), y0 + 19.5 - 9.6 * math.cos(q), 4.6, 4.2, q, serat=.5)  # gelung kecil di atas gelang
dx, dy = gx / S - x0, gy / S - (y0 + 40.5); j = np.sqrt((dx / 15.6) ** 2 + (dy / 13.2) ** 2); al = np.clip((1 - j) * 48, 0, 1)[..., None]
h = np.sqrt(np.clip(1 - np.minimum(j, 1) ** 2, 0, 1)); t = dy / 13.2; gs = lambda x_, y_, r_, k_: np.exp(-(((dx - x_) / r_) ** 2 + ((dy - y_) / k_) ** 2))
c = 78 + 118 * h - 62 * np.exp(-((t - .22) / .2) ** 2) * h + 30 * np.exp(-((t - .72) / .16) ** 2) + 150 * gs(3.5, -4.5, 4.4, 3.4) + 85 * gs(-6.5, -5.5, 3, 3.4) - 45 * gs(-1.8, -4, 1.7, 5)
pantul = np.clip(np.exp(-((t - .8) / .2) ** 2), 0, 1)[..., None] * .28  # pantulan merah jumbai pada gelang
c = np.clip(c[..., None] * np.float32([.99, 1, 1.02]), 0, 255); c = c * (1 - pantul) + MERAH * pantul
rb = rb * (1 - al) + np.dstack([c, np.full(h.shape, 255.)]) * al
ep = cv2.resize(siluet_epolet[b[1]:b[3], b[0]:b[2]], uk, interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255; ep[80 * S:] = 0
al = rb[..., 3] * (1 - ep); rb[..., :3] /= np.maximum(rb[..., 3:] / 255, .01); rb[..., 3] = al
sh = np.zeros_like(rb); sh[..., :3] = (16, 34, 42); sh[..., 3] = np.roll(cv2.GaussianBlur(al, (0, 0), 9), (10, -9), (0, 1)) * .55 * (1 - ep); sh[:12] = 0; sh[:, -10:] = 0
for x in (sh, rb): tampal(im, Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)), b)
siluet_rambu = np.zeros((2048, 2048), np.uint8); siluet_rambu[b[1]:b[3], b[0]:b[2]] = cv2.resize(np.clip(al, 0, 255).astype(np.uint8), (b[2] - b[0], b[3] - b[1]), interpolation=cv2.INTER_AREA)
# Celah putih kecil (ketiak, kolar) jelas kelihatan di hadapan beg gelap: keluarkan daripada siluet
c = np.zeros((2048, 2048), np.uint8)
for x0, y0, x1, y1 in ((765, 1040, 865, 1125), (870, 740, 908, 792), (1130, 740, 1180, 800)): c[y0:y1, x0:x1] = 255
c[(asal_a.min(axis=2) < 215) | (T_KEPALA_KASAR > 0)] = 0
terang_im = np.array(im.convert("RGB")).min(axis=2)
for x0, y0, x1, y1, had in ((815, 1120, 838, 1245, 175),): c[y0:y1, x0:x1] = np.where(terang_im[y0:y1, x0:x1] > had, 255, c[y0:y1, x0:x1])
siluet = np.minimum(siluet, 255 - cv2.GaussianBlur(cv2.dilate(c, np.ones((3, 3))), (0, 0), 1))
siluet = np.maximum(np.maximum(np.maximum(siluet, TALI), siluet_epolet), siluet_rambu)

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
# "tiang" = tongkat yang dipanjangkan ke atas untuk bendera: tekstur kayu 586-870 disalin dua kali ke atas mengikut condong tongkat
tiang = lap["tongkat"].astype(np.float32)
for naik in (215, 430):
    potong = lap["tongkat"][580:872, 440:600].astype(np.float32); geser = -round(naik * .117)
    y0, x0 = 580 - naik, 440 + geser; w = np.ones(292, np.float32); w[-26:] = np.linspace(1, 0, 26)
    if naik == 215: tiang[580:646, 440:600] *= np.linspace(0, 1, 66)[:, None, None] ** .5
    else: tiang[365:431, 415:575] *= np.linspace(0, 1, 66)[:, None, None] ** .5
    sasar = tiang[y0:y0 + 292, x0:x0 + 160]; al = potong[..., 3:] / 255 * w[:, None, None]
    ab = sasar[..., 3:] / 255 * (1 - al); jum = np.maximum(al + ab, 1e-3)
    tiang[y0:y0 + 292, x0:x0 + 160] = np.dstack([(potong[..., :3] * al + sasar[..., :3] * ab) / jum, jum * 255 * (jum > .01)])
lap["tiang"] = np.clip(tiang, 0, 255).astype(np.uint8)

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
