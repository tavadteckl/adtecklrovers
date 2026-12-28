# Panduan Admin ADTEC KL Rovers (Google Sheets + Apps Script + clasp)

## Laman utama kini dihidangkan oleh Apps Script

Seluruh laman dihidangkan terus oleh Web App Apps Script yang sama (HtmlService):

| Halaman | URL |
|---|---|
| Laman utama | `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec` |
| Admin | `…/exec?page=admin` |
| HINEX CAMP 2027 | `…/exec?page=hinex` |
| Data JSON (untuk salinan GitHub Pages) | `…/exec?format=json` |

Sumber laman masih disunting di repo (`index.html`, `admin.html`, `hinex2027/`, `assets/`, `data/site.json`).
`npm run push` menjalankan `build.js`, yang menjana `apps-script/web/*.html` dan `SiteData.gs`, kemudian menghantarnya dengan clasp.
Selepas itu jalankan `npm run redeploy` supaya URL kekal sama. Fail yang dijana tidak di-commit.

Nota teknikal:
- JS dihantar dalam bentuk base64 dan dijalankan di pelayar, kerana HtmlService merosakkan sesetengah JS sebaris (contohnya regex yang mengandungi `//`).
- Admin dalam Apps Script menggunakan `google.script.run` (fungsi `adminApi`), jadi URL Web App tidak perlu dimasukkan.
- Pautan dalaman (`hinex2027/`, `admin.html`, `./`) ditukar oleh `shim.js` kepada `?page=…` dan dibuka di tetingkap atas.

### Benam dalam Google Sites
1. Buka Google Sites, klik **Insert → Embed → By URL**, tampal URL `/exec`, pilih **Whole page**.
2. Regangkan kotak benam supaya penuh lebar dan cukup tinggi, kemudian **Publish**.
Kekangan: laman berada dalam iframe (skrol dalam kotak), dan Google memaparkan sepanduk "This application was created by a Google Apps Script user" di atas laman.

Laman awam (GitHub Pages) membaca kandungan daripada Google Sheet:
<https://docs.google.com/spreadsheets/d/1rZp08-Sqx_d_LpaUouU728D_DG1IhP9kRPiiuaWrRN8/edit>

Admin mengemas kini kandungan melalui `admin.html`. Perubahan disimpan ke Sheet dan gambar disimpan ke Google Drive (folder *ADTEC KL Rovers – Gambar Laman*). Laman awam terus memaparkan perubahan tersebut, tanpa perlu commit ke GitHub.

```
admin.html ──POST (kata laluan)──► Apps Script Web App ──► Google Sheet (hebahan / organisasi / galeri)
                                                    └────► Google Drive (gambar)
index.html ──GET────────────────► Apps Script Web App ──► JSON
           └─ jika gagal/kosong ─► data/site.json (sandaran dalam repo)
```

## A. Pasang sekali sahaja (clasp)

Keperluan: Node.js 20 ke atas dan akaun Google yang memiliki Sheet di atas.

1. Aktifkan Apps Script API untuk akaun anda di <https://script.google.com/home/usersettings> dan tetapkan kepada **On**.
2. Klon repo dan masuk ke folder ini:
   ```bash
   git clone https://github.com/tavadteckl/adtecklrovers.git
   cd adtecklrovers/apps-script
   npm install
   ```
3. Log masuk dengan akaun Google anda:
   ```bash
   npx clasp login
   ```
4. Cipta projek Apps Script yang **terikat pada Sheet** tersebut. Langkah ini menghasilkan fail `.clasp.json`:
   ```bash
   npm run create
   ```
   Jika clasp menulis semula `appsscript.json`, pulihkan versi repo dengan `git checkout -- appsscript.json`.
   *Jika skrip sudah wujud dalam Sheet*, langkau langkah ini. Salin `.clasp.json.example` kepada `.clasp.json`, kemudian isi `scriptId` (dari Apps Script: Project Settings → Script ID).
5. Hantar kod ke Google:
   ```bash
   npm run push
   ```
6. Buka editor (`npm run open`), pilih fungsi **`pasang`**, kemudian tekan **Run**. Benarkan akses (Sheets dan Drive) apabila diminta.
   Fungsi ini menyediakan tab `hebahan`, `organisasi` dan `galeri` dalam Sheet, serta folder gambar dalam Drive.
7. **Tukar kata laluan admin.** Pergi ke Project Settings → Script properties → `ADMIN_PASSWORD`, kemudian tukar nilai `tukar-kata-laluan-ini` kepada kata laluan yang kukuh.
8. Deploy sebagai Web App:
   ```bash
   npm run deploy
   ```
   Salin **Deployment ID**. URL Web App ialah `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`.
   Anda juga boleh deploy melalui editor: Deploy → New deployment → Web app. Tetapkan *Execute as: Me* dan *Who has access: Anyone*.
9. Masukkan URL tersebut dalam `assets/js/config.js`:
   ```js
   window.ROVERS_CONFIG = { APPS_SCRIPT_URL: "https://script.google.com/macros/s/XXXX/exec" };
   ```
   Kemudian commit dan push ke `main`.
10. Buka `https://<laman-anda>/admin.html`, masukkan URL dan kata laluan, kemudian tekan **Import kandungan semasa** → **Simpan & Terbit**. Sheet kini mengandungi semua data laman.

## B. Kemas kini kod backend selepas ini

```bash
cd apps-script
npm run push
npm run redeploy
```
Gunakan `redeploy` supaya URL Web App kekal sama.

## C. Penggunaan harian (admin)

| Tab admin | Apa yang boleh diubah |
|---|---|
| Hebahan | Tajuk, kategori, tarikh, ringkasan, pautan, gambar, *Sematkan* (dipaparkan dahulu) dan *Papar* (sembunyi tanpa padam) |
| Organisasi | Nama, jawatan, nota dan gambar bagi Kepimpinan Utama, Pesuruhjaya & Penolong, serta Ahli Majlis. Susunan boleh diubah dengan ↑ ↓ |
| Galeri | Album aktiviti lepas (nama, tarikh, keterangan) dan muat naik banyak gambar serentak, dengan kapsyen |

Gambar dikecilkan secara automatik (maksimum 1600 px, JPEG) sebelum dimuat naik.
Sheet juga boleh disunting terus. Jangan ubah baris pertama (tajuk lajur).

## D. Keselamatan

- Kata laluan hanya disemak di pelayan Apps Script. Kata laluan itu tidak disimpan dalam repo.
- Web App berjalan sebagai pemilik Sheet. Oleh itu, kongsi kata laluan admin hanya dengan pentadbir yang dipercayai, dan tukar kata laluan jika ada AJK yang bertukar.
- Fail `.clasp.json` dan `.clasprc.json` tidak di-commit (rujuk `.gitignore`).
