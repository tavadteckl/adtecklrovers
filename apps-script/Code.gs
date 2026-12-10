/**
 * ADTEC KL Rovers – backend admin (Google Sheets + Apps Script)
 *
 * Fungsi:
 *  - doGet  : pulangkan data laman (hebahan, organisasi, galeri) dalam JSON. Awam.
 *  - doPost : tindakan admin (semak kata laluan, simpan data, muat naik gambar ke Drive).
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
const SPREADSHEET_ID = "1PQQPw1LbeH2HZ1WhieRkvCaqqtvLbyna62gBXraZix0";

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
      sh.getRange(1, 1, 1, SHEETS[name].length).setFontWeight("bold").setBackground("#0b1f3a").setFontColor("#ffffff");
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
function doGet() {
  return json_({ ok: true, data: baca_() });
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, ralat: "Permintaan tidak sah." });
  }
  if (!sahkan_(req.kataLaluan)) {
    Utilities.sleep(800);
    return json_({ ok: false, ralat: "Kata laluan salah." });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    switch (req.tindakan) {
      case "log_masuk":
        return json_({ ok: true, data: baca_() });
      case "simpan":
        tulis_(req.data || {});
        return json_({ ok: true, data: baca_() });
      case "muat_naik":
        return json_({ ok: true, url: muatNaik_(req.nama, req.jenis, req.base64) });
      default:
        return json_({ ok: false, ralat: "Tindakan tidak dikenali." });
    }
  } catch (err) {
    return json_({ ok: false, ralat: String(err && err.message || err) });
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
