"""Tukar warna uniform Pengakap Kelana dalam logo HINEX kepada warna Tatacara Pakaian Seragam No. 3 (12 Ogos 2025):
beret Peacock Blue dan kemeja Emerald Sea (dipadankan dengan Kay-El). Piksel asal diwarnakan semula; bentuk tidak diubah.
Guna: python3 tools/warna-logo.py <logo asal 2496x1664> <keluaran.png>"""
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1]); assert a.shape[:2] == (1664, 2496)
h, s, v = [x.astype(np.float32) for x in cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2HSV))]; h *= 2; s /= 255; v /= 255
BERET = [(1036, 347, 1112, 402), (1192, 325, 1267, 376), (666, 542, 764, 592), (1772, 607, 1853, 650), (1566, 1021, 1602, 1048), (1637, 1036, 1663, 1056), (1708, 991, 1770, 1027), (1497, 1220, 1563, 1259)]
BAJU = [(1000, 420, 1165, 575), (1155, 405, 1325, 545), (620, 600, 800, 812), (1758, 655, 1880, 840), (1570, 1045, 1645, 1130), (1628, 1050, 1690, 1115), (1700, 1060, 1790, 1168), (1480, 1285, 1625, 1400)]
def topeng(kotak, syarat, paling):
    m = np.zeros(a.shape[:2], np.uint8)
    for x0, y0, x1, y1 in kotak:
        t = cv2.morphologyEx(syarat[y0:y1, x0:x1].astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3)))
        _, l, st, _ = cv2.connectedComponentsWithStats(t)
        for i in range(1, len(st)):
            if st[i, 4] >= paling: m[y0:y1, x0:x1][l == i] = 1
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7)[..., None]
b = topeng(BERET, (h > 168) & (h < 212) & (s > .35) & (v < .66), 90)
k = topeng(BAJU, (h > 157) & (h < 194) & (s > .22) & (v > .36), 60) * (1 - b)
beret = np.stack([18 + 120 * v, 8 + 78 * v, 2 + 46 * v], 2)  # BGR
baju = cv2.cvtColor(np.stack([np.full_like(h, 184 / 2), np.clip(s * .82, 0, 1) * 255, np.clip(v * 1.1, 0, .93) * 255], 2).astype(np.uint8), cv2.COLOR_HSV2BGR)
o = a * (1 - b) + beret * b; o = o * (1 - k) + baju * k
cv2.imwrite(sys.argv[2], np.clip(o, 0, 255).astype(np.uint8))
