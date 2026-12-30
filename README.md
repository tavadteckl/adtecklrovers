# ADTEC KL Rovers

Laman web rasmi **Kelanasiswa Malaysia ADTEC KL** (ADTEC KL Rovers), dibina semula daripada laman Google Sites asal sebagai laman statik berasaskan tab.

**Alamat rasmi:** <https://www.adtecklrovers.my> (juga `adtecklrovers.my`), HINEX CAMP 2027 di
<https://www.adtecklrovers.my/hinex2027> dan borang tinjauan di <https://www.adtecklrovers.my/hinex2027/tinjauan>.

## Struktur
- `index.html`: tujuh tab, iaitu Utama, Aktiviti, Organisasi, Acara, Mengenai, Galeri, dan Sertai & Hubungi. Setiap tab boleh dipaut terus, contohnya `#galeri`.
- `admin.html`: panel admin untuk hebahan, carta organisasi (nama, jawatan, gambar) dan galeri aktiviti lepas.
- `data/site.json`: kandungan asas dan sandaran.
- `assets/js/config.js`: URL Web App Apps Script. Jika kosong, laman menggunakan `data/site.json` sahaja.
- `assets/js/boot.js`: memuatkan data (Google Sheets dahulu, kemudian site.json) dan menjalankan `app.js`.
- `assets/js/rovi.js` + `assets/css/rovi.css`: Kay-El (nama kod: rovi), robot pemandu laman utama dan laman HINEX (`hinex2027/`), serta banner jemputan HINEX di laman utama (soal jawab BM/EN, lawatan berpandu, suara). Jawapan dibina daripada data laman sahaja: `data/site.json`/Google Sheets, takwim dalam `app.js` dan `hinex2027/assets/js/data.js`. Suara Osman, Yasmin, Sonia, Ryan, Luna dan Wayne dibekalkan oleh Microsoft Edge pada komputer; pelayar lain (termasuk Edge pada telefon) menggunakan suara peranti dan memaparkan makluman dengan butang "Buka dalam Edge" (Windows) atau "Salin pautan".
- `tools/imej-rovi.py`: menjana lapisan Rovi yang bergerak (`assets/img/site/rovi-*.webp`) daripada `tools/rovi/rovi-asal.webp`, termasuk menindih lencana, logo HINEX dan bendera yang tepat.
- `apps-script/`: backend Google Apps Script (projek clasp) yang terikat pada Google Sheet pangkalan data. Rujuk [apps-script/PANDUAN-ADMIN.md](apps-script/PANDUAN-ADMIN.md).
- `hinex2027/`: laman HINEX CAMP 2027.
- `assets/img/`: letakkan logo rasmi di sini (`logo-pengakap-laut.png`, `logo-pengakap-udara.png`).

## Paparan
Laman diterbitkan melalui GitHub Pages (cabang `main`, folder akar).
Untuk uji secara setempat: `python3 -m http.server` kemudian buka <http://localhost:8000>.

## Nota
Gambar dan logo unit masih dipautkan terus daripada Google Sites asal. Jika laman asal dipadam, muat naik gambar ke `assets/img/` dan kemas kini pautan dalam `index.html`.
