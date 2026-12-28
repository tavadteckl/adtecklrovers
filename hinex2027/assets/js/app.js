(() => {
  "use strict";
  const D = window.HINEX;
  /* Halaman berasingan: Apps Script ?page=tinjauan / ?page=muatturun, atau hinex2027/?tinjauan / ?muat-turun */
  const PG = window.ROVERS_ENV && window.ROVERS_ENV.page;
  const SOLO = PG === "tinjauan" || /(^|[?&])tinjauan(=|&|$)/.test(location.search);
  const SOLO_MT = !SOLO && (PG === "muatturun" || /(^|[?&])muat-?turun(=|&|$)/.test(location.search));
  if (SOLO) document.documentElement.classList.add("solo-tj");
  if (SOLO_MT) document.documentElement.classList.add("solo-mt");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const has = (v) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && !v.length);
  const TBA = (label) => `<span class="tba" title="Belum diisi: ${esc(label)}">Akan diumumkan</span>`;
  const empty = (msg) => `<div class="placeholder"><span>⏳</span><p>${esc(msg)}</p></div>`;
  const BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmt = (s) => { const d = parseDate(s); return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };

  /* ---------- Semakan medan kosong (?semak=1) ---------- */
  const missing = [];
  const need = (label, v) => { if (!has(v)) missing.push(label); return has(v); };

  /* ---------- Medan ringkas ---------- */
  const tarikh = () => {
    if (!has(D.tarikhMula)) return null;
    if (!has(D.tarikhTamat) || D.tarikhTamat === D.tarikhMula) return fmt(D.tarikhMula);
    const a = parseDate(D.tarikhMula), b = parseDate(D.tarikhTamat);
    return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
      ? `${a.getDate()}–${b.getDate()} ${BULAN[b.getMonth()]} ${b.getFullYear()}`
      : `${fmt(D.tarikhMula)} – ${fmt(D.tarikhTamat)}`;
  };
  const fields = {
    pegawaiPerhubungan: D.pegawaiPerhubungan,
    singkatan: D.singkatan,
    namaPenuh: D.namaPenuh,
    edisi: D.edisi,
    tema: D.tema,
    penganjur: D.penganjur,
    tarikh: tarikh(),
    lokasi: D.lokasi,
    negeri: D.negeri,
    sasaranPeserta: has(D.sasaranPeserta) ? `${D.sasaranPeserta} orang` : null,
    tarikhTutupDaftar: has(D.tarikhTutupDaftar) ? fmt(D.tarikhTutupDaftar) : null,
    emel: has(D.emel) ? `<a href="mailto:${esc(D.emel)}">${esc(D.emel)}</a>` : null,
  };
  const rawHTML = new Set(["emel"]);
  const labels = { tarikh: "Tarikh program", lokasi: "Lokasi", penganjur: "Penganjur", edisi: "Edisi", tema: "Tema", negeri: "Negeri", sasaranPeserta: "Sasaran peserta", tarikhTutupDaftar: "Tarikh tutup pendaftaran", emel: "E-mel rasmi", pegawaiPerhubungan: "Pegawai perhubungan" };
  Object.entries(labels).forEach(([k, l]) => need(l, fields[k]));
  need("Logo rasmi", D.logo);

  $$("[data-f]").forEach((el) => {
    const k = el.dataset.f;
    if (k === "logo") { if (has(D.logo)) el.innerHTML = `<img src="${esc(D.logo)}" alt="" />`; return; }
    if (k === "emel-top") { if (has(D.emel)) el.innerHTML = `<a href="mailto:${esc(D.emel)}">${esc(D.emel)}</a>`; return; }
    const v = fields[k];
    el.innerHTML = has(v) ? (rawHTML.has(k) ? v : esc(v)) : TBA(labels[k] || k);
  });

  /* ---------- Pautan borang ---------- */
  const linkLabels = { daftarMinat: "Borang daftar minat", pendaftaranKontinjen: "Borang rekod kontinjen", pendaftaranPeserta: "Borang pendaftaran peserta", sukarelawan: "Borang sukarelawan", semakStatus: "Pautan semak status", kitInformasi: "Kit informasi (PDF)" };
  Object.entries(linkLabels).forEach(([k, l]) => need(l, D.pautan[k]));
  $$("[data-link]").forEach((el) => {
    const url = D.pautan[el.dataset.link];
    if (el.dataset.link === "daftarMinat" && has(url) && D.tinjauan) {
      el.outerHTML = `<a class="btn btn--navy" href="#tinjauan" data-tinjauan>${esc(el.dataset.label)}</a>`;
      return;
    }
    const cls = el.hasAttribute("data-dark") ? "btn btn--gold" : "btn btn--navy";
    el.outerHTML = has(url)
      ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(el.dataset.label)} ↗</a>`
      : `<span class="btn btn--off" aria-disabled="true" title="Pautan belum tersedia">${esc(el.dataset.label)} · belum dibuka</span>`;
  });

  /* ---------- Tab utama ---------- */
  const tabs = $$('[role="tab"][data-tab]');
  const ids = tabs.map((t) => t.dataset.tab);
  const ink = $(".tabs__ink");
  const moveInk = (b) => { if (ink && b) { ink.style.width = b.offsetWidth + "px"; ink.style.transform = `translateX(${b.offsetLeft}px)`; } };

  /* Pautan terus #tinjauan: buka tab Pendaftaran dan tatal ke borang tinjauan */
  function bukaTinjauan() {
    show("pendaftaran", { scroll: false });
    const s = $("#tinjauan");
    if (!s.hidden) requestAnimationFrame(() => s.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  window.bukaTinjauan = bukaTinjauan;
  function show(id, { scroll = true } = {}) {
    if (id === "tinjauan") return bukaTinjauan();
    if (!ids.includes(id)) id = "utama";
    tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) { moveInk(t); t.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
    });
    $$(".panel").forEach((p) => {
      const on = p.id === id;
      p.hidden = !on;
      if (on) p.classList.remove("in"), void p.offsetWidth, p.classList.add("in");
    });
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = `${SOLO ? "Tinjauan" : SOLO_MT ? "Muat Turun" : tabs.find((t) => t.dataset.tab === id).textContent.trim()} · HINEX CAMP 2027`;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { if (location.hash !== "#" + t.dataset.tab) history.pushState(null, "", "#" + t.dataset.tab); show(t.dataset.tab); });
    t.addEventListener("keydown", (e) => {
      const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); tabs[n].click(); tabs[n].focus(); }
    });
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-tinjauan]")) { e.preventDefault(); history.pushState(null, "", "#tinjauan"); bukaTinjauan(); return; }
    const a = e.target.closest("[data-tab-link]");
    if (!a) return;
    e.preventDefault();
    history.pushState(null, "", "#" + a.dataset.tabLink);
    show(a.dataset.tabLink);
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1), { scroll: false }));
  window.addEventListener("resize", () => moveInk($('[role="tab"][aria-selected="true"]')));
  window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 10), { passive: true });

  /* ---------- Sub-tab ---------- */
  $$(".subtabs").forEach((group) => {
    const btns = $$(".subtab", group);
    const scope = group.parentElement;
    btns.forEach((b, i) => {
      b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
      b.addEventListener("click", () => {
        btns.forEach((x) => { x.setAttribute("aria-selected", x === b); x.tabIndex = x === b ? 0 : -1; });
        $$(":scope > .subpanel", scope).forEach((p) => {
          p.hidden = p.dataset.subpanel !== b.dataset.sub;
          if (!p.hidden) p.classList.remove("in"), void p.offsetWidth, p.classList.add("in");
        });
      });
      b.addEventListener("keydown", (e) => {
        const n = e.key === "ArrowRight" ? (i + 1) % btns.length : e.key === "ArrowLeft" ? (i - 1 + btns.length) % btns.length : null;
        if (n !== null) { e.preventDefault(); btns[n].click(); btns[n].focus(); }
      });
    });
  });

  /* ---------- Kiraan detik ---------- */
  const cdNote = $("#cdNote");
  if (has(D.tarikhMula)) {
    const target = parseDate(D.tarikhMula).getTime();
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      Object.entries(v).forEach(([k, n]) => ($(`[data-cd="${k}"]`).textContent = String(n).padStart(2, "0")));
      cdNote.textContent = s ? `Menjelang ${fields.tarikh}` : "HINEX CAMP 2027 sedang / telah berlangsung.";
    };
    tick(); setInterval(tick, 1000);
  } else {
    $("#countdown").classList.add("countdown--off");
    cdNote.textContent = "Kiraan detik bermula sebaik sahaja tarikh rasmi diumumkan.";
  }

  /* ---------- Status pendaftaran ---------- */
  const reg = $("#regStatus");
  const open = has(D.pautan.pendaftaranPeserta) || has(D.pautan.pendaftaranKontinjen);
  const closed = has(D.tarikhTutupDaftar) && Date.now() > parseDate(D.tarikhTutupDaftar).getTime() + 864e5;
  reg.innerHTML = closed ? '<span class="dot dot--red"></span>Ditutup' : open ? '<span class="dot dot--green"></span>Dibuka' : '<span class="dot"></span>Belum dibuka';

  /* Salin pautan ke papan keratan, dengan cara lama sebagai sandaran */
  function salin(teks, mesej) {
    const ok = () => toast(mesej);
    const lama = () => {
      const t = document.createElement("textarea"); t.value = teks; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      let jaya = false; try { jaya = document.execCommand("copy"); } catch (e) { /* tiada */ }
      t.remove(); jaya ? ok() : toast(teks);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(ok, lama); else lama();
  }

  /* ---------- Tinjauan jangkaan penyertaan (Google Form) ---------- */
  const T = D.tinjauan;
  if (T && has(D.pautan.daftarMinat)) {
    const daerah = $("#tjDaerah"), pemimpin = $("#tjPemimpin"), ahli = $("#tjAhli");
    const buka = $("#tjBuka"), sini = $("#tjSini"), benam = $("#tjBenam"), load = $("#tjLoad");
    let bingkai = null;
    daerah.insertAdjacentHTML("beforeend", [...T.daerah].sort((a, b) => a.localeCompare(b, "ms", { sensitivity: "base" })).map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join(""));
    const em = $("#tjEmel"); em.href = "mailto:" + D.emel; em.textContent = D.emel;
    /* Bilangan sah (0 hingga 999) atau teks kosong */
    const bil = (el) => (el.value === "" || !Number.isFinite(+el.value) ? "" : Math.min(999, Math.max(0, Math.floor(+el.value))));
    const url = (dibenam) => {
      const q = new URLSearchParams({ usp: "pp_url" });
      if (dibenam) q.set("embedded", "true");
      if (daerah.value) q.set(T.medan.daerah, daerah.value);
      if (bil(pemimpin) !== "") q.set(T.medan.pemimpin, bil(pemimpin));
      if (bil(ahli) !== "") q.set(T.medan.ahli, bil(ahli));
      return `${T.borang}?${q}`;
    };
    const kemas = () => {
      $("#tjJumlah").textContent = (bil(pemimpin) || 0) + (bil(ahli) || 0);
      buka.href = url(false);
    };
    [daerah, pemimpin, ahli].forEach((el) => el.addEventListener("input", kemas));
    [pemimpin, ahli].forEach((el) => el.addEventListener("change", () => { el.value = bil(el); kemas(); }));
    $$("[data-tj-step]").forEach((b) => b.addEventListener("click", () => {
      const el = $("#" + b.dataset.for);
      el.value = Math.min(999, Math.max(0, (bil(el) || 0) + Number(b.dataset.tjStep)));
      kemas();
    }));
    sini.addEventListener("click", () => {
      const papar = benam.hidden;
      benam.hidden = !papar;
      sini.setAttribute("aria-expanded", papar);
      sini.textContent = papar ? "Tutup borang" : "Isi di halaman ini";
      if (!papar) return;
      /* Muat semula hanya jika pilihan berubah, supaya jawapan yang sedang ditaip tidak hilang */
      const u = url(true);
      if (!bingkai || bingkai.dataset.u !== u) {
        if (bingkai) bingkai.remove();
        load.hidden = false;
        bingkai = document.createElement("iframe");
        bingkai.title = "Borang Tinjauan Jangkaan Penyertaan";
        bingkai.dataset.u = u;
        bingkai.addEventListener("load", () => { load.hidden = true; });
        bingkai.src = u;
        load.after(bingkai);
      }
      benam.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    kemas();
    $("#tinjauan").hidden = false;
    /* Banner pengumuman: butang isi, dan pautan halaman tinjauan untuk dikongsi */
    if (!SOLO) {
      const kongsi = T.pautanKongsi || D.pautan.daftarMinat;
      const pa = $("#tjPautan"); pa.href = kongsi; pa.textContent = kongsi.replace(/^https?:\/\//, "");
      $("#tjSalin").addEventListener("click", () => salin(kongsi, "Pautan tinjauan disalin"));
      if (!SOLO_MT) $("#tjAnnc").hidden = false;
    }
  }

  /* ---------- Pengumuman ---------- */
  need("Pengumuman / siaran rasmi", D.pengumuman);
  $("#pengumuman").innerHTML = has(D.pengumuman)
    ? [...D.pengumuman].sort((a, b) => (b.tarikh || "").localeCompare(a.tarikh || "")).map((n) => `
      <article class="card news__item">
        <span class="badge badge--muted">${n.tarikh ? esc(fmt(n.tarikh)) : "—"}</span>
        <h3>${esc(n.tajuk)}</h3><p>${esc(n.ringkasan || "")}</p>
        ${n.pautan ? `<a class="card__more" href="${esc(n.pautan)}" target="_blank" rel="noopener">Baca siaran →</a>` : ""}
      </article>`).join("")
    : empty("Tiada siaran rasmi setakat ini. Surat edaran dan pengumuman akan dipaparkan di sini.");

  /* ---------- Jawatankuasa ---------- */
  need("Jawatankuasa penganjur", D.jawatankuasa);
  const initials = (n) => n.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w) && !/^(bin|binti|bt|b|a\/l|a\/p)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  $("#jawatankuasa").innerHTML = has(D.jawatankuasa)
    ? D.jawatankuasa.map((p, i) => `
      <div class="person"><span class="avatar">${esc(initials(p.nama) || "•")}</span>
        <div><p class="person__role">${esc(p.jawatan)}</p><h3>${esc(p.nama)}</h3>${p.pengakap ? `<p class="muted">${esc(p.pengakap)}</p>` : ""}</div></div>`).join("")
    : empty("Senarai jawatankuasa penganjur akan diumumkan.");
  if (has(D.jkKecil)) $("#jawatankuasa").insertAdjacentHTML("afterend", `
    <div class="jktable card"><h3>Jawatankuasa Kecil</h3>
      <div class="jktable__wrap"><table>
        <thead><tr><th>Bil.</th><th>Jawatankuasa</th><th>Pengerusi</th><th>Timbalan Pengerusi</th></tr></thead>
        <tbody>${D.jkKecil.map((r, i) => `<tr><td>${i + 9}</td><td><b>${esc(r[0])}</b></td><td><span class="jk__lbl">Pengerusi</span>${esc(r[1])}</td><td><span class="jk__lbl">Timbalan Pengerusi</span>${esc(r[2])}</td></tr>`).join("")}</tbody>
      </table></div>
      ${D.jkAhli ? `<p class="muted">Ahli setiap jawatankuasa kecil: <span>${esc(D.jkAhli)}</span>.</p>` : ""}
    </div>`);

  /* ---------- Muat turun dokumen ---------- */
  const MT = D.muatTurun || {};
  $("#dokumenList").innerHTML = has(MT.dokumen)
    ? MT.dokumen.map((d) => `
      <article class="card doc">
        <span class="doc__ico" aria-hidden="true">📄</span>
        <div class="doc__txt"><h3>${esc(d.nama)}</h3><p class="muted">${esc(d.ket || "")}${d.jenis ? ` · ${esc(d.jenis)}` : ""}</p></div>
        <div class="doc__btn">
          ${d.lihat ? `<a class="btn btn--line" href="${esc(d.lihat)}" target="_blank" rel="noopener">Lihat</a>` : ""}
          ${d.muatTurun ? `<a class="btn btn--navy" href="${esc(d.muatTurun)}" target="_blank" rel="noopener" download>Muat Turun</a>` : ""}
        </div>
      </article>`).join("")
    : empty("Dokumen akan dimuat naik.");
  if (MT.pautanKongsi) {
    const pa = $("#mtPautan"); pa.href = MT.pautanKongsi; pa.textContent = MT.pautanKongsi.replace(/^https?:\/\//, "");
    $("#mtSalin").addEventListener("click", () => salin(MT.pautanKongsi, "Pautan muat turun disalin"));
    $("#mtKongsi").hidden = false;
  }

  /* ---------- Logo ---------- */
  $("#logoSlot").innerHTML = has(D.logo) ? `<img src="${esc(D.logo)}" alt="Logo rasmi HINEX CAMP 2027" />` : `<div class="logo-pending">Logo rasmi belum dimuat naik</div>`;

  /* ---------- Jadual ---------- */
  need("Jadual / tentatif harian", D.jadual);
  const jd = $("#jadual");
  if (has(D.jadual)) {
    jd.innerHTML = `<div class="daybar" role="tablist">${D.jadual.map((h, i) => `<button class="day" role="tab" aria-selected="${!i}" data-day="${i}"><b>${esc(h.hari)}</b>${h.tarikh ? `<small>${esc(fmt(h.tarikh))}</small>` : ""}</button>`).join("")}</div><ol class="slots" id="slots"></ol>`;
    const draw = (i) => {
      $$(".day", jd).forEach((b) => b.setAttribute("aria-selected", b.dataset.day == i));
      $("#slots").innerHTML = D.jadual[i].slot.map((s) => `<li><time>${esc(s.masa)}</time><span>${esc(s.acara)}</span></li>`).join("");
    };
    jd.addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) draw(+b.dataset.day); });
    draw(0);
  } else jd.innerHTML = empty("Tentatif harian akan dimuat naik selepas dimuktamadkan.");

  /* ---------- Modul ---------- */
  $("#modul").innerHTML = D.modul.map((m, i) => `
    <li><div class="act" style="--d:${i * 40}ms"><span class="act__ico">${m.ico}</span><span class="act__name">${esc(m.nama)}${(m.ket || []).length ? `<small class="act__ket">${m.ket.map(esc).join("<br>")}</small>` : ""}</span>
    <span class="badge ${m.sah ? "" : "badge--muted"}">${m.sah ? "Disahkan" : "Cadangan"}</span></div></li>`).join("");
  if (!D.modul.some((m) => m.sah)) missing.push("Pengesahan modul aktiviti");

  /* ---------- Peta ---------- */
  $("#peta").innerHTML = has(D.petaEmbed)
    ? `<iframe title="Peta lokasi HINEX CAMP 2027" src="${esc(D.petaEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
    : empty("Peta lokasi akan dipaparkan selepas tapak disahkan.");

  /* ---------- Senarai semak persediaan ---------- */
  const PACK = {
    "Dokumen": ["Kad pengenalan / kad pelajar", "Surat kebenaran institusi", "Salinan bukti pendaftaran"],
    "Pakaian": ["Pakaian seragam (jika ditetapkan)", "Pakaian aktiviti lasak", "Baju hujan / ponco", "Kasut sesuai untuk mendaki", "Stoking ganti"],
    "Peralatan khemah": ["Beg tidur / alas tidur", "Lampu suluh / lampu kepala", "Botol air", "Peralatan makan peribadi"],
    "Kesihatan": ["Ubat-ubatan peribadi", "Penghalau serangga", "Pelindung matahari", "Kit kebersihan diri"],
  };
  const PK = "hinex2027.persediaan";
  let stored = [];
  try { stored = JSON.parse(localStorage.getItem(PK) || "[]"); } catch (_) {}
  const saved = new Set(stored);
  const allItems = Object.values(PACK).flat();
  $("#packs").innerHTML = Object.entries(PACK).map(([g, items]) => `
    <fieldset class="pack card"><legend>${esc(g)}</legend>
    ${items.map((it) => `<label class="chk"><input type="checkbox" value="${esc(it)}" ${saved.has(it) ? "checked" : ""}/><span>${esc(it)}</span></label>`).join("")}
    </fieldset>`).join("");
  const updatePack = () => {
    const pct = Math.round((saved.size / allItems.length) * 100);
    $("#packPct").textContent = pct + "%";
    $("#packBar").style.width = pct + "%";
    try { localStorage.setItem(PK, JSON.stringify([...saved])); } catch (_) {}
  };
  $("#packs").addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    e.target.checked ? saved.add(e.target.value) : saved.delete(e.target.value);
    updatePack();
    if (saved.size === allItems.length) toast("Hebat! Semua item telah ditanda ✔");
  });
  $("#packReset").addEventListener("click", () => { saved.clear(); $$("#packs input").forEach((c) => (c.checked = false)); updatePack(); });
  updatePack();

  /* ---------- Kelayakan & yuran ---------- */
  need("Syarat kelayakan", D.kelayakan);
  need("Yuran penyertaan", D.yuran);
  $("#kelayakan").innerHTML = has(D.kelayakan) ? D.kelayakan.map((k) => `<li>${esc(k)}</li>`).join("") : `<li class="muted">Syarat kelayakan akan diumumkan.</li>`;
  $("#yuran").innerHTML = has(D.yuran)
    ? `<table class="fee"><tbody>${D.yuran.map((y) => `<tr><th>${esc(y.kategori)}</th><td>${esc(y.amaun)}${y.nota ? `<small>${esc(y.nota)}</small>` : ""}</td></tr>`).join("")}</tbody></table>`
    : `<p class="muted">Kadar yuran ${TBA("Yuran")}</p>`;

  /* ---------- Media ---------- */
  need("Buletin", D.buletin); need("Video", D.video); need("Galeri foto", D.galeri);
  $("#buletin").innerHTML = has(D.buletin)
    ? D.buletin.map((b) => `<a class="card card--link" href="${esc(b.pautan)}" target="_blank" rel="noopener"><span class="card__ico">📰</span><h3>Buletin Bil. ${esc(b.bil)}</h3><p>${esc(b.tajuk || "")}</p><span class="card__more">${b.tarikh ? esc(fmt(b.tarikh)) : "Baca"} →</span></a>`).join("")
    : empty("Buletin pertama akan diterbitkan menjelang program.");
  $("#video").innerHTML = has(D.video)
    ? D.video.map((v) => `<div class="video card"><iframe title="${esc(v.tajuk)}" src="https://www.youtube-nocookie.com/embed/${esc(v.youtubeId)}" loading="lazy" allowfullscreen></iframe><h3>${esc(v.tajuk)}</h3></div>`).join("")
    : empty("Video rasmi dan lagu tema akan dikongsi di sini.");
  $("#galeri").innerHTML = has(D.galeri)
    ? D.galeri.map((g) => `<figure><img loading="lazy" src="${esc(g.src)}" alt="${esc(g.alt || "Galeri HINEX CAMP 2027")}" /></figure>`).join("")
    : empty("Galeri foto akan dikemas kini semasa dan selepas program.");
  if (!has(D.galeri)) $("#galeri").classList.remove("gallery");

  /* ---------- Penaja ---------- */
  need("Senarai penaja", D.penaja);
  /* Medal peringkat tajaan berasaskan logo HINEX: Platinum, Emas, Perak, Gangsa, Rakan */
  const tiers = ["Platinum", "Emas", "Perak", "Gangsa", "Rakan"];
  const LOGO = "../assets/img/logo-hinex-camp-xv-2027.jpg";
  const medal = (t, sm) => `<span class="medal medal--${t.toLowerCase()}${sm ? " medal--sm" : ""}" aria-hidden="true">
      <span class="medal__ribbon"></span><span class="medal__disc"><span class="medal__ring"></span><img src="${LOGO}" alt="" loading="lazy" /><span class="medal__shine"></span></span>
    </span>`;
  $("#penajaList").innerHTML = `<div class="medals" role="list" aria-label="Peringkat tajaan">${tiers.map((t) => `<div class="medals__item" role="listitem">${medal(t)}<b>${t}</b></div>`).join("")}</div>` + (has(D.penaja)
    ? tiers.filter((t) => D.penaja.some((p) => p.peringkat === t)).map((t) => `
      <h3 class="tier tier--${t.toLowerCase()}">${medal(t, true)}<span>${t}</span></h3><div class="sponsors sponsors--${t.toLowerCase()}">
      ${D.penaja.filter((p) => p.peringkat === t).map((p) => `<a class="sponsor sponsor--${t.toLowerCase()} card" ${p.url ? `href="${esc(p.url)}" target="_blank" rel="noopener"` : ""}>${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.nama)}" />` : `<b>${esc(p.nama)}</b>`}</a>`).join("")}</div>`).join("")
    : `<div class="sponsors">${tiers.map((t) => `<div class="sponsor sponsor--empty sponsor--${t.toLowerCase()} card">${medal(t, true)}<small>${t}</small><span>Slot penaja</span></div>`).join("")}</div>`);

  /* ---------- FAQ ---------- */
  const faqList = $("#faqList");
  faqList.innerHTML = D.faq.map((f, i) => `
    <details class="qa" data-q="${esc(norm(f.s + " " + (f.j || "")))}">
      <summary>${esc(f.s)}</summary>
      <div class="qa__a">${f.j ? esc(f.j) : '<span class="muted">Jawapan akan dikemas kini oleh urus setia.</span>'}</div>
    </details>`).join("");
  if (D.faq.some((f) => !f.j)) missing.push(`Jawapan soalan lazim (${D.faq.filter((f) => !f.j).length})`);
  $("#cariFaq").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    let n = 0;
    $$(".qa", faqList).forEach((d) => { const on = !q || d.dataset.q.includes(q); d.hidden = !on; n += on; if (q && on) d.open = true; });
    $("#faqEmpty").hidden = n > 0;
  });

  /* ---------- Hubungi ---------- */
  need("Nombor telefon urus setia", D.telefon); need("Media sosial", D.mediaSosial);
  $("#telefon").innerHTML = has(D.telefon)
    ? D.telefon.map((t) => `<li><a href="tel:${esc(t.no.replace(/[^\d+]/g, "").replace(/^60/, "+60"))}"><b>${esc(t.nama)}</b><span>${esc(t.no)}</span></a></li>`).join("")
    : `<li class="muted">Nombor perhubungan urus setia ${TBA("Telefon")}</li>`;
  $("#sosial").innerHTML = has(D.mediaSosial)
    ? D.mediaSosial.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><b>${esc(s.nama)}</b><span>${esc(s.url.replace(/^https?:[/][/]/, ""))}</span></a></li>`).join("")
    : `<li><div class="placeholder placeholder--sm"><p>Akaun media sosial rasmi akan diumumkan.</p></div></li>`;

  /* ---------- Alamat, WhatsApp & borang aduan / maklum balas ---------- */
  need("Alamat perhubungan", D.alamat);
  $("#alamat").innerHTML = has(D.alamat) ? D.alamat.map(esc).join("<br>") : TBA("Alamat");
  const waUrl = (teks) => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(teks)}`;
  if (has(D.whatsapp)) { const w = $("#waBtn"); w.href = waUrl(D.whatsappTeks || ""); w.hidden = false; } else $("#fbWa").hidden = true;

  const fb = $("#fbForm"), fbStatus = $("#fbStatus");
  const status = (msg, jenis) => { fbStatus.innerHTML = msg; fbStatus.className = "fb__status" + (jenis ? " fb__status--" + jenis : ""); };
  const nilai = () => Object.fromEntries(["nama", "emel", "telefon", "jenis", "mesej", "laman"].map((k) => [k, (fb.elements[k].value || "").trim()]));
  const sah = () => {
    for (const k of ["nama", "emel", "mesej"]) {
      const el = fb.elements[k];
      if (!el.value.trim() || !el.checkValidity()) { el.focus(); status(k === "emel" ? "Sila masukkan alamat e-mel yang sah." : "Sila lengkapkan semua ruangan wajib.", "ralat"); return false; }
    }
    return true;
  };
  const teksMesej = (v) => `${v.jenis} HINEX CAMP 2027\nNama: ${v.nama}\nE-mel: ${v.emel}${v.telefon ? "\nTelefon: " + v.telefon : ""}\n\n${v.mesej}`;
  const mailto = (v) => `mailto:${D.emel}?subject=${encodeURIComponent("[HINEX CAMP 2027] " + v.jenis + " – " + v.nama)}&body=${encodeURIComponent(teksMesej(v))}`;

  function hantarServer(req) {
    const gs = window.google && google.script && google.script.run;
    if (gs) return new Promise((ok, gagal) => gs.withSuccessHandler(ok).withFailureHandler(gagal).maklumBalas(req));
    const url = (window.ROVERS_CONFIG && window.ROVERS_CONFIG.APPS_SCRIPT_URL) || D.backend;
    if (!url) return Promise.reject(new Error("Tiada backend"));
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(req) }).then((r) => r.json());
  }

  fb.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!sah()) return;
    const v = nilai(), btn = $("#fbHantar");
    if (v.laman) { fb.reset(); status("Terima kasih. Mesej anda telah dihantar.", "ok"); return; } /* perangkap bot */
    btn.disabled = true; status("Menghantar…");
    hantarServer({ tindakan: "maklum_balas", ...v, halaman: location.href.split("#")[0] })
      .then((r) => {
        if (!r || !r.ok) throw new Error((r && r.ralat) || "Gagal");
        fb.reset(); status("Terima kasih. Mesej anda telah dihantar kepada urus setia.", "ok"); toast("Mesej dihantar");
      })
      .catch(() => {
        status(`Mesej tidak dapat dihantar secara automatik. <a href="${esc(mailto(v))}">Hantar melalui aplikasi e-mel</a> atau gunakan WhatsApp.`, "ralat");
      })
      .finally(() => { btn.disabled = false; });
  });
  $("#fbWa").addEventListener("click", () => {
    const v = nilai();
    const teks = v.mesej ? teksMesej(v) : (D.whatsappTeks || "");
    window.open(waUrl(teks), "_blank", "noopener");
  });

  /* ---------- Toast ---------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ---------- Mod semakan ---------- */
  if (new URLSearchParams(location.search).has("semak")) {
    $("#audit").hidden = false;
    $("#auditCount").textContent = missing.length;
    $("#auditList").innerHTML = missing.map((m) => `<li>${esc(m)}</li>`).join("");
  }
  window.HINEX_MISSING = missing;

  if (SOLO || SOLO_MT) {
    /* Pautan tab lain membuka laman penuh HINEX CAMP 2027 */
    $$("[data-tab-link]").forEach((a) => { a.href = "../hinex2027/#" + a.dataset.tabLink; a.removeAttribute("data-tab-link"); });
    show(SOLO ? "pendaftaran" : "muatturun", { scroll: false });
  } else show(location.hash.slice(1), { scroll: false });
})();
