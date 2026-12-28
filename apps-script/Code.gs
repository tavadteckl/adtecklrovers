/**
 * ADTEC KL Rovers – backend admin (Google Sheets + Apps Script)
 *
 * Fungsi:
 *  - doGet    : hidangkan laman utama, admin (?page=admin) dan HINEX (?page=hinex), atau JSON (?format=json).
 *  - adminApi : tindakan admin melalui google.script.run (dari ?page=admin).
 *  - doPost   : tindakan admin yang sama untuk salinan GitHub Pages (fetch).
 *
 * Pemasangan: lihat apps-script/PANDUAN-ADMIN.md
 */

const SHEETS = {
  hebahan: ["id", "tajuk", "kategori", "tarikh", "ringkasan", "pautan", "gambar", "sematkan", "papar"],
  organisasi: ["kumpulan", "jawatan", "nama", "nota", "gambar", "utama"],
  galeri: ["album_id", "album_tajuk", "album_tarikh", "album_keterangan", "src", "kapsyen"]
};
const KUMPULAN = ["pimpinan", "ppd", "ahliMajlis"];
const BOOL = ["sematkan", "papar", "utama"];
const FOLDER_NAME = "ADTEC KL Rovers – Gambar Laman";
/* Google Sheet pangkalan data laman */
const SPREADSHEET_ID = "1rZp08-Sqx_d_LpaUouU728D_DG1IhP9kRPiiuaWrRN8";

function ss_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/* ------------------------------------------------------------------ */
/* Sekali sahaja: jalankan fungsi ini dari editor untuk sediakan Sheet */
function pasang() {
  const ss = ss_();
  Object.keys(SHEETS).forEach((name) => {
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(SHEETS[name]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, SHEETS[name].length).setFontWeight("bold").setBackground("#180579").setFontColor("#ffffff");
    }
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("ADMIN_PASSWORD")) {
    props.setProperty("ADMIN_PASSWORD", "tukar-kata-laluan-ini");
  }
  folder_();
  Logger.log("Siap. Tukar kata laluan dalam Project Settings > Script properties > ADMIN_PASSWORD.");
}

/* ------------------------------------------------------------------ */
/* Laman awam, admin dan HINEX dihidangkan terus oleh Web App ini (HtmlService).
   ?format=json  -> data laman dalam JSON (untuk salinan GitHub Pages)
   ?page=admin   -> panel admin
   ?page=hinex   -> laman HINEX CAMP 2027
   (tiada)       -> laman utama */
const TAJUK = { index: "ADTEC KL Rovers", admin: "Admin · ADTEC KL Rovers", hinex: "HINEX CAMP 2027", tinjauan: "Tinjauan · HINEX CAMP 2027", muatturun: "Muat Turun · HINEX CAMP 2027" };
/* Halaman Google Sites yang membenam Web App ini (pautan dalam laman dibenam menghala ke sini) */
const SITES = "https://www.adtecklrovers.my";

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.format === "json") return json_({ ok: true, data: baca_() });
  const page = { admin: "admin", hinex: "hinex", hinex2027: "hinex", tinjauan: "tinjauan", muatturun: "muatturun", "muat-turun": "muatturun" }[p.page] || "index";
  return halaman_(page);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/* JSON selamat untuk diletak dalam <script> */
