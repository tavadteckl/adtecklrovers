# ADTEC KL Rovers

Laman web rasmi **Kelanasiswa Malaysia ADTEC KL** (ADTEC KL Rovers), dibina semula daripada laman Google Sites asal
(<https://sites.google.com/view/adtecklrovers>) sebagai laman statik berasaskan tab.

## Struktur
- `index.html` – enam tab: Utama, Aktiviti, Organisasi, Acara, Mengenai, Sertai & Hubungi (boleh dipaut terus, cth. `#organisasi`).
- `assets/js/data.js` – senarai aktiviti dan organisasi. **Kemas kini nama/jawatan di sini sahaja.**
- `assets/js/app.js` – navigasi tab, carian, penanda minat aktiviti, lightbox galeri.
- `assets/css/style.css` – gaya laman.
- `assets/img/` – letak logo rasmi di sini:
  - `logo-pengakap-laut.png`
  - `logo-pengakap-udara.png`

## Paparan
Laman diterbitkan melalui GitHub Pages (cabang `main`, folder akar).
Untuk uji secara setempat: `python3 -m http.server` kemudian buka <http://localhost:8000>.

## Nota
Gambar dan logo unit masih dipautkan terus daripada Google Sites asal. Jika laman asal dipadam, muat naik gambar ke `assets/img/` dan kemas kini pautan dalam `index.html`.
