/* =========================================================
   ROVI: pemandu laman ADTEC KL Rovers (soal jawab, navigasi, lawatan berpandu, suara)

   - Nama paparan maskot ialah "Kay-El" (dahulu Rovi). Nama fail, kelas CSS dan kunci storan kekal "rovi".
   - Jawapan dijana HANYA daripada data laman: window.ROVERS (data/site.json + Google Sheets),
     takwim (app.js), window.HINEX (hinex2027/assets/js/data.js) dan pautan dalam index.html.
     Tiada AI luar, tiada kunci API dan soalan pelawat tidak dihantar ke mana-mana pelayan.
   - Jika fakta tiada, Rovi menyatakannya dan memberi saluran hubungan. JANGAN tambah jawapan tekaan.
   - Suara guna Web Speech API pelayar. Osman, Yasmin, Ryan, Sonia, Wayne dan Luna ialah suara
     "Online (Natural)" yang dibekalkan oleh Microsoft Edge pada KOMPUTER; pelayar lain guna suara peranti.
     Edge pada telefon tidak membekalkannya (Android: senarai suara kosong; iPhone/iPad: enjin Safari).
   ========================================================= */
(() => {
  "use strict";
  /* HX = laman HINEX (hinex2027/): fakta HINEX sahaja. SOLO = halaman tinjauan / muat turun berasingan (tiada tab). */
  const HX = !window.ROVERS && !!window.HINEX, SOLO = HX && /\bsolo-/.test(document.documentElement.className);
  const D = window.ROVERS || (HX ? {} : null), H = window.HINEX || null, kongsi = window.__rovers || {};
  if (!D || document.getElementById("rovi")) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const simpan = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storan disekat dalam iframe */ } } };
  const bhs = () => (window.I18N && window.I18N.lang === "en" ? "en" : "ms");
  const L = (ms, en) => (bhs() === "en" ? en : ms);
  const tj = (s) => (window.I18N ? window.I18N.t(s) : s);

  const EMEL = "adtecklrovers@gmail.com", BORANG = "https://bit.ly/ahliADTECKLROVERS";
  /* Laluan gambar ditulis penuh supaya build.js boleh menukarnya kepada URL GitHub Pages */
  const gbr = (f) => (HX && !/^https?:/.test(f) ? "../" + f : f);
  const AVATAR = gbr("assets/img/site/rovi-avatar.webp");
  const BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* ---------- Tarikh ---------- */
  const iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  const kini = () => iso(new Date());
  const tarikh = (a, b) => {
    const N = L(BULAN, MONTH), x = a.split("-").map(Number), y = (b || a).split("-").map(Number);
    const p = (z, thn) => `${z[2]} ${N[z[1] - 1]}${thn ? " " + z[0] : ""}`;
    if (!b || a === b) return p(x, 1);
    if (x[0] === y[0] && x[1] === y[1]) return `${x[2]}–${p(y, 1)}`;
    return `${p(x, x[0] !== y[0])} – ${p(y, 1)}`;
  };

  /* ---------- Tindakan (butang di bawah jawapan) ---------- */
  const tab = (id, sub, teks) => ({ jenis: "tab", id, sub, teks });
  const url = (href, teks) => ({ jenis: "url", href, teks });
  const tanya = (teks) => ({ jenis: "tanya", teks });
  const rekodBtn = (cari, teks) => ({ jenis: "rekod", cari, teks });
  const bDaftar = () => url(BORANG, L("Buka borang ahli", "Open membership form"));
  const bHubungi = () => tab("sertai", "", L("Sertai & Hubungi", "Join & Contact"));
  const bEmel = () => url("mailto:" + EMEL, L("Hantar emel", "Send an email"));
  /* Di laman utama: pautan ke laman HINEX. Di laman HINEX: terus buka tab (dan sub-tab) berkenaan. */
  const TAB_HX = { utama: ["Utama", "Home"], mengenai: ["Tentang HINEX CAMP", "About HINEX CAMP"], program: ["Lihat Program", "See the Programme"], pendaftaran: ["Maklumat Pendaftaran", "Registration info"], penaja: ["Penaja", "Sponsors"], muatturun: ["Muat Turun", "Downloads"], media: ["Media", "Media"], faq: ["Soalan Lazim", "FAQ"], hubungi: ["Hubungi Urus Setia", "Contact the secretariat"] };
  function bHinex(h, teks, sub) {
    const id = (h || "").slice(1) || "utama";
    if (!HX || SOLO) return url((HX ? "../" : "") + "hinex2027/" + (h || ""), teks || L("Laman HINEX CAMP", "HINEX CAMP site"));
    return id === "tinjauan" ? { jenis: "tinjauan", teks } : tab(id, sub, teks || L(...TAB_HX[id]));
  }
  const bRekod = () => tab("acara", "lepas", L("Senarai Aktiviti", "Activity List"));
  const bTakwim = () => tab("acara", "takwim", L("Buka Takwim", "Open Calendar"));
  const tiada = (apa) => ({
    t: apa ? L(`Maaf, maklumat tentang ${apa[0]} belum ada dalam laman ini, jadi saya tidak mahu meneka.`, `Sorry, this site does not have information on ${apa[1]} yet, so I would rather not guess.`)
      : L("Maaf, saya tidak menemui jawapannya dalam laman ini, jadi saya tidak mahu meneka.", "Sorry, I could not find that on this site, so I would rather not guess."),
    n: HX ? L(`Sila tanya urus setia melalui WhatsApp atau emel ${EMEL}.`, `Please ask the secretariat by WhatsApp or email at ${EMEL}.`) : L(`Sila tanya unit melalui emel ${EMEL}.`, `Please ask the unit by email at ${EMEL}.`), a: HX ? [url("https://wa.me/" + H.whatsapp, "WhatsApp"), bHinex("#hubungi")] : [bEmel(), bHubungi()]
  });

  /* ---------- Bahan carian: setiap fakta laman menjadi satu dokumen ---------- */
  const R = (D.rekod || []).slice().sort((a, b) => a.mula.localeCompare(b.mula));
  const T = kongsi.takwim || {};
  const orang = [].concat(D.pimpinan || [], D.ppd || [], (D.ahliMajlis || []).map((p) => (typeof p === "string" ? { nama: p, jawatan: "Ahli Majlis Pengakap Daerah" } : p)));
  const dok = [];
  const masuk = (jenis, teks, x) => dok.push(Object.assign({ jenis, kata: new Set(norm(teks).split(" ")) }, x));
  R.forEach((r) => masuk("rekod", [r.nama, r.kategori, r.tempat, r.anjuran, r.kerjasama, r.mula.slice(0, 4)].join(" "), { r }));
  Object.keys(T).forEach((y) => T[y].forEach((m, i) => m[0].forEach((p) => { if (p[0] !== "TBA") masuk("takwim", [p[0], p[2] || "", BULAN[i], y].join(" "), { p, m: i, y: +y }); })));
  orang.forEach((p) => masuk("orang", [p.nama, p.jawatan, p.nota || ""].join(" "), { o: p }));
  if (H) {
    (H.jawatankuasa || []).forEach((p) => masuk("orangHinex", p.nama + " hinex " + p.jawatan, { o: p }));
    (H.jkKecil || []).forEach((k) => masuk("jk", k.join(" ") + " hinex", { k }));
    if (HX) (H.modul || []).filter((m) => m.sah).forEach((m) => masuk("modul", m.nama + " hinex", { mo: m }));
  }
  (D.hebahan || []).filter((h) => h.papar !== false && !/coming soon/i.test(h.ringkasan || "")).forEach((h) => masuk("hebahan", [h.tajuk, h.kategori, window.I18N ? window.I18N.alt(h.tajuk) : ""].join(" "), { h }));
  const kapsyen = new Set();
  (D.galeri || []).forEach((g) => (g.gambar || []).forEach((x) => { const s = x.kapsyen || g.tajuk; if (!kapsyen.has(s)) { kapsyen.add(s); masuk("galeri", [s, g.tajuk, "gambar foto poster"].join(" "), { nama: s, album: g.id }); } }));
  $$(".pdp__card[data-slide]").forEach((b) => masuk("slaid", b.dataset.title + " slaid pdp", { b, nama: b.dataset.title }));
  const pautanAda = new Set();
  $$("#pdp .pdp__list a, #pdp .pdp__quick a, #pdp .pdp__card--form, #sertai .links a, .mega a, .footer a").forEach((a) => {
    const href = a.getAttribute("href"), b = a.querySelector("b"), nama = (b || a).textContent.trim().replace(/\s+/g, " ");
    if (!/^https?:/.test(href) || pautanAda.has(href)) return;
    pautanAda.add(href);
    const ms = window.I18N ? window.I18N.alt(nama) : "";
    masuk("pautan", [nama, ms, a.closest("#pdp") ? "pdp" : "", a.querySelector("span:not([aria-hidden])") && b ? a.querySelector("span:not([aria-hidden])").textContent : ""].join(" "), { nama, href });
  });

  /* Kata Inggeris / sebutan lain -> kata yang digunakan dalam data */
  const SAMA = { blood: "darah", donation: "derma", donate: "derma", meeting: "mesyuarat", workshop: "bengkel", camping: "perkhemahan", khemah: "perkhemahan", course: "kursus", training: "latihan", badge: "lencana", badges: "lencana", logbook: "log", form: "borang", forms: "borang", leader: "pemimpin", jamboree: "jambori", jamborees: "jambori", visit: "lawatan", dron: "drone", porridge: "bubur", solar: "solar", hiking: "lasak", mendaki: "lasak", selam: "scuba", diving: "scuba", menyelam: "scuba", arung: "rafting", rescue: "menyelamat", manikayu: "manikayu", woodbadge: "manikayu", magazine: "majalah", entrepreneurship: "keusahawanan", skill: "kemahiran", skills: "kemahiran", service: "perkhidmatan", membership: "keahlian", adventure: "pengembaraan", sea: "laut", air: "udara", scout: "pengakap", scouts: "pengakap", documents: "dokumen", document: "dokumen", calendar: "takwim", facebook: "berita", fb: "berita", uniforms: "uniform", baju: "uniform", pakaian: "uniform", astronaut: "angkasawan", exhibition: "pameran", act: "akta", poster: "poster", ceremony: "istiadat", photo: "gambar", photos: "gambar", picture: "gambar", pictures: "gambar", slide: "slaid", slides: "slaid", cultural: "budaya", culture: "budaya", food: "juadah", makanan: "juadah" };
  const HENTI = new Set(("yang dan di ke dari pada untuk dengan ini itu ada adakah apa apakah siapa siapakah bila bilakah mana manakah macam bagaimana bagaimanakah kenapa mengapa berapa berapakah boleh bolehkah saya aku kami kita anda awak nak mahu ingin hendak tahu tentang mengenai pasal berkaitan sila tolong beri beritahu cari carikan tunjuk tunjukkan lihat papar maklumat info lagi juga atau dalam oleh ialah adalah akan telah sudah dah pernah kah lah nya tak tidak ya je saja sahaja jika kalau satu semua buat dibuat diadakan berlangsung program acara aktiviti event events activity activities adtec kl kuala lumpur rovers rover ksm kelanasiswa malaysia unit laman web site website page " +
    "the a an of to in on at for from with is are was were be been do does did what who whom when where which why how can could may i me my we you your it its this that there and or about tell show find give please want would like know any some all have has had info information more latest last next take place held").split(" "));

  /* Pembetulan ejaan ringkas (jarak 1, atau 2 bagi kata panjang) terhadap kosa kata laman */
  const KOSA = new Set();
  dok.forEach((d) => d.kata.forEach((k) => k.length > 3 && KOSA.add(k)));
  Object.keys(SAMA).forEach((k) => KOSA.add(k));
  HENTI.forEach((k) => KOSA.add(k));
  ("daftar mendaftar pendaftaran ahli keahlian yuran bayaran harga kos hubungi emel telefon alamat lokasi tempat tarikh organisasi pengerusi penasihat bendahari setiausaha pesuruhjaya pengarah galeri gambar takwim jadual akan datang seterusnya bulan minggu tahun sejarah ditubuhkan penubuhan moto tema peserta kontinjen jawatankuasa muat turun kertas kerja tentatif modul penaja syarat kelayakan umur insurans pengangkutan bahasa suara lawatan pandu bantuan terima kasih selamat hinex register registration member membership price cost contact email phone address location date history founded motto theme participant committee download proposal sponsor requirement insurance transport language voice tour guide help thanks hello chairman secretary treasurer president commissioner upcoming schedule gallery photo activities pictures facebook volunteer sukarelawan borang aduan kuiz objektif matlamat objective kemudahan asrama facilities perasmian penutupan merasmikan bulletin buletin packing checklist countdown persediaan barang parking parkir makanan food opening closing schedule objectives").split(" ").forEach((k) => KOSA.add(k));
  const jarak = (a, b, had) => {
    if (Math.abs(a.length - b.length) > had) return 9;
    let p2 = [], p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      }
      p2 = p; p = c;
    }
    return p[b.length];
  };
  const betul = (k) => {
    if (k.length < 5 || KOSA.has(k) || /\d/.test(k)) return k;
    const asas = k.replace(/(nya|kah|lah)$/, "");
    if (asas !== k && KOSA.has(asas)) return asas;
    const had = k.length >= 8 ? 2 : 1;
    let best = k, bd = had + 1;
    KOSA.forEach((v) => { if (v.length < 4 || v[0] !== k[0]) return; const d = jarak(k, v, had); if (d < bd) { bd = d; best = v; } });
    return best;
  };

  const idf = {};
  dok.forEach((d) => d.kata.forEach((k) => (idf[k] = (idf[k] || 0) + 1)));
  const beratKata = (ks) => Math.min(...ks.map(berat));
  const berat = (k) => Math.log(1 + dok.length / (idf[k] || 0.5));
  /* Pulangkan dokumen yang meliputi sekurang-kurangnya 60% (berwajaran) kata penting soalan */
  function cariDok(kata) {
    const penting = kata.filter((k) => !HENTI.has(k) && k.length > 1).map((k) => [k, SAMA[k]].filter((x, i) => x && (idf[x] || !i)));
    if (!penting.length) return [];
    const jum = penting.reduce((n, k) => n + beratKata(k), 0);
    return dok.map((d) => ({ d, s: penting.reduce((n, k) => n + (k.some((x) => d.kata.has(x)) ? beratKata(k) : 0), 0) / jum }))
      .filter((x) => x.s >= 0.6).sort((a, b) => b.s - a.s);
  }

  /* ---------- Blok jawapan ---------- */
  const barisRekod = (r) => `${tarikh(r.mula, r.tamat)}: ${r.nama} (${r.tempat})`;
  const susunRekod = (rs) => { const k = kini(); return rs.filter((r) => r.tamat >= k).concat(rs.filter((r) => r.tamat < k).reverse()); };
  function jawabRekod(rs, tajuk, cari) {
    const s = susunRekod(rs), had = s.slice(0, 4);
    return { t: tajuk, li: had.map(barisRekod), n: s.length > 4 ? L(`Ada ${s.length - 4} lagi dalam Senarai Aktiviti.`, `There are ${s.length - 4} more in the Activity List.`) : "", a: [cari ? rekodBtn(cari, L("Tunjukkan pada laman", "Show me on the page")) : bRekod()] };
  }
  const adaTba = (m) => m[0].length === 1 && m[0][0][0] === "TBA";
  const progTakwim = (y, i) => { const m = T[y] && T[y][i]; return m && !adaTba(m) ? m[0].map((p) => p[0] + (p[2] ? ` (${p[2]})` : "") + (p[1] === 0 ? L(" (belum pasti)", " (to be confirmed)") : "")) : []; };

  function akanDatang() {
    const k = kini(), d = new Date(), rs = R.filter((r) => r.tamat >= k).slice(0, 3);
    const item = rs.map((r) => ({ s: r.mula, t: barisRekod(r) }));
    /* Item takwim yang sudah ada rekod bertarikh (cth. HINEX, atau program bulan ini yang sudah selesai) tidak diulang */
    const panjang = (s) => norm(s).split(" ").filter((w) => w.length > 4 && !HENTI.has(w));
    const adaRekod = (p, ym) => R.some((r) => r.mula.slice(0, 7) === ym && panjang(p).filter((w) => norm(r.nama).includes(w)).length >= Math.min(2, panjang(p).length));
    for (let n = 0, i = d.getMonth(), y = d.getFullYear(); n < 4; n++, i++) {
      if (i > 11) { i = 0; y++; }
      const ym = `${y}-${String(i + 1).padStart(2, "0")}`;
      progTakwim(y, i).filter((p) => !adaRekod(p, ym)).forEach((p) => item.push({ s: ym, t: `${L(BULAN, MONTH)[i]} ${y}: ${p}` }));
    }
    const li = item.sort((a, b) => a.s.localeCompare(b.s)).map((x) => x.t);
    if (!li.length) return Object.assign(tiada(["acara akan datang", "upcoming events"]), { a: [bTakwim(), bEmel()] });
    return { t: L("Ini perancangan terdekat unit:", "Here is what the unit has planned next:"), li: li.slice(0, 7), n: L("Item yang bertanda bulan sahaja datang daripada Takwim dan tertakluk kepada pindaan.", "Items with only a month come from the Calendar and may change."), a: [bTakwim(), tab("acara", "akan", L("Acara Akan Datang", "Upcoming events"))] };
  }
  function ikutBulan(i, y) {
    const d = new Date();
    if (!y) y = R.some((r) => +r.mula.slice(0, 4) === d.getFullYear() && +r.mula.slice(5, 7) === i + 1) || (T[d.getFullYear()] || [])[i] ? d.getFullYear() : d.getFullYear() + 1;
    const ym = `${y}-${String(i + 1).padStart(2, "0")}`, nama = `${L(BULAN, MONTH)[i]} ${y}`;
    const rs = R.filter((r) => r.mula.slice(0, 7) <= ym && r.tamat.slice(0, 7) >= ym), tk = progTakwim(y, i);
    if (!rs.length && !tk.length) return Object.assign(tiada([`aktiviti pada ${nama}`, `activities in ${nama}`]), { a: [bTakwim(), bRekod()] });
    if (rs.length) return { t: L(`Aktiviti pada ${nama}:`, `Activities in ${nama}:`), li: rs.slice(0, 6).map(barisRekod), n: rs.length > 6 ? L(`Ada ${rs.length - 6} lagi dalam Senarai Aktiviti.`, `There are ${rs.length - 6} more in the Activity List.`) : "", a: [bRekod(), bTakwim()] };
    return { t: L(`Takwim ${nama}:`, `Calendar for ${nama}:`), li: tk, n: L("Tertakluk kepada pindaan dari semasa ke semasa.", "Subject to change from time to time."), a: [bTakwim()] };
  }

  /* Jenis aktiviti -> corak nama dalam rekod */
  const AKT = [["Hiking", /hiking|mendaki|\bdaki\b/, /penjelajahan lasak/i], ["Camping", /camping|khemah|berkhemah|perkhemahan/, /perkhemahan/i], ["E-Sport", /e ?sports?\b|permainan video/, /esport/i],
    ["White Water Rafting", /rafting|arung jeram|jeram/, /rafting/i], ["Drone Piloting", /drones?|dron\b/, /drone|dron\b/i], ["Wall Climbing", /wall climb\w*|panjat|memanjat|climbing/, null],
    ["Open Water Diving", /diving|scuba|selam|menyelam|snorkel\w*/, /scuba|diving/i], ["Archery", /archery|memanah|panahan/, null], ["Paintball", /paintball/, null], ["ATV", /\batv\b/, null],
    ["Jamboree On The Air", /\bjota\b|\bjoti\b|jamboree on the/, /jota/i], ["Survival", /survival|ikhtiar hidup/, null], ["Sukan Ekstrem", /sukan ekstrem|extreme sport\w*|paragliding|paramotor/, /paramotor/i],
    ["Volunteering", /volunteer\w*|sukarela\w*|khidmat masyarakat|community service/, /prihatin|derma darah|bubur lambuk/i], ["Lawatan Muhibah", /lawatan muhibah|goodwill visit\w*/, /lawatan/i], ["Ride", /\bride\b|motosikal/, null], ["Exploration & Nature", /exploration|eksplorasi|alam semula jadi/, /eksplorasi alam/i], ["Recreation", /recreation|rekreasi/, null]];
  function jenisAktiviti(q) {
    const x = AKT.find((a) => a[1].test(q) && (D.aktiviti || []).some((b) => b.nama === a[0]));
    if (!x) return null;
    const rs = x[2] ? R.filter((r) => x[2].test(r.nama)) : [], nama = tj(x[0]);
    const pakai = { t: L(`Ya, ${x[0]} ialah salah satu jenis aktiviti unit ini.`, `Yes, ${nama} is one of the unit's activity types.`), a: [{ jenis: "aktiviti", nama: x[0], teks: L("Lihat aktiviti ini", "See this activity") }] };
    if (rs.length) {
      const s = susunRekod(rs);
      pakai.t += " " + L(`Ada ${rs.length} rekod berkaitan, antaranya:`, `There ${rs.length > 1 ? "are" : "is"} ${rs.length} related record${rs.length > 1 ? "s" : ""}, including:`);
      pakai.li = s.slice(0, 3).map(barisRekod);
      pakai.a.push(bRekod());
    } else pakai.n = L("Tarikh khusus untuk aktiviti ini belum disenaraikan.", "No specific date is listed for it yet.");
    pakai.a.push(bDaftar());
    return pakai;
  }

  const barisOrang = (p) => `${tj(p.jawatan)}: ${p.nama}${p.nota ? ` (${tj(p.nota)})` : ""}`;
  const JAWATAN = [[/yang dipertua|\bydp\b|president/, "Yang Dipertua"], [/timbalan pengerusi|deputy chair\w*/, "Timbalan Pengerusi"], [/naib pengerusi|vice chair\w*/, "Naib Pengerusi"], [/pengerusi|chair(man|person|woman)?\b/, "Pengerusi"], [/setiausaha|secretary/, "Setiausaha Kehormat"], [/bendahari|treasurer/, "Bendahari Kehormat"],
    [/penolong pesuruhjaya|assistant (district )?(scout )?commissioner\w*|\bpppd\b/, "Penolong Pesuruhjaya Pengakap Daerah"], [/pesuruhjaya|commissioner|\bppd\b/, "Pesuruhjaya Pengakap Daerah"]];
  function jawatan(q) {
    const j = JAWATAN.find((x) => x[0].test(q));
    if (!j) return null;
    const p = orang.filter((o) => o.jawatan === j[1]);
    if (!p.length) return null;
    return { t: p.length === 1 ? barisOrang(p[0]) + "." : L(`${j[1]}:`, `${tj(j[1])}:`), li: p.length > 1 ? p.map((o) => o.nama) : null, a: [tab("organisasi", /Pesuruhjaya/.test(j[1]) ? "ppd" : "pimpinan", L("Lihat Organisasi", "See Organisation"))] };
  }

  /* ---------- HINEX CAMP 2027 (sumber: window.HINEX) ---------- */
  const amaun = (y) => y.amaun.replace(/\s*\/\s*pax/i, L(" seorang", " per person"));
  const hinexTarikh = () => tarikh(H.tarikhMula, H.tarikhTamat);
  const teksDom = (s) => $$(s).map((e) => e.textContent.trim().replace(/\s+/g, " "));
  const hinexPeserta = () => ({ t: L(`Sasaran penyertaan ialah ${H.sasaranPeserta} peserta: 60 kontinjen dari daerah KSM dan kumpulan kelana, 6 orang setiap satu (1 pemimpin dan 5 kelana).`, `The target is ${H.sasaranPeserta} participants: 60 contingents from KSM districts and rover crews, 6 people each (1 leader and 5 rovers).`), a: [bHinex("#faq", L("Soalan Lazim HINEX", "HINEX FAQ"))] });
  const HINEX_Q = [
    [/siapa.*(boleh|layak)|who (can|may)|layak|kelayakan|eligib\w*/, hinexPeserta],
    [/(berapa|how many|how long).* (lagi|left|until|to go)\b|kiraan detik|countdown/, () => {
      const n = Math.ceil((new Date(H.tarikhMula + "T00:00:00+08:00") - Date.now()) / 864e5);
      return { t: n > 0 ? L(`${n} hari lagi sebelum HINEX CAMP 2027 bermula pada ${tarikh(H.tarikhMula)}.`, `${n} days to go until HINEX CAMP 2027 starts on ${tarikh(H.tarikhMula)}.`) : L(`HINEX CAMP 2027 dijadualkan pada ${hinexTarikh()}.`, `HINEX CAMP 2027 is scheduled for ${hinexTarikh()}.`), a: [bHinex()] };
    }],
    [/barang|\bbawa\b|\bbring\b|packing|persediaan|senarai semak|checklist/, () => ({ t: L("Senarai barang wajib HINEX CAMP 2027 belum diumumkan. Sementara itu, ada senarai semak umum perkhemahan yang boleh anda tanda.", "The required packing list for HINEX CAMP 2027 has not been announced. Meanwhile, there is a general camping checklist you can tick off."), a: [bHinex("#program", L("Buka senarai semak", "Open the checklist"), "persediaan")] })],
    [/sukarela\w*|volunteer\w*/, () => H.pautan.sukarelawan ? { t: L("Permohonan sukarelawan HINEX CAMP 2027 sudah dibuka.", "HINEX CAMP 2027 volunteer applications are open."), a: [url(H.pautan.sukarelawan, L("Mohon sukarelawan", "Apply to volunteer"))] } : { t: L("Permohonan sukarelawan HINEX CAMP 2027 belum dibuka.", "HINEX CAMP 2027 volunteer applications are not open yet."), a: [bHinex("#hubungi", L("Hubungi urus setia", "Contact the secretariat"))] }],
    [/aduan|maklum balas|complain\w*|feedback/, () => ({ t: L("Aduan dan maklum balas HINEX CAMP boleh dihantar melalui borang di bahagian Hubungi.", "You can send HINEX CAMP complaints and feedback through the form in the Contact section."), a: [HX && !SOLO ? { jenis: "skrol", id: "hubungi", ke: "#fbForm", teks: L("Buka borang", "Open the form") } : bHinex("#hubungi")] })],
    [/tutup|deadline|closing|tarikh akhir|last date/, () => H.tarikhTutupDaftar ? { t: L(`Pendaftaran HINEX CAMP ditutup pada ${tarikh(H.tarikhTutupDaftar)}.`, `HINEX CAMP registration closes on ${tarikh(H.tarikhTutupDaftar)}.`), a: [bHinex("#pendaftaran")] } : { t: L("Tarikh tutup pendaftaran HINEX CAMP 2027 belum diumumkan.", "The closing date for HINEX CAMP 2027 registration has not been announced."), a: [bHinex("#pendaftaran"), bHinex("#hubungi", L("Hubungi urus setia", "Contact the secretariat"))] }],
    [/yuran|bayar\w*|harga|\bkos\b|fees?\b|cost|price|how much|\brm\b/, () => ({ t: L("Yuran HINEX CAMP 2027:", "HINEX CAMP 2027 fees:"), li: H.yuran.map((y) => /dalam/.test(y.kategori) ? L(`${y.kategori}: ${amaun(y)}. ${y.nota}.`, `Local participants: ${amaun(y)}. Covers the participant kit, meals, certificate and so on.`) : L(`${y.kategori}: ${y.amaun}`, `International participants: ${/belum/i.test(y.amaun) ? "not finalised yet" : y.amaun}`)), a: [bHinex("#pendaftaran")] })],
    [/insurans|insurance|pengangkutan|transport\w*|pelawat harian|day visitor/, () => Object.assign(tiada(["perkara itu untuk HINEX CAMP 2027", "that for HINEX CAMP 2027"]), { a: [bHinex("#faq", L("Soalan Lazim HINEX", "HINEX FAQ")), bHinex("#hubungi", L("Hubungi urus setia", "Contact the secretariat"))] })],
    [/daftar|mendaftar|pendaftaran|regist\w*|sign up|sertai|menyertai|join|tinjauan|survey|borang|form\b/, () => {
      const rasmi = H.pautan.pendaftaranKontinjen || H.pautan.pendaftaranPeserta;
      return rasmi ? { t: L("Pendaftaran HINEX CAMP 2027 sudah dibuka.", "HINEX CAMP 2027 registration is open."), a: [url(rasmi, L("Borang pendaftaran", "Registration form")), bHinex("#pendaftaran")] }
        : { t: L("Borang pendaftaran rasmi HINEX CAMP 2027 belum dibuka.", "Official HINEX CAMP 2027 registration is not open yet.") + (H.tinjauan ? " " + L("Buat masa ini, daerah KSM boleh mengisi Tinjauan Jangkaan Penyertaan. Tinjauan itu bukan pendaftaran rasmi.", "For now, KSM districts can fill in the Expected Participation Survey. It is not an official registration.") : ""), a: (H.tinjauan ? [HX ? bHinex("#tinjauan", L("Isi tinjauan", "Fill in the survey")) : url(H.tinjauan.pautanKongsi, L("Isi tinjauan", "Fill in the survey"))] : []).concat(bHinex("#pendaftaran")) };
    }],
    [/muat turun|download|kertas kerja|proposal|tentatif|dokumen|document|lampiran/, () => ({ t: L("Dokumen HINEX CAMP 2027 yang boleh dibuka:", "HINEX CAMP 2027 documents you can open:"), a: H.muatTurun.dokumen.map((d) => url(d.lihat, d.nama)) })],
    [/hubungi|telefon|phone|whatsapp|contact|emel|email|alamat|address|pegawai|urus setia|secretariat/, () => ({ t: L(`Pegawai perhubungan HINEX CAMP 2027 ialah ${H.pegawaiPerhubungan}, telefon ${H.telefon[0].no}, emel ${H.emel}.`, `The HINEX CAMP 2027 liaison officer is ${H.pegawaiPerhubungan}, phone ${H.telefon[0].no}, email ${H.emel}.`), n: L("Alamat: ", "Address: ") + H.alamat.join(", ") + ".", a: [url("https://wa.me/" + H.whatsapp, "WhatsApp"), url("mailto:" + H.emel, L("Hantar emel", "Send an email"))] })],
    [/jadual|atur cara|schedule|programme|jam berapa|what time/, () => ({ t: L("Jadual harian belum dipaparkan pada laman, tetapi tentatif program ada dalam Lampiran B.", "The daily schedule is not on the site yet, but the tentative programme is in Appendix B (in Malay)."), a: H.muatTurun.dokumen.filter((d) => /tentatif/i.test(d.nama)).map((d) => url(d.lihat, d.nama)).concat(bHinex("#program")) })],
    [/modul|aktiviti|activit\w*|program\b|buat apa|what will|apa yang ada/, () => ({ t: L("Modul aktiviti HINEX CAMP 2027:", "HINEX CAMP 2027 activity modules (official Malay titles):"), li: H.modul.filter((m) => m.sah).map((m) => m.nama), a: [bHinex("#program", "", "modul")] })],
    [/pengerusi|penasihat|setiausaha|bendahari|jawatankuasa|\bjk\b|\bajk\b|committee|chair\w*|secretary|treasurer/, (q) => {
      const t = [[/penasihat|advis/, /Penasihat/], [/timbalan|deputy/, /^Timbalan Pengerusi/], [/pengerusi|chair/, /^Pengerusi/], [/setiausaha|secretary/, /Setiausaha/], [/bendahari|treasurer/, /Bendahari/]].find((x) => x[0].test(q));
      const p = H.jawatankuasa.filter((o) => !t || t[1].test(o.jawatan));
      return { t: L("Jawatankuasa induk HINEX CAMP 2027:", "HINEX CAMP 2027 main committee (titles in Malay):"), li: p.map((o) => `${o.jawatan}: ${o.nama}`), a: [bHinex("#mengenai", L("Senarai penuh jawatankuasa", "Full committee list"), "jk")] };
    }],
    [/penganjur|anjuran|organi[sz]e[rd]?\b|host/, () => ({ t: L("HINEX CAMP 2027 dianjurkan bersama oleh:", "HINEX CAMP 2027 is jointly organised by:"), li: H.penganjurBersama, a: [bHinex("#mengenai", "", "anjuran")] })],
    [/penaja\w*|taja|sponsor\w*/, () => ({ t: H.penaja.length ? L("Penaja HINEX CAMP 2027:", "HINEX CAMP 2027 sponsors:") : L("Senarai penaja HINEX CAMP 2027 belum diumumkan.", "HINEX CAMP 2027 sponsors have not been announced."), li: H.penaja.map((p) => p.nama), a: [bHinex("#penaja"), bHinex("#hubungi", L("Hubungi urus setia", "Contact the secretariat"))] })],
    [/tema|theme|lagu|song/, () => ({ t: L(`Tema HINEX CAMP 2027 ialah “${H.tema}”.`, `The HINEX CAMP 2027 theme is “${H.tema}”.`), a: [bHinex("#mengenai", "", "tema")].concat((H.video || []).slice(0, 1).map((v) => url("https://www.youtube.com/watch?v=" + v.youtubeId, L("Dengar lagu tema", "Play the theme song")))) })],
    [/peserta|kontinjen|participants?|contingents?|berapa ramai|how many/, hinexPeserta],
    [/di mana|dimana|kat mana|lokasi|tempat|where|location|venue|peta|map\b/, () => ({ t: L(`HINEX CAMP 2027 akan diadakan di ${H.lokasi}.`, "HINEX CAMP 2027 will be held at ADTEC JTM Kuala Lumpur Campus and the surrounding area."), a: [url("https://maps.google.com/maps?q=ADTEC%20JTM%20Kampus%20Kuala%20Lumpur", L("Buka peta", "Open map")), bHinex("#program", HX ? L("Lihat tapak", "See the campsite") : "", "tapak")] })],
    [/bila|tarikh|when|date|berapa hari|how long/, () => ({ t: L(`HINEX CAMP 2027 berlangsung pada ${hinexTarikh()} (4 hari 3 malam).`, `HINEX CAMP 2027 runs on ${hinexTarikh()} (4 days, 3 nights).`), a: [bHinex()] })]
  ];
  const hinexUmum = () => ({
    t: L(`HINEX CAMP 2027 (${H.namaPenuh}) ialah perkhemahan ekspedisi Kelanasiswa Malaysia kali Ke-XV, pada ${hinexTarikh()} di ${H.lokasi}. Temanya “${H.tema}”.`, `HINEX CAMP 2027 (${H.namaPenuh}) is the 15th Kelanasiswa Malaysia expedition camp, on ${hinexTarikh()} at ADTEC JTM Kuala Lumpur Campus and the surrounding area. The theme is “${H.tema}”.`),
    a: (HX ? [bHinex("#mengenai")] : [bHinex()]).concat(tanya(L("Berapa yuran HINEX?", "How much is the HINEX fee?")), tanya(L("Bagaimana daftar HINEX?", "How do I register for HINEX?")))
  });

  /* ---------- Soalan umum: [corak, jawapan] mengikut keutamaan ---------- */
  const UMUM = [
    [/safe from harm|\bsfh\b|perlindungan|keselamatan ahli/, () => ({ t: L("Safe from Harm ialah dasar perlindungan ahli Persekutuan Pengakap Malaysia.", "Safe from Harm is the member protection policy of the Scouts Association of Malaysia."), a: [url("https://scoutmy.org/safe-from-harm/", "Safe from Harm")] })],
    [/yuran|bayar\w*|harga|\bkos\b|\bfees?\b|\bcost|price|how much/, () => ({ t: L("Yuran keahlian unit dan kos aktiviti tidak dinyatakan dalam laman ini.", "The unit's membership fee and activity costs are not stated on this site."), n: H ? L(`Yuran yang ada ialah untuk HINEX CAMP 2027: ${amaun(H.yuran[0])} bagi peserta dalam negara.`, `The only fee listed is for HINEX CAMP 2027: ${amaun(H.yuran[0])} for local participants.`) : "", a: [bEmel(), tanya(L("Berapa yuran HINEX?", "How much is the HINEX fee?"))] })],
    [/syarat|kelayakan|layak|umur|requirement\w*|eligib\w*|\bage\b/, () => Object.assign(tiada(["syarat keahlian", "membership requirements"]), { a: [bDaftar(), bEmel()] })],
    [/berapa (ramai|orang)? ?(ahli|member)|jumlah ahli|how many members/, () => ({ t: L(`Laman ini menyenaraikan ${orang.length} orang dalam barisan Majlis Pengakap Daerah. Jumlah ahli pelajar tidak dinyatakan.`, `This site lists ${orang.length} people on the District Scout Council. The number of student members is not stated.`), a: [tab("organisasi", "", L("Lihat Organisasi", "See Organisation")), bEmel()] })],
    [/e pendaftaran|smbp/, () => ({ t: L("E-Pendaftaran Keahlian ialah sistem pendaftaran ahli Persekutuan Pengakap Malaysia.", "E-Pendaftaran Keahlian is the national membership registration system of the Scouts Association of Malaysia."), a: [url("https://smbp.pengakapmalaysia.org/", L("E-Pendaftaran PPM", "PPM e-registration"))] })],
    [/no(mbor)? pendaftaran|registration n(o|umber)|\bm 017\b/, () => ({ t: L("No. pendaftaran unit ialah M-017.", "The unit's registration number is M-017."), a: [tab("mengenai", "", L("Mengenai Kami", "About Us"))] })],
    [/daftar|mendaftar|pendaftaran|regist\w*|sign up|(jadi|menjadi|become|be) (a )?(ahli|member)|sertai|menyertai|\bjoin\b|jom join|borang (ahli|keahlian)|membership|keahlian|masuk (unit|kelab|rovers)/, () => ({ t: L("Untuk menjadi ahli, isi borang pendaftaran ahli. Pihak unit akan menghubungi anda selepas itu.", "To become a member, fill in the membership form. The unit will contact you afterwards."), a: [bDaftar(), bHubungi()] })],
    [/sejarah|ditubuhkan|tubuh|penubuhan|founded|establish\w*|history|berapa lama/, () => ({ t: L("Unit ini ditubuhkan pada 24 Februari 2004 dengan No. Pendaftaran M-017.", "The unit was founded on 24 February 2004 with Registration No. M-017."), n: L("Teks sejarah penuh belum dimuatkan dalam laman.", "The full history has not been added to the site yet."), a: [tab("mengenai", "", L("Mengenai Kami", "About Us"))] })],
    [/\bmoto\b|motto|slogan|cogan/, () => ({ t: L("Moto unit ialah “Berkhidmat untuk Negara melalui Kepengakapan”, bersama “Kelanasiswa Pemangkin Kelestarian Negara”.", "The motto is “Berkhidmat untuk Negara melalui Kepengakapan” (serving the nation through scouting)."), a: [tab("mengenai", "", L("Mengenai Kami", "About Us"))] })],
    [/hubungi|contact|telefon|phone|whatsapp|\bemel\b|e ?mail|alamat|address|di mana (unit|adtec|kampus|pejabat)|where (is|are) (the unit|you|adtec)|lokasi (unit|kampus)/, () => ({ t: L(`Hubungi unit melalui emel ${EMEL}. Unit ini berpangkalan di ADTEC JTM Kampus Kuala Lumpur.`, `Contact the unit by email at ${EMEL}. The unit is based at ADTEC JTM Kuala Lumpur Campus.`), n: L("Nombor telefon unit tidak disenaraikan; nombor yang ada hanya untuk urus setia HINEX CAMP.", "No unit phone number is listed; the only number on the site is for the HINEX CAMP secretariat."), a: [bEmel(), bHubungi()] })],
    [/facebook|\bfb\b|instagram|tiktok|media sosial|social media|berita|\bnews\b/, () => ({ t: L("Laman ini memautkan Facebook Persekutuan Pengakap Malaysia (PPM) dan Kelanasiswa Malaysia (KSM). Akaun media sosial khas unit tidak disenaraikan.", "This site links to the Facebook pages of the Scouts Association of Malaysia (PPM) and Kelanasiswa Malaysia (KSM). No separate unit account is listed."), a: [url("https://www.facebook.com/KelanasiswaMalaysiaOFFICIAL/", "Facebook KSM"), url("https://www.facebook.com/PersekutuanPengakapMalaysia/", "Facebook PPM")] })],
    [/(\bpdp\b|buku log|log ?book|slaid|slides?\b)(?! .*(lencana|badge))/, () => ({ t: L("Tab PdP KSM mengandungi slaid pengajaran, semakan buku log, borang portfolio dan bahan rujukan Skim Latihan Pengakap Kelana.", "The PdP KSM tab has teaching slides, the log book check, portfolio forms and reference material for the Rover Scout training scheme."), a: [tab("pdp", "pdp-slaid", L("Slaid PdP", "PdP slides")), url("https://bit.ly/LOGBOOK-KLKM", "MySelf Check Log Book"), tab("pdp", "pdp-lain", L("Borang & rujukan", "Forms & references"))] })],
    [/galeri|gambar|foto|photos?|pictures?|gallery|album/, () => ({ t: L(`Galeri mempunyai ${(D.galeri || []).length} album: ${(D.galeri || []).map((g) => g.tajuk).join(", ")}.`, `The gallery has ${(D.galeri || []).length} albums: ${(D.galeri || []).map((g) => tj(g.tajuk)).join(", ")}.`), a: [tab("galeri", "", L("Buka Galeri", "Open Gallery"))] })],
    [/organisasi|carta|majlis pengakap|ahli majlis|kepimpinan|pemimpin unit|organi[sz]ation|leadership|council|leaders?\b/, () => ({ t: L("Kepimpinan utama Majlis Pengakap Daerah:", "Main leadership of the District Scout Council:"), li: (D.pimpinan || []).map(barisOrang), a: [tab("organisasi", "pimpinan", L("Lihat Organisasi", "See Organisation")), tab("organisasi", "ppd", L("Pesuruhjaya & Penolong", "Commissioners & Assistants")), tab("organisasi", "ahli", L("Ahli Majlis", "Council Members"))] })],
    [/akan datang|seterusnya|terdekat|upcoming|coming up|next (event|activit\w*|program\w*)|takwim|kalendar|calendar|jadual|schedule|perancangan/, akanDatang],
    [/(berapa|jumlah|how many).*(aktiviti|program|acara|activit|event)/, () => ({ t: L(`Unit menawarkan ${D.aktiviti.length} jenis aktiviti, dan Senarai Aktiviti merekodkan ${R.length} program dari ${tarikh(R[0].mula)} hingga ${tarikh(R[R.length - 1].tamat)}.`, `The unit offers ${D.aktiviti.length} activity types, and the Activity List has ${R.length} entries from ${tarikh(R[0].mula)} to ${tarikh(R[R.length - 1].tamat)}.`), a: [bRekod(), tab("aktiviti", "", L("Jenis aktiviti", "Activity types"))] })],
    [/(aktiviti|acara|program) (lepas|lalu|terkini|terbaru)|past (event|activit)\w*|recent (event|activit)\w*|latest (event|activit)\w*|hebahan|pengumuman|announcement\w*/, () => ({ t: L("Aktiviti yang terkini direkodkan:", "The most recent recorded activities:"), li: R.filter((r) => r.tamat < kini()).slice(-4).reverse().map(barisRekod), a: [bRekod(), tab("galeri", "", L("Buka Galeri", "Open Gallery"))] })],
    [/aktiviti|activit\w*|buat apa|what do you do|apa yang ditawarkan|ceburi/, () => ({ t: L(`Unit ini menawarkan ${D.aktiviti.length} jenis aktiviti: ${D.aktiviti.map((a) => a.nama).join(", ")}.`, `The unit offers ${D.aktiviti.length} activity types: ${D.aktiviti.map((a) => tj(a.nama)).join(", ")}.`), a: [tab("aktiviti", "", L("Terokai Aktiviti", "Explore Activities")), tanya(L("Apa acara akan datang?", "What events are coming up?"))] })],
    [/kuiz|quiz|vibe/, () => ({ t: L("Cuba kuiz vibe Rovers: 3 soalan ringkas, kemudian laman mencadangkan aktiviti yang sesuai dengan anda.", "Try the Rovers vibe quiz: 3 short questions, then the site suggests activities that suit you."), a: [{ jenis: "skrol", id: "utama", ke: "#vibe", teks: L("Mula kuiz", "Start the quiz") }] })],
    [/logo|lambang|emblem/, () => ({ t: L("Lambang Pengakap Malaysia, Pengakap Laut dan Pengakap Udara dipaparkan dalam tab Mengenai.", "The Scouts Malaysia, Sea Scouts and Air Scouts emblems are shown in the About tab."), a: [{ jenis: "skrol", id: "mengenai", ke: "#mengenai .logos", teks: L("Lihat lambang", "See the emblems") }] })],
    [/mod gelap|dark mode|mod cerah|light mode/, () => ({ t: L("Tekan ikon bulan di bar paling atas untuk bertukar antara mod cerah dan mod gelap.", "Press the moon icon in the top bar to switch between light and dark mode.") })]
  ];
  const tentangUnit = () => ({ t: L("ADTEC KL Rovers ialah unit Kelanasiswa Malaysia di ADTEC JTM Kampus Kuala Lumpur, di bawah Persekutuan Pengakap Malaysia. Unit ini ditubuhkan pada 24 Februari 2004 (No. Pendaftaran M-017).", "ADTEC KL Rovers is the Kelanasiswa Malaysia unit at ADTEC JTM Kuala Lumpur Campus, under the Scouts Association of Malaysia. It was founded on 24 February 2004 (Registration No. M-017)."), a: [tab("mengenai", "", L("Mengenai Kami", "About Us")), tanya(L("Apa aktiviti yang ditawarkan?", "What activities do you offer?"))] });
  const bantuan = () => HX ? ({ t: L("Saya boleh menjawab soalan tentang tarikh, tempat, yuran, pendaftaran, aktiviti, jawatankuasa dan dokumen HINEX CAMP 2027.", "I can answer questions about the HINEX CAMP 2027 dates, venue, fees, registration, activities, committee and documents."), a: contoh().concat(bLawatan()) }) : ({ t: L("Saya boleh menjawab soalan tentang keahlian, aktiviti, takwim, organisasi, PdP KSM dan HINEX CAMP 2027, dan membawa anda ke bahagian yang betul.", "I can answer questions about membership, activities, the calendar, the organisation, PdP KSM and HINEX CAMP 2027, and take you to the right section."), a: contoh().concat(bLawatan()) });
  const bLawatan = () => (SOLO ? [] : [{ jenis: "lawatan", teks: L("Mula lawatan berpandu", "Start the guided tour") }]);
  const contoh = () => (HX ? [L("Bila dan di mana HINEX CAMP?", "When and where is HINEX CAMP?"), L("Bagaimana cara mendaftar?", "How do I register?"), L("Berapa yuran penyertaan?", "How much is the fee?"), L("Apa aktiviti yang ada?", "What activities are there?")] : [L("Macam mana nak jadi ahli?", "How do I become a member?"), L("Apa acara akan datang?", "What events are coming up?"), L("Apa itu HINEX CAMP 2027?", "What is HINEX CAMP 2027?"), L("Siapa pengerusi unit?", "Who is the unit chairman?")]).map(tanya);

  /* Dokumen terbaik -> jawapan */
  function jawabDok(hits) {
    const top = hits[0].s, atas = hits.filter((x) => x.s >= top - 0.05).map((x) => x.d), d = atas[0];
    const satu = (j) => atas.filter((x) => x.jenis === j);
    if (d.jenis === "orang" || d.jenis === "orangHinex" || d.jenis === "jk") {
      const li = satu("orang").map((x) => barisOrang(x.o)).concat(satu("orangHinex").map((x) => `HINEX CAMP 2027, ${x.o.jawatan}: ${x.o.nama}`), satu("jk").map((x) => `HINEX CAMP 2027, ${x.k[0]}: ${x.k[1]}${x.k[2] !== "-" ? L(" (pengerusi), ", " (chair), ") + x.k[2] + L(" (timbalan)", " (deputy)") : ""}`));
      return { t: L("Ini yang saya temui:", "Here is what I found:"), li: li.slice(0, 5), a: d.jenis === "orang" ? [tab("organisasi", "", L("Lihat Organisasi", "See Organisation"))] : [bHinex("#mengenai", "", "jk")] };
    }
    const rs = satu("rekod").map((x) => x.r);
    if (rs.length) return jawabRekod(rs, rs.length > 1 ? L(`Saya temui ${rs.length} aktiviti yang sepadan:`, `I found ${rs.length} matching activities:`) : L("Ini yang saya temui:", "Here is what I found:"), rs.length === 1 ? rs[0].nama : "");
    const tk = satu("takwim");
    if (tk.length) return { t: L("Dalam Takwim:", "In the Calendar:"), li: tk.slice(0, 5).map((x) => `${L(BULAN, MONTH)[x.m]} ${x.y}: ${x.p[0]}${x.p[2] ? ` (${x.p[2]})` : ""}`), n: L("Tertakluk kepada pindaan dari semasa ke semasa.", "Subject to change from time to time."), a: [bTakwim()] };
    if (d.jenis === "hebahan") return { t: `${tj(d.h.tajuk)}. ${tj(d.h.ringkasan || "")}`, a: (/^https?:/.test(d.h.pautan || "") ? [url(d.h.pautan, L("Baca lanjut", "Read more"))] : []).concat(tab("acara", "akan", L("Lihat hebahan", "See announcements"))) };
    if (d.jenis === "galeri") return { t: L(`Ada gambar “${d.nama}” dalam Galeri.`, `There is a picture of “${d.nama}” in the Gallery.`), a: [{ jenis: "galeri", album: d.album, teks: L("Lihat dalam Galeri", "See it in the Gallery") }] };
    return { t: L("Bahan ini mungkin yang anda cari:", "This may be what you are looking for:"), a: atas.slice(0, 5).map((x) => x.jenis === "slaid" ? { jenis: "slaid", b: x.b, teks: x.nama } : url(x.href, tj(x.nama))) };
  }

  /* ---------- Laman HINEX: semua soalan ialah tentang HINEX CAMP ---------- */
  const umumHx = /^(hinex|camp|hcxv|xv|20\d\d|higher|institution|expedition|jawatankuasa|jk|ajk|committee|pengerusi|chair\w*|timbalan|deputy|penasihat|advis\w*|setiausaha|secretary|bendahari|treasurer|ketua|head|induk|aktiviti|modul|module)$/;
  function jawabHinex(q, kata, isi) {
    if (/\b(unit|rovers)\b|(jadi|menjadi|become|be) (a )?(ahli|member)|keahlian|membership/.test(q)) return { t: L("Itu tentang unit ADTEC KL Rovers. Maklumat keahlian dan aktiviti unit ada di laman utama, dan saya ada di sana juga.", "That is about the ADTEC KL Rovers unit. Membership and unit activities are on the main site, and I'm there too."), a: [url("../", L("Laman ADTEC KL Rovers", "ADTEC KL Rovers site"))] };
    /* Modul, orang atau jawatankuasa kecil yang disebut namanya */
    const khusus = isi.filter((k) => !umumHx.test(k)), hits = khusus.length ? cariDok(khusus) : [];
    const orangQ = /siapa|\bwho\b|jawatankuasa|\bjk\b|\bajk\b|committee|pengerusi|chair/.test(q);
    const po = hits.filter((x) => x.d.jenis !== "modul"), mo = hits.filter((x) => x.d.jenis === "modul" && x.s >= 0.95);
    if (orangQ && po.length) return jawabDok(po);
    if (mo.length && mo.length < 3) return { t: mo.map((x) => `${x.d.mo.nama}: ${(x.d.mo.ket || []).join(". ")}.`).join(" "), n: L("Masa aktiviti ada dalam Lampiran B (tentatif program).", "Details are in Malay as published. Activity times are in Appendix B (tentative programme)."), a: [bHinex("#program", "", "modul"), bHinex("#muatturun")] };
    if (/perasmian|merasmikan|penutupan|menutup|opening|closing ceremony|officiat\w*|peringkat|antarabangsa/.test(q)) {
      const li = $$("#mengenai .facts dl > div").map((d) => [$("dt", d), $("dd", d)].map((e) => e.textContent.trim().replace(/\s+/g, " "))).filter((x) => /perasmian|penutupan|bakti siswa|peringkat|opening|closing|level/i.test(x[0])).map((x) => x.join(": "));
      if (li.length) return { t: L("Fakta ringkas HINEX CAMP 2027:", "HINEX CAMP 2027 quick facts:"), li, a: [bHinex("#mengenai", "", "ringkasan")] };
    }
    if (/objektif|matlamat|tujuan|objectives?|\baims?\b|goals?|purpose/.test(q)) { const o = teksDom("#mengenai .objektif li"); if (o.length) return { t: L(`HINEX CAMP 2027 ada ${o.length} objektif, antaranya:`, `HINEX CAMP 2027 has ${o.length} objectives, including:`), li: o.slice(0, 2).map((x) => x.replace(/;?( dan| and)?$/, "")), a: [bHinex("#mengenai", L("Lihat semua objektif", "See all objectives"), "objektif")] }; }
    if (/kemudahan|asrama|penginapan|surau|wifi|dewan|kafeteria|facilit\w*|hostel|accommodation|prayer/.test(q)) { const o = teksDom("#program .chips-list li"); if (o.length) return { t: L("Kemudahan di kampus ADTEC JTM Kuala Lumpur:", "Facilities at the ADTEC JTM Kuala Lumpur campus:"), li: o, n: L("Susun atur tapak dan penginapan peserta akan diumumkan.", "The site layout and participant accommodation will be announced."), a: [bHinex("#program", L("Lihat tapak", "See the campsite"), "tapak")] }; }
    if (/galeri|gallery|gambar|foto|photos?|pictures?|video|buletin|bulletin|\bmedia\b/.test(q)) return { t: L(`Tab Media kini mempunyai ${H.video.length} video, ${H.buletin.length} buletin dan ${H.galeri.length} gambar.`, `The Media tab currently has ${H.video.length} video(s), ${H.buletin.length} bulletins and ${H.galeri.length} photos.`), a: [bHinex("#media", L("Buka Media", "Open Media"), H.video.length ? "video" : "")] };
    if (/\b(bila|when|tarikh|date)\b/.test(q) && /\b(mana|where|tempat|lokasi|venue)\b/.test(q)) return { t: L(`HINEX CAMP 2027 berlangsung pada ${hinexTarikh()} (4 hari 3 malam) di ${H.lokasi}.`, `HINEX CAMP 2027 runs on ${hinexTarikh()} (4 days, 3 nights) at ADTEC JTM Kuala Lumpur Campus and the surrounding area.`), a: [url("https://maps.google.com/maps?q=ADTEC%20JTM%20Kampus%20Kuala%20Lumpur", L("Buka peta", "Open map")), bHinex("#program", L("Lihat tapak", "See the campsite"), "tapak")] };
    /* Nama jawatan mendahului "program", supaya "siapa pengerusi program" tidak dijawab dengan senarai modul */
    const jk = HINEX_Q.find((x) => x[0].test("jawatankuasa"));
    const h = orangQ && jk[0].test(q) ? jk : HINEX_Q.find((x) => x[0].test(q));
    if (h) return h[1](q);
    if (po.length) return jawabDok(po);
    return khusus.length ? tiada() : hinexUmum();
  }

  /* ---------- Otak: soalan -> jawapan ---------- */
  let konteks = "";
  function jawab(soalan) {
    const asal = norm(soalan).replace(/\b(kay ?el+|kei ?el+)\b|^(hai|hi|hello|helo|hey) kl$/g, (m, n, s) => (s ? s + " " : "") + "rovi"), kata = asal.split(" ").filter(Boolean).map(betul), q = kata.join(" ");
    const isi = kata.filter((k) => !HENTI.has(k));
    if (!q) return bantuan();
    const lama = konteks; konteks = "";

    /* Sembang ringkas (seluruh ayat sahaja) */
    if (/^(hai|hi|hello|helo|hey|salam|assalamualaikum|selamat (pagi|petang|tengah hari|malam)|good (morning|afternoon|evening))( rovi)?$/.test(q)) return { t: L("Hai! Saya Kay-El. Apa yang anda ingin tahu?", "Hi! I'm Kay-El. What would you like to know?"), a: contoh() };
    if (/^(terima kasih|tq|thanks?|thank you|tima kasih)\b/.test(q) && kata.length < 6) return { t: L("Sama-sama! Tanya lagi jika perlu.", "You're welcome! Ask away if you need more.") };
    if (/(siapa|apa|who|what).*(rovi|awak|anda|kamu|you)( ini| itu)?$|^rovi$|nama (awak|kamu|anda)|your name/.test(q)) return { t: HX ? L("Saya Kay-El, robot pemandu laman HINEX CAMP 2027. Saya menjawab berdasarkan maklumat dalam laman ini sahaja.", "I'm Kay-El, the robot guide for the HINEX CAMP 2027 site. I answer only from information on this site.") : L("Saya Kay-El, robot pemandu laman ADTEC KL Rovers. Saya menjawab berdasarkan maklumat dalam laman ini sahaja.", "I'm Kay-El, the robot guide for the ADTEC KL Rovers site. I answer only from information on this site."), a: contoh() };
    if (/lawatan berpandu|pandu saya|bawa saya|\btour\b|guide me|show me around/.test(q)) return { t: L("Jom, saya tunjukkan bahagian utama laman ini.", "Let's go, I'll show you the main sections."), a: SOLO ? [bHinex()] : bLawatan() };
    if (/^(tolong|bantuan|help|menu)$|(apa|what) .*(boleh|can) .*(bantu|jawab|help|do|buat)/.test(q)) return bantuan();
    if (/(tukar|pilih|change|switch).*(bahasa|language|suara|voice)|\b(osman|yasmin)\b/.test(q) && !/binti|bin /.test(q)) return { t: L("Tekan ikon tetapan di atas untuk memilih bahasa dan suara saya.", "Press the settings icon above to choose the language and my voice."), a: [{ jenis: "tetapan", teks: L("Buka tetapan suara", "Open voice settings") }] };

    if (HX) return jawabHinex(q, kata, isi);

    /* HINEX: disebut terus, atau susulan pendek selepas jawapan HINEX */
    const sebutHinex = /hinex|hcxv|higher institution/.test(q);
    const h = H && (sebutHinex || lama === "hinex") ? HINEX_Q.find((x) => x[0].test(q)) : null;
    /* Susulan hanya jika tiada kata penting lain, supaya "kursus scuba di mana" tidak dijawab dengan lokasi HINEX */
    const susulan = h && !/ahli\b|unit\b|member|rovers|takwim|calendar/.test(q) && !isi.some((k) => !h[0].test(k));
    if (H && (sebutHinex || susulan)) {
      if (h || sebutHinex) { konteks = "hinex"; if (h) return h[1](q); }
      if (sebutHinex) {
        /* Butiran lain: cari jawatankuasa/orang yang berkaitan; jika tiada, beri gambaran umum dan nyatakan hadnya */
        const cari = isi.map((k) => SAMA[k] || k).filter((k) => k.length > 4 && k !== "hinex");
        const hit = cari.length ? dok.filter((x) => /orangHinex|^jk$/.test(x.jenis) && cari.some((k) => x.kata.has(k))).map((x) => ({ d: x, s: 1 })) : [];
        if (hit.length && hit.length < 6) return jawabDok(hit);
        const h2 = hinexUmum();
        if (isi.some((k) => !/^(hinex|camp|20\d\d|higher|institution|expedition)$/.test(k))) h2.n = L("Jika butiran yang anda cari tiada di sini, tanya urus setia HINEX.", "If the detail you need is not here, please ask the HINEX secretariat.");
        return h2;
      }
    }

    /* Tempoh: bulan ini / bulan depan / nama bulan / tahun */
    const d = new Date(), thn = (q.match(/\b20\d\d\b/) || [])[0];
    if (/bulan ini|this month/.test(q)) return ikutBulan(d.getMonth(), d.getFullYear());
    if (/bulan depan|next month/.test(q)) { const n = new Date(d.getFullYear(), d.getMonth() + 1, 1); return ikutBulan(n.getMonth(), n.getFullYear()); }
    const namaBulan = kata.findIndex((k, i) => {
      const m = BULAN.findIndex((b) => b.toLowerCase() === k), n = MONTH.findIndex((b) => b.toLowerCase() === k);
      return m > -1 || (n > -1 && (k !== "may" || /^20\d\d$/.test(kata[i + 1] || "") || /^(in|of|during)$/.test(kata[i - 1] || "")));
    });
    if (namaBulan > -1 && isi.filter((k) => k !== kata[namaBulan] && k !== thn && k !== "bulan" && k !== "month").length === 0) {
      const k = kata[namaBulan], m = BULAN.findIndex((b) => b.toLowerCase() === k);
      return ikutBulan(m > -1 ? m : MONTH.findIndex((b) => b.toLowerCase() === k), thn ? +thn : 0);
    }
    if (thn && isi.every((k) => k === thn || /^(tahun|year|bulan|month)$/.test(k))) {
      const rs = R.filter((r) => r.mula.slice(0, 4) === thn);
      if (rs.length) return jawabRekod(rs, L(`Ada ${rs.length} aktiviti direkodkan pada ${thn}:`, `There are ${rs.length} recorded activities in ${thn}:`));
      return Object.assign(tiada([`aktiviti pada ${thn}`, `activities in ${thn}`]), { a: [bRekod(), bTakwim()] });
    }

    const j = jawatan(q);
    if (j) return j;

    /* Soalan kos/syarat tentang sesuatu aktiviti: nyatakan bahawa ia tiada, kemudian beri fakta aktiviti */
    const akt = jenisAktiviti(q);
    const kosSyarat = /yuran|bayar\w*|harga|\bkos\b|\bfees?\b|\bcost|price|how much|syarat|kelayakan|umur|requirement|insurans|insurance/.test(q);
    if (akt && !/daftar|regist|ahli\b|member|slaid|lencana|badge|gambar|foto|photo|picture/.test(q)) {
      const khusus = isi.filter((k) => !AKT.some((a) => a[1].test(k)));
      const hit = !kosSyarat && khusus.length ? cariDok(kata).filter((x) => x.s >= 0.75) : [];
      if (hit.length && hit[0].d.jenis !== "pautan") return jawabDok(hit);
      if (kosSyarat) akt.t = L("Kos dan syarat aktiviti ini tidak dinyatakan dalam laman. ", "The cost and requirements for this activity are not stated on the site. ") + akt.t.replace(/^Ya, |^Yes, /, "");
      return akt;
    }

    /* Padanan khusus yang kuat (nama program, orang, slaid) mendahului soalan umum */
    const hits = cariDok(kata), u = UMUM.find((x) => x[0].test(q));
    const unik = isi.filter((k) => !/^(yuran|daftar|pendaftaran|ahli|borang|register|registration|member|form|gambar|foto|takwim|jadual|calendar|schedule|berita|news|galeri|gallery|organisasi|emel|email|telefon|alamat|address|sejarah|history|logo|moto|motto)$/.test(k));
    if (hits.length && hits[0].s >= 0.95 && unik.length && !kosSyarat && (!u || unik.join(" ").replace(u[0], "").trim())) return jawabDok(hits);
    if (u) return u[1](q);
    if (hits.length) return jawabDok(hits);
    if (/^(apa|apakah|siapa|siapakah|what|who|ceritakan|tell)\b/.test(q) && !isi.length) return tentangUnit();
    if (/adtec|rovers|unit|kelanasiswa|\bksm\b/.test(q) && isi.length === 0) return tentangUnit();
    return tiada();
  }

  /* =========================================================
     SUARA
     ========================================================= */
  const SUARA = {
    ms: [{ id: "Yasmin", j: "p" }, { id: "Osman", j: "l" }],
    en: [{ id: "Sonia", j: "p", loghat: "UK" }, { id: "Ryan", j: "l", loghat: "UK" }, { id: "Luna", j: "p", loghat: "Singapore" }, { id: "Wayne", j: "l", loghat: "Singapore" }]
  };
  const synth = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window ? window.speechSynthesis : null;
  let senarai = [];
  const muatSuara = () => { try { senarai = synth ? synth.getVoices().filter((v) => v && v.name && v.lang) : []; } catch (e) { senarai = []; } lukisSuara(); };
  const pilihan = { ms: simpan.get("adtecklrovers.rovi.suara.ms") || "Yasmin", en: simpan.get("adtecklrovers.rovi.suara.en") || "Sonia" };
  ["ms", "en"].forEach((b) => { if (!SUARA[b].some((s) => s.id === pilihan[b])) pilihan[b] = SUARA[b][0].id; });
  let bunyi = simpan.get("adtecklrovers.rovi.bunyi") === "1";
  /* tepat = suara yang dipilih wujud; jika tidak, guna suara peranti bagi bahasa yang sama (BM: Indonesia sebagai pilihan akhir) */
  function cariSuara() {
    const b = bhs(), id = pilihan[b], kod = (v) => v.lang.replace("_", "-").toLowerCase();
    const tepat = senarai.find((v) => new RegExp("\\b" + id + "\\b", "i").test(v.name) && kod(v).startsWith(b));
    if (tepat) return { v: tepat, tepat: true };
    const utama = b === "ms" ? ["ms-my", "ms", "id"] : ["en-gb", "en-sg", "en"];
    for (const k of utama) { const v = senarai.find((x) => kod(x).startsWith(k)); if (v) return { v, tepat: false }; }
    return { v: null, tepat: false };
  }
  const untukSebut = (s) => s.replace(/\b(Ts|Dr|Hj|Pn|En|Lt|Kol|No|Bil)\./g, "$1").replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "").replace(/RM\s?(\d+)(\.00)?/g, "$1 ringgit").replace(/(\d)–(\d)/g, L("$1 hingga $2", "$1 to $2")).replace(/ – /g, L(" hingga ", " to ")).replace(/@/g, " at ").replace(/[<>&“”"·→]/g, " ").replace(/\s+/g, " ").trim();
  let giliran = 0;
  function senyap() { giliran++; if (synth) synth.cancel(); root.classList.remove("is-cakap"); rehat(); }
  function sebut(teks) {
    /* Ejaan fonetik untuk sebutan sahaja: "Kay-El" berbunyi seperti "KL" */
    teks = String(teks).replace(/Kay-El/g, bhs() === "en" ? "Kay Ell" : "Kei El");
    senyap();
    if (!synth) return false;
    if (!senarai.length) muatSuara();
    const { v } = cariSuara();
    if (!v && senarai.length) return false; /* jangan baca BM dengan suara bahasa lain */
    const no = giliran;
    /* Ayat pendek berasingan: sesetengah pelayar berhenti selepas kira-kira 14 saat bagi satu ujaran */
    const ayat = untukSebut(teks).replace(/([.!?])\s+/g, "$1\n").split("\n");
    const potong = ayat.flatMap((a) => a.length > 180 ? a.match(/.{1,180}(?=,|\s|$)/g) || [a] : [a]).map((a) => a.trim()).filter((a) => /[\p{L}\d]/u.test(a));
    potong.forEach((a, i) => {
      const u = new SpeechSynthesisUtterance(a);
      if (v) u.voice = v;
      u.lang = v ? v.lang.replace("_", "-") : L("ms-MY", "en-GB");
      const tamat = () => { if (no === giliran) { root.classList.remove("is-cakap"); rehat(); } };
      u.onstart = () => { if (no === giliran) { root.classList.add("is-cakap"); lakon(a, true); } };
      u.onboundary = (e) => { if (no === giliran) sampai(e.charIndex); };
      u.onend = () => { if (no !== giliran) return; if (i === potong.length - 1) tamat(); else mulut(false); };
      u.onerror = tamat;
      synth.speak(u);
    });
    return true;
  }

  /* =========================================================
     GERAKAN: tangan, kepala, badan, mata dan mulut mengikut teks yang dibaca
     Lapisan dijana oleh tools/imej-rovi.py; [x, y, lebar, tinggi] dalam koordinat imej asal 2048 px.
     ========================================================= */
  const LAPIS = {
    beg: ["assets/img/site/rovi-beg.webp", 712, 774, 193, 497],
    tiang: ["assets/img/site/rovi-tiang.webp", 412, 156, 335, 1744], badan: ["assets/img/site/rovi-badan.webp", 683, 738, 795, 704],
    lengan: ["assets/img/site/rovi-lengan.webp", 1377, 771, 188, 229], tangan: ["assets/img/site/rovi-tangan.webp", 1399, 544, 275, 281],
    siku: ["assets/img/site/rovi-siku.webp", 1358, 955, 61, 61], kepala: ["assets/img/site/rovi-kepala.webp", 677, 134, 690, 657],
    mata: ["assets/img/site/rovi-mata.webp", 873, 456, 331, 168], mulut: ["assets/img/site/rovi-mulut.webp", 958, 596, 194, 97]
  };
  const lp = (n) => { const [f, x, y, w, h] = LAPIS[n]; return `<image class="rv-${n}" href="${gbr(f)}" x="${x}" y="${y}" width="${w}" height="${h}" />`; };
  const tokoh = document.createElement("div");
  tokoh.className = "rovi__tokoh";
  tokoh.innerHTML = `<canvas class="rv-bendera" aria-hidden="true"></canvas><svg viewBox="430 110 1260 1190" aria-hidden="true" focusable="false"><g class="rv-semua">${lp("beg")}<g class="rv-tongkat">${lp("tiang")}<path class="rv-ikat" d="M419 205l56-7M484 741l56-7" /><circle class="rv-a" cx="450" cy="190" r="1" /><circle class="rv-b" cx="515" cy="750" r="1" /></g>${lp("badan")}<g class="rv-gl">${lp("lengan")}${lp("tangan")}</g>${lp("siku")}<g class="rv-gk">${lp("kepala")}${lp("mata")}${lp("mulut")}</g></g></svg><button type="button" class="rovi__kibar"></button>`;
  const kurang = matchMedia("(prefers-reduced-motion: reduce)");
  /* Pose: l = lengan bawah, t = tapak tangan, s = lengan bertongkat, k = kepala (darjah); kx/ky = anjakan kepala, b = badan, by = naik/turun, m = buka mata */
  const pose = (p) => { const d = Object.assign({ l: 0, t: 0, s: 0, k: 0, kx: 0, ky: 0, b: 0, by: 0, m: 1 }, p); Object.keys(d).forEach((k) => tokoh.style.setProperty("--" + k, d[k] + (/^k[xy]$|^by$/.test(k) ? "px" : k === "m" ? "" : "deg"))); };
  /* Setiap gerak: senarai [tempoh ms, pose] */
  const GERAK = {
    lambai: [[260, { l: 20, t: 10, k: 4 }], [260, { l: -12, t: -10, k: 4 }], [260, { l: 20, t: 10, k: 4 }], [260, { l: -12, t: -10, k: 4 }], [240, { l: 8, k: 2 }]],
    tunjuk: [[1300, { l: 84, t: 8, k: 5, kx: 8, b: 1.5 }], [500, { l: 74, t: 0, k: 4, kx: 6, b: 1 }]],
    kira: [[300, { l: -14, t: -6, ky: 8 }], [260, { l: 8, t: 6 }], [300, { l: -14, t: -6, ky: 8 }], [260, { l: 4, t: 4 }]],
    maaf: [[380, { l: 52, t: 14, k: -6, ky: 8, m: .55 }], [260, { l: 52, t: 14, k: 3, ky: 8, m: .55 }], [260, { l: 52, t: 14, k: -6, ky: 8, m: .55 }], [420, { l: 44, t: 8, k: -2, ky: 6, m: .7 }]],
    angguk: [[190, { ky: 14, l: -6 }], [190, { ky: -4 }], [190, { ky: 12, l: -6 }], [220, { ky: 0 }]],
    fikir: [[1000, { l: -24, t: -12, k: -7, kx: -4 }], [400, { l: -18, t: -4, k: -4 }]],
    semangat: [[280, { by: -26, s: 9, l: -8, t: -8, k: -3 }], [260, { by: 0, s: -4, l: 10 }], [280, { by: -26, s: 9, l: -8, t: -8, k: 3 }], [280, { by: 0, s: -2 }]],
    diri: [[900, { l: -30, t: -26, k: -3, by: -4 }], [300, { l: -10 }]],
    cakapA: [[520, { l: 26, t: 10, k: 3, b: .8 }], [420, { l: 10, t: -6, k: 1 }]],
    cakapB: [[520, { l: -10, t: -10, k: -3, s: 3, b: -.8 }], [420, { l: 6, t: 4, k: -1 }]]
  };
  /* Kata dalam teks -> gerak (keutamaan mengikut susunan) */
  const ISYARAT = [["lambai", /\b(hai|hi|hello|helo|jumpa|sama-sama|welcome|see you)\b/i], ["maaf", /\b(maaf|sorry|belum|tiada|tidak dinyatakan|not (stated|been|open|have)|no (specific|separate))\b/i],
    ["semangat", /\b(jom|let's go|hinex camp|trek|trail|kembara|volunteering|perkhemahan|expedition)\b/i], ["diri", /\b(saya|suara saya|i'm|my voice|this is how)\b/i],
    ["tunjuk", /\b(tekan|klik|butang|lihat|buka|isi|borang|di sini|tab|laman|emel|hubungi|press|click|open|see|fill|form|here|email|contact|gallery|galeri)\b/i],
    ["angguk", /\b(ya|yes|baik|sure|boleh|can|sedia|ready|salah satu)\b/i], ["fikir", /\?|\b(tanya|soalan|ask|question|cuba|mungkin|may)\b/i], ["kira", /\d+|\b(jenis|types|senarai|list)\b/i]];
  let masaGerak = [], isyarat = [], silih = 0;
  function jalan(nama) {
    masaGerak.forEach(clearTimeout); masaGerak = [];
    let t = 0;
    GERAK[nama].forEach(([ms, p]) => { masaGerak.push(setTimeout(() => pose(p), t)); t += ms; });
    masaGerak.push(setTimeout(() => pose({}), t));
    tokoh.dataset.gerak = nama;
    if (nama === "semangat") tiup(tokoh, .9);
  }
  const mulut = (on) => tokoh.classList.toggle("is-mulut", on);
  /* Cari isyarat dalam ayat; ruang tanpa kata kunci diisi dengan gerak bercakap yang silih berganti */
  function rancang(a) {
    const c = [];
    ISYARAT.forEach(([g, re], u) => { const x = new RegExp(re.source, "gi"); let m; while ((m = x.exec(a))) c.push({ i: m.index, g, u }); });
    c.sort((x, y) => x.u - y.u);
    const pilih = [];
    c.forEach((x) => { if (!pilih.some((y) => Math.abs(y.i - x.i) < 24 || (y.g === x.g && Math.abs(y.i - x.i) < 60))) pilih.push(x); });
    for (let i = 0; i < Math.max(1, a.length - 8); i += 20) if (!pilih.some((y) => Math.abs(y.i - i) < 24)) pilih.push({ i, g: silih++ % 2 ? "cakapB" : "cakapA" });
    return pilih.sort((x, y) => x.i - y.i);
  }
  const HURUF_SESAAT = 14;
  let adaSempadan = false;
  function lakon(a, suara) {
    if (kurang.matches) return;
    isyarat.forEach((x) => clearTimeout(x.t)); adaSempadan = false; mulut(true);
    isyarat = rancang(a);
    isyarat.forEach((x) => (x.t = setTimeout(() => { if (!x.siap && !(suara && adaSempadan)) { x.siap = true; jalan(x.g); } }, (x.i / HURUF_SESAAT) * 1000)));
  }
  /* Pelayar yang melaporkan kedudukan perkataan: ikut kedudukan sebenar, bukan anggaran */
  function sampai(i) {
    if (!i || kurang.matches) return;
    adaSempadan = true;
    const x = isyarat.filter((y) => !y.siap && y.i <= i + 2).pop();
    if (x) { isyarat.forEach((y) => { if (y.i <= x.i) y.siap = true; }); jalan(x.g); }
  }
  function rehat() { isyarat.forEach((x) => clearTimeout(x.t)); isyarat = []; clearTimeout(bisu); mulut(false); }
  /* Suara dimatikan: gerakan mengikut anggaran masa membaca, paling lama 9 saat */
  let bisu = 0;
  function lakonSenyap(teks) {
    rehat();
    if (kurang.matches) return;
    const a = untukSebut(teks).slice(0, 9 * HURUF_SESAAT);
    lakon(a, false);
    bisu = setTimeout(rehat, (a.length / HURUF_SESAAT) * 1000 + 300);
  }
  const ucap = (teks) => { if (!(bunyi && sebut(teks))) lakonSenyap(teks); };
  (function kelip() { setTimeout(() => { if (!kurang.matches && tokoh.offsetParent) { tokoh.classList.add("is-kelip"); setTimeout(() => tokoh.classList.remove("is-kelip"), 150); } kelip(); }, 2400 + Math.random() * 3200); })();
  pose({});

  /* =========================================================
     BENDERA HINEX pada hujung tongkat: kain dilukis pada <canvas> sebagai jalur menegak dan ditambat pada dua ikatan
     (.rv-a, .rv-b) di tongkat, jadi bendera mengikut setiap gerakan Kay-El. Angin bertambah apabila penunjuk melintas,
     bendera ditekan, atau Kay-El bersorak. Tekstur dijana oleh tools/warna-logo.py.
     ========================================================= */
  const GBR_BENDERA = gbr("assets/img/site/rovi-bendera.webp");
  const angin = new WeakMap();
  function tiup(el, kuat) { const g = angin.get(el); if (g) g(kuat); }
  function kibar(el) {
    const c = $("canvas", el), x = c.getContext("2d"), a = $(".rv-a", el), b = $(".rv-b", el), N = 60;
    const kain = new Image(); let tekstur = null, kuat = .4, fasa = 0, lalu = 0, id = 0, nampak = false, px = null;
    angin.set(el, (k) => { kuat = Math.min(1.3, kuat + k); });
    const tengah = (n, r, s) => { const q = n.getBoundingClientRect(); return [(q.left + q.width / 2 - r.left) * s, (q.top + q.height / 2 - r.top) * s]; };
    function lukis(dt) {
      const r = c.getBoundingClientRect(); if (!r.width || !kain.naturalWidth) return;
      const W = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 3)), H = Math.round(W * c.clientHeight / c.clientWidth);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; tekstur = null; }
      const A = tengah(a, r, W / r.width), B = tengah(b, r, W / r.width), tx = B[0] - A[0], ty = B[1] - A[1], tinggi = Math.hypot(tx, ty), panjang = tinggi * 1.5;
      if (!tekstur) { /* kecilkan sekali sahaja supaya logo kekal tajam */
        tekstur = document.createElement("canvas"); tekstur.height = Math.max(1, Math.round(tinggi)); tekstur.width = Math.round(tekstur.height * 1.5);
        const k = tekstur.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(kain, 0, 0, tekstur.width, tekstur.height);
      }
      const asas = .4 + .12 * Math.sin(fasa * .17) + (el.classList.contains("is-mulut") ? .12 : 0);
      kuat += (asas - kuat) * Math.min(1, dt * .9); fasa += dt * (2.4 + 5 * kuat);
      const P = [A], teduh = [0], ds = panjang / N;
      for (let i = 1; i <= N; i++) {
        const u = i / N, mula = Math.min(1, u * 2.4), g = u * 7.4 - fasa;
        const naik = mula * (.05 + .2 * kuat) * Math.sin(g) + .13 * (1 - Math.min(1, kuat)) * u, dalam = mula * (.3 + .38 * Math.min(1, kuat)) * Math.sin(g + 1.1);
        P.push([P[i - 1][0] - ds * Math.cos(dalam) * Math.cos(naik), P[i - 1][1] + ds * Math.sin(naik)]); teduh.push(dalam);
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      const tw = tekstur.width, th = tekstur.height, sw = tw / N;
      for (let i = N - 1; i >= 0; i--) {
        const p = P[i + 1], q = P[i], sx = (N - 1 - i) * sw, lebih = i ? Math.min(1.2, tw - sx - sw) : 0;
        x.setTransform((q[0] - p[0]) / sw, (q[1] - p[1]) / sw, tx / th, ty / th, p[0], p[1]);
        x.drawImage(tekstur, sx, 0, sw + lebih, th, 0, 0, sw + lebih, th);
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
      const cahaya = x.createLinearGradient(A[0], 0, P[N][0], 0), jarak = A[0] - P[N][0];
      for (let i = 0; i <= N; i += 3) { const s = teduh[i]; cahaya.addColorStop(Math.min(1, Math.max(0, (A[0] - P[i][0]) / jarak)), s > 0 ? `rgba(0,0,0,${(s * .38).toFixed(3)})` : `rgba(255,255,255,${(-s * .28).toFixed(3)})`); }
      x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); for (let i = N; i >= 0; i--) x.lineTo(P[i][0] + tx, P[i][1] + ty); x.closePath();
      x.fillStyle = cahaya; x.fill(); x.lineWidth = Math.max(1, W / 420); x.strokeStyle = "rgba(255,255,255,.45)"; x.stroke();
    }
    const bingkai = (t) => { id = 0; if (!nampak) return; lukis(Math.min(.05, (t - lalu) / 1000 || 0)); lalu = t; mula(); };
    function mula() { if (!id && nampak && !kurang.matches) id = requestAnimationFrame(bingkai); }
    const segar = () => { if (kurang.matches) lukis(0); mula(); };
    kain.onload = segar; kain.src = GBR_BENDERA;
    new IntersectionObserver((e) => { nampak = e[e.length - 1].isIntersecting; if (nampak) segar(); }).observe(c);
    new ResizeObserver(segar).observe(c); kurang.addEventListener("change", segar);
    addEventListener("pointermove", (e) => {
      if (!nampak) return;
      const r = c.getBoundingClientRect(), dekat = e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40;
      if (dekat && px) kuat = Math.min(1.15, kuat + Math.hypot(e.clientX - px[0], e.clientY - px[1]) * .0022);
      px = dekat ? [e.clientX, e.clientY] : null;
    }, { passive: true });
  }

  /* =========================================================
     ANTARA MUKA
     ========================================================= */
  const root = document.createElement("div");
  root.id = "rovi"; root.className = "rovi"; root.setAttribute("data-noi18n", "");
  const ikon = (p) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I_BUNYI = ikon('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'), I_SENYAP = ikon('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 5 6M22 9l-5 6"/>');
  const I_TETAPAN = ikon('<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>');
  root.innerHTML = `
    <div class="rovi__sapa" hidden><button type="button" class="rovi__sapatxt"></button><button type="button" class="rovi__sapax">×</button></div>
    <button type="button" class="rovi__btn" aria-expanded="false" aria-controls="roviPanel"><img src="${AVATAR}" alt="" width="64" height="64" /><b class="sr"></b></button>
    <section class="rovi__panel" id="roviPanel" role="dialog" hidden>
      <header class="rovi__head">
        <img src="${AVATAR}" alt="" width="44" height="44" />
        <span class="rovi__nama"><b>Kay-El</b><small></small></span>
        <button type="button" class="rovi__ic" data-r="bunyi"></button>
        <button type="button" class="rovi__ic" data-r="tetapan" aria-expanded="false" aria-controls="roviSet">${I_TETAPAN}</button>
        <button type="button" class="rovi__ic" data-r="tutup">${ikon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
      </header>
      <div class="rovi__set" id="roviSet" hidden></div>
      <div class="rovi__edge" role="note" hidden></div>
      <div class="rovi__pentas"></div>
      <div class="rovi__log" role="log" aria-live="polite" tabindex="0"></div>
      <form class="rovi__form"><input type="text" maxlength="200" autocomplete="off" enterkeyhint="send" /><button type="submit">${ikon('<path d="M4 12h15M13 6l6 6-6 6"/>')}</button></form>
    </section>
    <section class="rovi__tur" role="dialog" hidden></section>`;
  document.body.appendChild(root);
  const btn = $(".rovi__btn", root), panel = $(".rovi__panel", root), log = $(".rovi__log", root), form = $(".rovi__form", root), input = $("input", form), set = $(".rovi__set", root), sapa = $(".rovi__sapa", root), tur = $(".rovi__tur", root), edge = $(".rovi__edge", root), pentas = $(".rovi__pentas", root);
  pentas.appendChild(tokoh);
  kibar(tokoh);
  let kenalBendera = false;
  $(".rovi__kibar", tokoh).addEventListener("click", () => {
    tiup(tokoh, 1); if (!kurang.matches) jalan("semangat");
    if (kenalBendera || panel.hidden) return;
    kenalBendera = true;
    mesej({ t: L("Ini bendera HINEX CAMP XV 2027. Sentuh atau lalukan penunjuk pada bendera untuk mengibarkannya!", "This is the HINEX CAMP XV 2027 flag. Tap it or sweep your pointer across it to make it fly!"), a: [tanya(L("Apa itu HINEX CAMP 2027?", "What is HINEX CAMP 2027?"))] }, "rovi");
  });
  const telefon = () => matchMedia("(max-width: 560px)").matches;
  const halus = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  /* ---------- Makluman "buka dalam Microsoft Edge" ----------
     Alamat www ditulis penuh kerana laman dibenam dalam Google Sites (location = alamat Apps Script).
     Pautan guna target _self: iframe Google Sites tiada allow-top-navigation, jadi _top disekat senyap.
     microsoft-edge: hanya untuk Windows; Mac/Linux dapat pautan muat turun dan telefon hanya salin pautan. */
  const WWW = "https://www.adtecklrovers.my/";
  const alamat = () => {
    if (!HX) return WWW;
    const jenis = document.documentElement.classList;
    return WWW + "hinex2027" + (jenis.contains("solo-tj") ? "/tinjauan" : jenis.contains("solo-mt") ? "/muat-turun" : "");
  };
  const UA = navigator.userAgent, MUDAH = /Android|iPhone|iPad|iPod|Mobile/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const EDGE_PC = /\bEdg\//.test(UA) && !MUDAH, WINDOWS = /Windows NT/.test(UA) && !MUDAH;
  const K_EDGE = "adtecklrovers.rovi.edge";
  let tutupEdge = simpan.get(K_EDGE) === "1", edgeKini = "", notaEdge = "";
  function lukisEdge() {
    /* Tetapan suara sentiasa menunjukkannya; di luar tetapan boleh ditutup, dan di telefon hanya apabila suara dihidupkan */
    const dlmSet = !set.hidden, papar = !EDGE_PC && !cariSuara().tepat && (dlmSet || (!tutupEdge && (!MUDAH || bunyi)));
    edge.hidden = !papar;
    if (!papar) { edgeKini = ""; return; }
    const nama = L("Osman dan Yasmin", "Sonia and Ryan");
    const teks = MUDAH ? L(`Untuk suara ${nama} yang lebih jelas, buka laman ini dalam Microsoft Edge pada komputer.`, `For the clearer ${nama} voices, open this site in Microsoft Edge on a computer.`)
      : L(`Suara saya lebih jelas dalam Microsoft Edge, dengan suara ${nama}.`, `I sound clearer in Microsoft Edge, with the ${nama} voices.`);
    const html = `<p>${esc(teks)}</p>${dlmSet ? "" : `<button type="button" class="rovi__edgex" data-e="tutup" aria-label="${L("Tutup makluman", "Dismiss notice")}">×</button>`}
      <div class="rovi__acts">${WINDOWS ? `<a class="rovi__act" data-e="buka" target="_self" href="microsoft-edge:${alamat()}">${L("Buka dalam Edge", "Open in Edge")}</a>` : ""}<button type="button" class="rovi__act rovi__act--tanya" data-e="salin">${L("Salin pautan", "Copy link")}</button>${!WINDOWS && !MUDAH ? `<a class="rovi__act rovi__act--tanya" href="https://www.microsoft.com/edge/download" target="_blank" rel="noopener">${L("Muat turun Edge", "Get Edge")} ↗</a>` : ""}</div>
      <p class="rovi__nota" role="status">${esc(notaEdge)}</p>`;
    if (html === edgeKini) return;
    const fokus = edge.contains(document.activeElement) ? document.activeElement.dataset.e : "";
    edge.innerHTML = edgeKini = html;
    const f = fokus && $(`[data-e="${fokus}"]`, edge); if (f) f.focus();
  }
  function salin(teks, siap) {
    const lama = () => {
      const t = document.createElement("textarea"); t.value = teks; t.readOnly = true; t.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(t); t.select();
      let jaya = false; try { jaya = document.execCommand("copy"); } catch (e) { /* disekat */ }
      t.remove(); siap(jaya);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(() => siap(true), lama); else lama();
  }
  edge.addEventListener("click", (e) => {
    const x = e.target.closest("[data-e]"); if (!x) return;
    if (x.dataset.e === "tutup") { tutupEdge = true; simpan.set(K_EDGE, "1"); lukisEdge(); if (!telefon()) input.focus({ preventScroll: true }); return; }
    if (x.dataset.e === "buka") { senyap(); setTimeout(() => { notaEdge = L("Pilih \"Buka\" jika pelayar bertanya. Jika Edge tidak terbuka, salin pautan dan tampal dalam Edge.", "Choose \"Open\" if your browser asks. If Edge does not open, copy the link and paste it into Edge."); lukisEdge(); }, 300); return; }
    salin(alamat(), (ok) => {
      notaEdge = ok && MUDAH ? L("Pautan disalin. Buka pautan ini dalam Microsoft Edge pada komputer.", "Link copied. Open it in Microsoft Edge on a computer.") : ok ? L("Pautan disalin. Tampal dalam bar alamat Microsoft Edge.", "Link copied. Paste it into the Microsoft Edge address bar.") : L("Taip alamat ini dalam Microsoft Edge: ", "Type this address in Microsoft Edge: ") + alamat();
      lukisEdge(); const b = $('[data-e="salin"]', edge); if (b) b.focus({ preventScroll: true });
    });
  });

  function lukisSuara() {
    if (!root.isConnected || !set) return;
    lukisEdge();
    const b = bhs(), { v, tepat } = cariSuara(), id = pilihan[b];
    let nota;
    if (!synth || (!v && senarai.length) || (!senarai.length && sudahTunggu)) nota = L("Pelayar ini tiada suara untuk bahasa ini.", "This browser has no English voice.");
    else if (v && !tepat) nota = L(`Suara ${id} dibekalkan oleh Microsoft Edge. Pelayar ini menggunakan suara peranti: ${v.name}.`, `${id}'s voice is supplied by Microsoft Edge. This browser is using a device voice: ${v.name}.`);
    else nota = v ? L(`Suara ${id} sedia digunakan.`, `${id}'s voice is ready.`) : L("Memuatkan suara…", "Loading voices…");
    const jan = { p: L("perempuan", "female"), l: L("lelaki", "male") };
    const fokus = document.activeElement && set.contains(document.activeElement) ? document.activeElement.dataset : null;
    set.innerHTML = `<div class="rovi__baris"><span>${L("Bahasa", "Language")}</span><span role="group" aria-label="${L("Bahasa", "Language")}"><button type="button" class="rovi__chip" data-lang="ms" lang="ms" aria-pressed="${b === "ms"}">Bahasa Melayu</button><button type="button" class="rovi__chip" data-lang="en" lang="en" aria-pressed="${b === "en"}">English</button></span></div>
      <div class="rovi__baris"><span>${L("Suara", "Voice")}</span><span role="group" aria-label="${L("Suara", "Voice")}">${SUARA[b].map((s) => `<button type="button" class="rovi__chip" data-suara="${s.id}" aria-pressed="${s.id === id}">${s.id} <small>${jan[s.j]}${s.loghat ? ", " + s.loghat : ""}</small></button>`).join("")}</span></div>
      <p class="rovi__nota">${esc(nota)}</p>`;
    if (fokus) { const f = fokus.lang ? $(`[data-lang="${fokus.lang}"]`, set) : $(`[data-suara="${fokus.suara}"]`, set); if (f) f.focus(); }
  }
  let sudahTunggu = false;
  if (synth) {
    muatSuara();
    if (synth.addEventListener) synth.addEventListener("voiceschanged", muatSuara);
    setTimeout(() => { sudahTunggu = true; muatSuara(); }, 3000);
  } else lukisSuara();

  function label() {
    $(".sr", btn).textContent = L("Tanya Kay-El, pemandu laman", "Ask Kay-El, the site guide");
    panel.setAttribute("aria-label", L("Kay-El, pemandu laman", "Kay-El, site guide"));
    $$(".rovi__kibar").forEach((x) => x.setAttribute("aria-label", L("Kibarkan bendera HINEX CAMP", "Wave the HINEX CAMP flag")));
    $(".rovi__nama small", root).textContent = L("Pemandu laman", "Site guide");
    $(".rovi__sapatxt", root).textContent = HX ? L("Ada soalan tentang HINEX?", "Questions about HINEX?") : L("Hai, saya Kay\u2011El! Ada soalan?", "Hi, I'm Kay\u2011El! Any questions?");
    $(".rovi__sapax", root).setAttribute("aria-label", L("Tutup sapaan", "Dismiss greeting"));
    input.placeholder = L("Taip soalan anda…", "Type your question…");
    input.setAttribute("aria-label", L("Soalan anda", "Your question"));
    $("button", form).setAttribute("aria-label", L("Hantar", "Send"));
    const nama = { bunyi: bunyi ? L("Matikan suara", "Turn voice off") : L("Hidupkan suara", "Turn voice on"), tetapan: L("Pilih bahasa dan suara", "Choose language and voice"), tutup: L("Tutup", "Close") };
    Object.keys(nama).forEach((k) => { const x = $(`[data-r="${k}"]`, root); x.setAttribute("aria-label", nama[k]); x.title = nama[k]; });
    const bb = $('[data-r="bunyi"]', root); bb.innerHTML = bunyi ? I_BUNYI : I_SENYAP; bb.setAttribute("aria-pressed", bunyi);
  }
  const setBunyi = (on) => { bunyi = on; simpan.set("adtecklrovers.rovi.bunyi", on ? "1" : "0"); if (!on) senyap(); label(); lukisEdge(); };

  /* ---------- Mesej ---------- */
  const teksPenuh = (j) => [j.t].concat((j.li || []).map((x) => x.replace(/\.?$/, ".")), j.n || "").filter(Boolean).join(" ");
  const tindakan = new WeakMap();
  const butang = (a) => {
    const el = document.createElement(a.jenis === "url" ? "a" : "button");
    el.className = "rovi__act" + (a.jenis === "tanya" ? " rovi__act--tanya" : "");
    el.textContent = a.teks + (a.jenis === "url" && /^https?:/.test(a.href) ? " ↗" : "");
    if (a.jenis === "url") { el.href = a.href; if (/^https?:/.test(a.href)) { el.target = "_blank"; el.rel = "noopener"; } } else { el.type = "button"; tindakan.set(el, a); }
    return el;
  };
  function mesej(j, siapa) {
    const el = document.createElement("div");
    el.className = "rovi__m rovi__m--" + siapa;
    if (siapa === "saya") el.textContent = j;
    else {
      el.innerHTML = `<p>${esc(j.t)}</p>` + (j.li && j.li.length ? `<ul>${j.li.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "") + (j.n ? `<p class="rovi__n">${esc(j.n)}</p>` : "");
      const kaki = document.createElement("div"); kaki.className = "rovi__acts";
      (j.a || []).forEach((a) => kaki.appendChild(butang(a)));
      if (synth) { const s = document.createElement("button"); s.type = "button"; s.className = "rovi__dengar"; s.innerHTML = I_BUNYI; s.setAttribute("aria-label", L("Dengar jawapan ini", "Listen to this answer")); s.title = s.getAttribute("aria-label"); tindakan.set(s, { jenis: "dengar", teks: teksPenuh(j), bahasa: bhs() }); kaki.appendChild(s); }
      el.appendChild(kaki);
    }
    log.appendChild(el);
    while (log.children.length > 60) log.firstChild.remove();
    log.scrollTo({ top: siapa === "saya" ? log.scrollHeight : Math.max(0, el.offsetTop - 60), behavior: halus() });
    return el;
  }
  function balas(j) { mesej(j, "rovi"); ucap(teksPenuh(j)); }
  function hantar(q) { q = q.trim(); if (!q) return; mesej(q, "saya"); balas(jawab(q)); }
  function sambut() {
    log.innerHTML = "";
    konteks = "";
    const j = { t: HX ? L("Hai, saya Kay-El! Selamat datang ke HINEX CAMP 2027. Tanya saya apa-apa tentang program ini.", "Hi, I'm Kay-El! Welcome to HINEX CAMP 2027. Ask me anything about the programme.") : L("Hai, saya Kay-El! Tanya saya apa-apa tentang ADTEC KL Rovers, atau ikut lawatan berpandu.", "Hi, I'm Kay-El! Ask me anything about ADTEC KL Rovers, or take the guided tour."), a: bLawatan().concat(contoh()) };
    mesej(j, "rovi"); log.scrollTop = 0;
    return j;
  }

  const K_SAPA = "adtecklrovers.rovi.sapa" + (HX ? ".hinex" : "");
  function buka() {
    tamatTur(); tutupSapa();
    panel.hidden = false; root.classList.add("is-buka"); btn.setAttribute("aria-expanded", "true");
    pentas.appendChild(tokoh);
    if (!log.children.length) ucap(sambut().t);
    if (!telefon()) input.focus({ preventScroll: true }); else $('[data-r="tutup"]', root).focus({ preventScroll: true });
  }
  function tutup(fokus) { senyap(); panel.hidden = true; root.classList.remove("is-buka"); btn.setAttribute("aria-expanded", "false"); if (fokus) btn.focus({ preventScroll: true }); }
  function tutupSapa() { if (sapa.hidden) return; sapa.hidden = true; simpan.set(K_SAPA, "1"); }

  /* ---------- Bawa pengunjung ke bahagian laman ---------- */
  const tanda = (el) => { if (!el) return; el.classList.remove("rovi-tanda"); void el.offsetWidth; el.classList.add("rovi-tanda"); setTimeout(() => el.classList.remove("rovi-tanda"), 2600); };
  function pergi(id, sub, ke) {
    const t = $(`[role="tab"][data-tab="${id}"]`);
    if (t) t.click();
    const sb = sub && $(`#${id} .subtab[data-sub="${sub}"]`);
    if (sb) sb.click();
    const el = ke ? $(ke) : sb;
    setTimeout(() => { if (el) { scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 160), behavior: halus() }); tanda(el); } }, 120);
  }
  function buat(a) {
    if (a.jenis === "dengar") { if (root.classList.contains("is-cakap")) return senyap(); if (!sebut(a.teks)) { lakonSenyap(a.teks); set.hidden = false; $('[data-r="tetapan"]', root).setAttribute("aria-expanded", "true"); lukisSuara(); } return; }
    if (a.jenis === "tanya") return hantar(a.teks);
    if (a.jenis === "lawatan") return mulaTur();
    if (a.jenis === "tetapan") { set.hidden = false; $('[data-r="tetapan"]', root).setAttribute("aria-expanded", "true"); lukisSuara(); return; }
    if (telefon()) tutup(false);
    if (a.jenis === "tab") pergi(a.id, a.sub);
    if (a.jenis === "tinjauan" && window.bukaTinjauan) window.bukaTinjauan();
    if (a.jenis === "galeri") { pergi("galeri", "", "#galeriFilter"); const c = $$("#galeriFilter .chip").find((x) => x.dataset.al === a.album); if (c) c.click(); }
    if (a.jenis === "skrol") pergi(a.id, "", a.ke);
    if (a.jenis === "rekod") { pergi("acara", "lepas"); const f = $("#cariRekod"); if (f) { f.value = a.cari; f.dispatchEvent(new CustomEvent("input", { detail: "semua" })); } }
    if (a.jenis === "aktiviti") { pergi("aktiviti"); const f = $("#cariAktiviti"); if (f) { f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); } const k = $$("#senaraiAktiviti .act").find((x) => x.dataset.nama === a.nama); setTimeout(() => { if (k) { scrollTo({ top: Math.max(0, k.getBoundingClientRect().top + scrollY - 220), behavior: halus() }); tanda(k); } }, 160); }
    if (a.jenis === "slaid") { pergi("pdp", "pdp-slaid"); a.b.click(); }
  }

  /* ---------- Lawatan berpandu ---------- */
  const LANGKAH = () => (HX ? [
    ["utama", "", "#countdown", L("Selamat datang ke HINEX CAMP 2027! Di Utama, anda boleh lihat tarikh, tempat dan kiraan detik.", "Welcome to HINEX CAMP 2027! Home shows the dates, venue and countdown.")],
    ["mengenai", "ringkasan", "", L("Mengenai menerangkan latar belakang, objektif, tema dan jawatankuasa program.", "About covers the background, objectives, theme and committee.")],
    ["program", "modul", "", L(`Di Kehidupan Ekspedisi, lihat ${H.modul.filter((m) => m.sah).length} aktiviti utama, daripada Youth Forum hingga Malam Pengakap.`, `Expedition Life lists ${H.modul.filter((m) => m.sah).length} main activities, from the Youth Forum to the Scouts' Night.`)],
    ["program", "persediaan", "", L("Senarai semak ini membantu anda bersedia untuk berkhemah. Tandakan item yang sudah siap.", "This checklist helps you prepare for camping. Tick the items you have ready.")],
    ["pendaftaran", "", H.tinjauan ? "#tinjauan" : "", H.pautan.pendaftaranPeserta || H.pautan.pendaftaranKontinjen || !H.tinjauan ? L("Pendaftaran menerangkan langkah, kelayakan dan yuran penyertaan.", "Registration explains the steps, eligibility and fees.") : L("Pendaftaran rasmi belum dibuka. Buat masa ini, PIC Daerah KSM boleh mengisi tinjauan jangkaan penyertaan di sini.", "Official registration is not open yet. For now, KSM district PICs can fill in the expected participation survey here.")],
    ["muatturun", "", "#dokumenList", L("Muat Turun menyimpan kertas kerja, senarai jawatankuasa dan tentatif program.", "Downloads holds the proposal, the committee list and the tentative programme.")],
    ["faq", "", "#faqList", L("Soalan Lazim menghimpunkan soalan yang kerap ditanya. Anda juga boleh terus bertanya kepada saya.", "The FAQ gathers common questions. You can also just ask me.")],
    ["hubungi", "", "#hubungi .join__main", L("Akhir sekali, hubungi urus setia melalui WhatsApp, telefon atau emel di sini. Jumpa di HINEX CAMP!", "Finally, contact the secretariat here by WhatsApp, phone or email. See you at HINEX CAMP!")]
  ] : [
    ["utama", "", "", L("Ini halaman Utama. Di sini anda boleh lihat hebahan terkini, kiraan detik HINEX CAMP dan kuiz vibe Rovers.", "This is Home. You will find the latest announcements, the HINEX CAMP countdown and the Rovers vibe quiz.")],
    ["aktiviti", "", "#aktiviti .toolbar", L(`Tab Aktiviti memaparkan ${D.aktiviti.length} jenis aktiviti. Klik kad untuk menandakan aktiviti yang anda minati.`, `The Activities tab shows ${D.aktiviti.length} activity types. Click a card to mark the ones you like.`)],
    ["acara", "lepas", "", L(`Di Acara, Senarai Aktiviti merekodkan ${R.length} program yang boleh dicari mengikut nama, tahun atau tempat.`, `Under Events, the Activity List has ${R.length} entries you can search by name, year or venue.`)],
    ["acara", "takwim", "", L("Takwim menunjukkan perancangan unit mengikut bulan.", "The Calendar shows the unit's plans month by month.")],
    ["organisasi", "pimpinan", "", L("Organisasi memperkenalkan barisan Majlis Pengakap Daerah.", "Organisation introduces the District Scout Council.")],
    ["pdp", "pdp-slaid", "", L("PdP KSM menyimpan slaid, borang portfolio dan bahan rujukan Pengakap Kelana.", "PdP KSM holds slides, portfolio forms and reference material for Rover Scouts.")],
    ["galeri", "", "#galeriFilter", L("Galeri menyimpan gambar aktiviti, poster program dan lencana.", "The Gallery holds activity photos, programme posters and badges.")],
    ["sertai", "", "#sertai .join__main", L("Akhir sekali, Sertai & Hubungi. Isi borang di sini untuk menjadi ahli. Jumpa di trek!", "Finally, Join & Contact. Fill in the form here to become a member. See you on the trail!")]
  ]);
  let langkah = -1;
  function lukisTur(gerak) {
    const S = LANGKAH(), s = S[langkah], akhir = langkah === S.length - 1;
    if (gerak) pergi(s[0], s[1], s[2]);
    tur.setAttribute("aria-label", L("Lawatan berpandu Kay-El", "Kay-El's guided tour"));
    tur.innerHTML = `<div><p aria-live="polite">${esc(s[3])}</p><div class="rovi__turk"><small>${langkah + 1} / ${S.length}</small><button type="button" data-t="tamat">${L("Tamat", "End")}</button>${langkah ? `<button type="button" data-t="-1">${L("Kembali", "Back")}</button>` : ""}<button type="button" class="utama" data-t="${akhir ? "tanya" : "1"}">${akhir ? L("Tanya Kay-El", "Ask Kay-El") : L("Seterusnya", "Next")}</button></div></div>`;
    tur.prepend(tokoh);
    $(".utama", tur).focus({ preventScroll: true });
    ucap(s[3]);
  }
  function mulaTur() { tutup(false); langkah = 0; tur.hidden = false; root.classList.add("is-tur"); lukisTur(true); }
  function tamatTur() { if (langkah < 0) return; langkah = -1; tur.hidden = true; root.classList.remove("is-tur"); senyap(); }

  /* ---------- Peristiwa ---------- */
  btn.addEventListener("click", () => (panel.hidden ? buka() : tutup(true)));
  $(".rovi__sapatxt", root).addEventListener("click", buka);
  $(".rovi__sapax", root).addEventListener("click", tutupSapa);
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; hantar(q); });
  log.addEventListener("click", (e) => { const b = e.target.closest("button"), a = b && tindakan.get(b); if (a) buat(a); });
  root.addEventListener("click", (e) => {
    const r = e.target.closest("[data-r]"), s = e.target.closest("[data-suara]"), t = e.target.closest("[data-t]");
    if (r) {
      if (r.dataset.r === "tutup") tutup(true);
      if (r.dataset.r === "tetapan") { set.hidden = !set.hidden; r.setAttribute("aria-expanded", !set.hidden); lukisSuara(); }
      if (r.dataset.r === "bunyi") {
        setBunyi(!bunyi);
        if (bunyi && !sebut(L("Suara saya sudah dihidupkan.", "My voice is on."))) { set.hidden = false; $('[data-r="tetapan"]', root).setAttribute("aria-expanded", "true"); lukisSuara(); }
      }
    }
    if (s) {
      pilihan[bhs()] = s.dataset.suara; simpan.set("adtecklrovers.rovi.suara." + bhs(), s.dataset.suara);
      setBunyi(true); lukisSuara(); ucap(L("Hai, saya Kay-El. Beginilah suara saya.", "Hi, I'm Kay-El. This is how I sound."));
    }
    if (t) {
      if (t.dataset.t === "tamat") { tamatTur(); btn.focus({ preventScroll: true }); }
      else if (t.dataset.t === "tanya") buka();
      else { langkah += +t.dataset.t; lukisTur(true); }
    }
  });
  root.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; e.stopPropagation(); if (langkah >= 0) { tamatTur(); btn.focus(); } else if (!panel.hidden) tutup(true); });
  document.addEventListener("rovers:lang", () => {
    senyap(); notaEdge = ""; label(); lukisSuara();
    if (langkah >= 0) return lukisTur(false);
    if (log.children.length) { const kosong = log.querySelectorAll(".rovi__m").length <= 1; if (kosong) sambut(); else mesej({ t: L("Baik, saya akan menjawab dalam Bahasa Melayu.", "Sure, I'll answer in English from now on.") }, "rovi"); }
  });
  addEventListener("pagehide", senyap);

  label();
  if (!SOLO && simpan.get(K_SAPA) !== "1") setTimeout(() => { if (panel.hidden && langkah < 0) sapa.hidden = false; }, 2500);
  /* Banner jemputan HINEX di laman utama: tokoh yang sama, digerakkan oleh CSS (rovi.css) */
  const jemput = $("[data-rovi-jemput]");
  if (jemput) { const k = tokoh.cloneNode(true); k.className = "rovi__tokoh"; jemput.appendChild(k); kibar(k);
    $(".rovi__kibar", k).addEventListener("click", () => { tiup(k, 1); k.classList.remove("is-sorak"); void k.offsetWidth; k.classList.add("is-sorak"); }); }
  $$("[data-tanya-hinex]").forEach((b) => b.addEventListener("click", () => { if (panel.hidden) buka(); hantar(L("Apa itu HINEX CAMP 2027?", "What is HINEX CAMP 2027?")); }));
  window.__rovi = { jawab, buka };
})();