function selamat_(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function siteAsas_() {
  return JSON.parse(JSON.stringify(SITE_DATA));
}

/* Data asas (data/site.json) + data Google Sheet; bahagian Sheet yang tidak kosong menggantikan data asas */
function dataLaman_() {
  const data = siteAsas_();
  let live = null;
  try { live = baca_(); } catch (err) { console.warn("Sheet tidak dapat dibaca: " + err); }
  if (live) {
    ["hebahan", "pimpinan", "ppd", "ahliMajlis", "galeri"].forEach((k) => {
      if (Array.isArray(live[k]) && live[k].length) data[k] = live[k];
    });
  }
  data.aktiviti = data.aktiviti || [];
  return data;
}

function halaman_(page) {
  const t = HtmlService.createTemplateFromFile("web/page_" + (page === "tinjauan" || page === "muatturun" ? "hinex" : page));
  /* URL awam tanpa /a/<domain>/ supaya pelawat luar organisasi tidak diminta log masuk */
  const base = ScriptApp.getService().getUrl().replace(/\/a\/(macros\/)?[^/]+\/macros\//, "/macros/");
  t.env = selamat_({ base: base, page: page, sites: SITES });
  t.data = page === "index" ? selamat_(dataLaman_()) : "null";
  t.site = page === "admin" ? selamat_(siteAsas_()) : "null";
  return t.evaluate()
    .setTitle(TAJUK[page])
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* Dipanggil oleh admin melalui google.script.run */
function adminApi(req) {
  return proses_(req || {});
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, ralat: "Permintaan tidak sah." });
  }
  if (req && req.tindakan === "maklum_balas") return json_(maklumBalas(req));
  return json_(proses_(req));
}

/* ------------------------------------------------------------------ */
/* Borang aduan & maklum balas HINEX CAMP 2027 (awam, tanpa kata laluan).
   Dipanggil melalui google.script.run (laman Apps Script) atau doPost (GitHub Pages).
   Perlu kebenaran script.send_mail: pemilik skrip jalankan mana-mana fungsi sekali di editor. */
const EMEL_URUS_SETIA_HINEX = "adtecklrovers@gmail.com";

/* Jalankan SEKALI dari editor Apps Script (pilih fungsi ini > Run > Review permissions)
   untuk memberi kebenaran menghantar e-mel. Tidak menghantar apa-apa e-mel. */
function izinkanEmel() {
  Logger.log("Kuota e-mel harian berbaki: " + MailApp.getRemainingDailyQuota());
}

function maklumBalas(req) {
  req = req || {};
  const t = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
  const v = {
    nama: t(req.nama, 100), emel: t(req.emel, 120), telefon: t(req.telefon, 30),
    jenis: req.jenis === "Aduan" ? "Aduan" : "Maklum Balas", mesej: t(req.mesej, 3000), halaman: t(req.halaman, 300)
  };
  if (t(req.laman, 200)) return { ok: true }; /* perangkap bot: abaikan secara senyap */
  if (!v.nama || !v.mesej || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.emel)) return { ok: false, ralat: "Sila lengkapkan nama, e-mel yang sah dan mesej." };

  /* Had ringkas: 5 mesej sejam bagi setiap e-mel pengirim */
  const cache = CacheService.getScriptCache();
  const kunci = "fb_" + Utilities.base64EncodeWebSafe(v.emel.toLowerCase()).slice(0, 200);
  const kiraan = Number(cache.get(kunci) || 0);
  if (kiraan >= 5) return { ok: false, ralat: "Terlalu banyak mesej. Cuba lagi kemudian." };
  cache.put(kunci, String(kiraan + 1), 3600);

  const masa = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "d/M/yyyy HH:mm");
  const badan = [
    "Jenis   : " + v.jenis, "Nama    : " + v.nama, "E-mel   : " + v.emel,
    "Telefon : " + (v.telefon || "-"), "Masa    : " + masa, "", v.mesej, "", "--", "Dihantar melalui borang laman HINEX CAMP 2027" + (v.halaman ? " (" + v.halaman + ")" : "")
  ].join("\n");
  try {
    MailApp.sendEmail({
      to: EMEL_URUS_SETIA_HINEX, replyTo: v.emel, name: "Laman HINEX CAMP 2027",
      subject: "[HINEX CAMP 2027] " + v.jenis + " – " + v.nama, body: badan
    });
  } catch (err) {
    return { ok: false, ralat: "E-mel tidak dapat dihantar: " + (err && err.message || err) };
  }
  return { ok: true };
}

function proses_(req) {
  if (!sahkan_(req.kataLaluan)) {
    Utilities.sleep(800);
    return { ok: false, ralat: "Kata laluan salah." };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    switch (req.tindakan) {
      case "log_masuk":
        return { ok: true, data: baca_() };
      case "simpan":
        tulis_(req.data || {});
        return { ok: true, data: baca_() };
      case "muat_naik":
        return { ok: true, url: muatNaik_(req.nama, req.jenis, req.base64) };
      default:
        return { ok: false, ralat: "Tindakan tidak dikenali." };
    }
  } catch (err) {
    return { ok: false, ralat: String(err && err.message || err) };
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ */
function sahkan_(pw) {
  const sebenar = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
  return !!sebenar && typeof pw === "string" && pw === sebenar;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function rows_(name) {
  const sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
  const head = vals.shift();
  return vals
    .filter((r) => r.some((c) => String(c).trim() !== ""))
    .map((r) => {
      const o = {};
      head.forEach((h, i) => {
        let v = r[i] == null ? "" : String(r[i]).trim();
        if (BOOL.indexOf(h) > -1) v = /^(true|ya|yes|1|benar)$/i.test(v);
        o[h] = v;
      });
      return o;
    });
}

function baca_() {
  const org = { pimpinan: [], ppd: [], ahliMajlis: [] };
  rows_("organisasi").forEach((r) => {
    const k = KUMPULAN.indexOf(r.kumpulan) > -1 ? r.kumpulan : "ahliMajlis";
    org[k].push({ jawatan: r.jawatan, nama: r.nama, nota: r.nota, gambar: r.gambar, utama: r.utama });
  });
  const albums = [];
  const byId = {};
  rows_("galeri").forEach((r) => {
    const id = r.album_id || "album";
    if (!byId[id]) {
      byId[id] = { id: id, tajuk: r.album_tajuk || id, tarikh: r.album_tarikh, keterangan: r.album_keterangan, gambar: [] };
      albums.push(byId[id]);
    }
    if (r.src) byId[id].gambar.push({ src: r.src, kapsyen: r.kapsyen });
  });
  return {
    kemaskini: new Date().toISOString(),
    hebahan: rows_("hebahan"),
    pimpinan: org.pimpinan,
    ppd: org.ppd,
    ahliMajlis: org.ahliMajlis,
    galeri: albums
  };
}

function tulisSheet_(name, objs) {
  const ss = ss_();
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  const head = SHEETS[name];
  sh.clearContents();
  const out = [head].concat(objs.map((o) => head.map((h) => {
    const v = o[h];
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    return v == null ? "" : String(v);
  })));
  sh.getRange(1, 1, out.length, head.length).setNumberFormat("@").setValues(out);
  sh.setFrozenRows(1);
}

function tulis_(d) {
  if (Array.isArray(d.hebahan)) {
    tulisSheet_("hebahan", d.hebahan.map((h, i) => Object.assign({}, h, { id: h.id || "h" + Date.now() + i })));
  }
  if (d.pimpinan || d.ppd || d.ahliMajlis) {
    const rows = [];
    KUMPULAN.forEach((k) => (d[k] || []).forEach((p) => rows.push(Object.assign({ kumpulan: k }, typeof p === "string" ? { nama: p } : p))));
    tulisSheet_("organisasi", rows);
  }
  if (Array.isArray(d.galeri)) {
    const rows = [];
    d.galeri.forEach((a) => (a.gambar || []).forEach((g) => rows.push({
      album_id: a.id, album_tajuk: a.tajuk, album_tarikh: a.tarikh, album_keterangan: a.keterangan, src: g.src, kapsyen: g.kapsyen
    })));
    tulisSheet_("galeri", rows);
  }
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOLDER_ID");
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* folder dipadam: cipta semula */ }
  }
  const f = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty("FOLDER_ID", f.getId());
  return f;
}

function muatNaik_(nama, jenis, base64) {
  if (!base64) throw new Error("Tiada fail.");
  if (!/^image\/(jpeg|png|webp)$/.test(jenis || "")) throw new Error("Hanya gambar JPG, PNG atau WEBP.");
  const bytes = Utilities.base64Decode(base64);
  if (bytes.length > 8 * 1024 * 1024) throw new Error("Gambar melebihi 8 MB.");
  const nm = String(nama || "gambar").replace(/[^\w.\-]+/g, "_").slice(0, 80);
  const file = folder_().createFile(Utilities.newBlob(bytes, jenis, Date.now() + "-" + nm));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w1600";
}
