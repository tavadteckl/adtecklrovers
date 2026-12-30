(() => {
  "use strict";
  const D = window.ROVERS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- Tab utama (hash routing) ---------- */
  const tabs = $$('[role="tab"][data-tab]');
  const ids = tabs.map((t) => t.dataset.tab);
  const ink = $(".tabs__ink");

  function moveInk(btn) {
    if (!ink || !btn) return;
    ink.style.width = btn.offsetWidth + "px";
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  function show(id, { focus = false, scroll = true } = {}) {
    if (!ids.includes(id)) id = "utama";
    tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) {
        moveInk(t);
        t.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        if (focus) t.focus();
      }
    });
    $$(".panel").forEach((p) => {
      const on = p.id === id;
      p.hidden = !on;
      if (on) p.classList.remove("in"), void p.offsetWidth, p.classList.add("in");
    });
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = `${tabs.find((t) => t.dataset.tab === id).textContent.trim()} · ADTEC KL Rovers`;
  }

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      if (location.hash !== "#" + t.dataset.tab) history.pushState(null, "", "#" + t.dataset.tab);
      show(t.dataset.tab);
    });
    t.addEventListener("keydown", (e) => {
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); tabs[n].click(); tabs[n].focus(); }
    });
  });

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-tab-link]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.tabLink;
    history.pushState(null, "", "#" + id);
    show(id);
    if (a.dataset.subLink) {
      const sb = document.querySelector('.subtab[data-sub="' + a.dataset.subLink + '"]');
      if (sb) { sb.click(); setTimeout(() => window.scrollTo({ top: sb.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" }), 60); }
    }
  });

  window.addEventListener("popstate", () => show(location.hash.slice(1), { scroll: false }));
  window.addEventListener("resize", () => moveInk($('[role="tab"][aria-selected="true"]')));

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

  /* ---------- Aktiviti ---------- */
  const KEY = "adtecklrovers.minat";
  /* localStorage boleh disekat (cth. iframe Apps Script dalam Google Sites): jangan biar ralat menghentikan laman */
  const simpan = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } } };
  let minat = new Set();
  try { minat = new Set(JSON.parse(simpan.get(KEY) || "[]")); } catch (e) { /* abaikan */ }
  const ul = $("#senaraiAktiviti");
  const imgOk = (u) => /^(https:\/\/|assets\/)[^'"()\s]+$/.test(u || "");
  ul.innerHTML = D.aktiviti.map((a, i) => `
    <li><button type="button" class="act${imgOk(a.gambar) ? " act--img" : ""}" data-nama="${esc(a.nama)}" aria-pressed="false" style="--d:${i * 30}ms${imgOk(a.gambar) ? `;background-image:url('${esc(a.gambar)}')` : ""}">
      <span class="act__ico" aria-hidden="true">${a.ikon}</span>
      <span class="act__name">${esc(a.nama)}</span>
      <span class="act__tick" aria-hidden="true">✓</span>
    </button></li>`).join("");

  function syncMinat() {
    $$(".act", ul).forEach((b) => b.setAttribute("aria-pressed", minat.has(b.dataset.nama)));
    $("#minatCount").textContent = minat.size;
    $("#minatCta").hidden = minat.size === 0;
    $("#minatList").textContent = [...minat].join(", ");
    simpan.set(KEY, JSON.stringify([...minat]));
  }
  ul.addEventListener("click", (e) => {
    const b = e.target.closest(".act");
    if (!b) return;
    const n = b.dataset.nama;
    minat.has(n) ? minat.delete(n) : minat.add(n);
    syncMinat();
  });
  $("#resetMinat").addEventListener("click", () => { minat.clear(); syncMinat(); });
  $("#cariAktiviti").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    let n = 0;
    $$("li", ul).forEach((li) => {
      const hit = norm(li.textContent).includes(q);
      li.hidden = !hit;
      n += hit;
    });
    $("#tiadaAktiviti").hidden = n > 0;
  });
  syncMinat();

  /* ---------- Organisasi ---------- */
  const initials = (nama) => nama.replace(/^(Ts\.|Dr\.|Hj\.|Encik|Puan|\s)+/g, "").split(/\s+/).filter((w) => !/^(bin|binti|anak|@)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const safeUrl = (u) => (/^(https?:|\/|assets\/|data\/|\.\/)/i.test(u || "") ? u : "");
  const avatar = (p, cls = "avatar") => safeUrl(p.gambar)
    ? `<img class="${cls} avatar--img" src="${esc(safeUrl(p.gambar))}" alt="" loading="lazy" />`
    : `<span class="${cls}" aria-hidden="true">${esc(initials(p.nama))}</span>`;
  window.__rovers = { esc, safeUrl, norm };
  const person = (p) => `
    <article class="person${p.utama ? " person--lead" : ""}">
      ${avatar(p)}
      <div><p class="person__role">${esc(p.jawatan)}</p><h3>${esc(p.nama)}</h3>${p.nota ? `<p class="muted">${esc(p.nota)}</p>` : ""}</div>
    </article>`;
  $("#orgPimpinan").innerHTML = D.pimpinan.map(person).join("");
  $("#orgPpd").innerHTML = D.ppd.map(person).join("");

  const ol = $("#senaraiAhli");
  const asP = (n) => (typeof n === "string" ? { nama: n, jawatan: "" } : n);
  ol.innerHTML = D.ahliMajlis.map(asP).map((n) => `<li>${avatar(n, "avatar avatar--sm")}<span><span class="members__n">${esc(n.nama)}</span>${n.jawatan && n.jawatan !== "Ahli Majlis Pengakap Daerah" ? `<small class="members__j">${esc(n.jawatan)}</small>` : ""}</span></li>`).join("");
  $("#ahliCount").textContent = D.ahliMajlis.length;
  $("#cariAhli").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    $$("li", ol).forEach((li) => (li.hidden = !norm(li.textContent).includes(q)));
  });

  /* ---------- Statistik ---------- */
  $$("[data-years-since]").forEach((el) => {
    const s = new Date(el.dataset.yearsSince), now = new Date();
    let y = now.getFullYear() - s.getFullYear();
    if (now < new Date(now.getFullYear(), s.getMonth(), s.getDate())) y--;
    el.dataset.count = y;
  });
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, start = end > 1000 ? end - 40 : 0, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1100), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3)));
      el.textContent = v;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    io.unobserve(el);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => io.observe(el));

  /* ---------- Galeri lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("img", lb);
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".gallery img, .org-photos img");
    if (!img) return;
    lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; $(".lightbox__close", lb).focus();
  });
  const closeLb = () => (lb.hidden = true);
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) closeLb(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

  /* ---------- Gambar gagal dimuat ---------- */
  const onBroken = (img) => {
    const fig = img.closest("figure");
    if (img.dataset.pending) {
      img.replaceWith(Object.assign(document.createElement("span"), { className: "logo-pending", textContent: img.dataset.pending + " akan dimuat naik" }));
    } else if (fig) fig.classList.add("is-broken");
  };
  $$("img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) onBroken(img);
    else img.addEventListener("error", () => onBroken(img), { once: true });
  });

  /* ---------- Salin emel ---------- */
  const toast = $("#toast");
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast.textContent = "Emel disalin"; }
    catch { toast.textContent = b.dataset.copy; }
    toast.classList.add("on"); setTimeout(() => toast.classList.remove("on"), 1800);
  }));

  /* ---------- Header bayang ---------- */
  const hdr = $("#header");
  addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 10), { passive: true });

  $("#tahun").textContent = new Date().getFullYear();
  show(location.hash.slice(1), { scroll: false });
  requestAnimationFrame(() => moveInk($('[role="tab"][aria-selected="true"]')));
  /* Footer: tutup akordion pada telefon */
  if (matchMedia("(max-width: 860px)").matches) document.querySelectorAll(".fcol").forEach((d) => d.removeAttribute("open"));
  document.querySelectorAll(".fcol summary").forEach((sm) => sm.addEventListener("click", (e) => { if (!matchMedia("(max-width: 860px)").matches) e.preventDefault(); }));
})();

/* ===== Naik taraf v2: interaksi premium ===== */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.ROVERS;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* Jumlah barisan Majlis (dikira daripada data) */
  const tot = $("[data-count-total]");
  if (tot) tot.dataset.count = D.pimpinan.length + D.ppd.length + D.ahliMajlis.length, tot.textContent = tot.dataset.count;

  /* Pendedahan semasa skrol */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const p = el.parentElement, i = groups.get(p) || 0;
    el.style.setProperty("--rd", Math.min(i, 6) * 80 + "ms");
    groups.set(p, i + 1);
  });
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); ro.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px" });
  const watch = () => $$(".panel:not([hidden]) .reveal:not(.is-in)").forEach((el) => ro.observe(el));
  watch();
  new MutationObserver(watch).observe($("main"), { attributes: true, subtree: true, attributeFilter: ["hidden"] });

  /* Carousel hero */
  const hero = $("[data-hero]");
  if (hero) {
    const slides = $$(".hero__slide", hero), dots = $$(".hero__dots button", hero);
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-on", k === i));
      dots.forEach((d, k) => d.setAttribute("aria-pressed", k === i));
    };
    const play = () => { if (!reduce) { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); } };
    dots.forEach((d, k) => d.addEventListener("click", () => { go(k); play(); }));
    hero.addEventListener("mouseenter", () => clearInterval(timer));
    hero.addEventListener("mouseleave", play);
    play();
  }

  /* Mega menu */
  const btn = $("#menuBtn"), mega = $("#mega");
  const setMega = (open) => { mega.hidden = !open; btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => setMega(mega.hidden));
  mega.addEventListener("click", (e) => { if (e.target.closest("a")) setMega(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mega.hidden) { setMega(false); btn.focus(); } });
  document.addEventListener("click", (e) => { if (!mega.hidden && !e.target.closest("#mega, #menuBtn")) setMega(false); });

  /* Bar kemajuan skrol + butang ke atas */
  const bar = $("#progress"), top = $("#totop");
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    top.classList.toggle("on", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* Zum gambar kad sorotan */
  const lb = $("#lightbox"), lbImg = $("img", lb);
  $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => {
    const m = (b.style.backgroundImage || b.dataset.bg || "").match(/url\(["']?(.*?)["']?\)/);
    if (!m) return;
    lbImg.src = m[1]; lbImg.alt = b.closest("article").querySelector("h3").textContent; lb.hidden = false;
  }));
  /* Footer: tutup akordion pada telefon */
  if (matchMedia("(max-width: 860px)").matches) document.querySelectorAll(".fcol").forEach((d) => d.removeAttribute("open"));
  document.querySelectorAll(".fcol summary").forEach((sm) => sm.addEventListener("click", (e) => { if (!matchMedia("(max-width: 860px)").matches) e.preventDefault(); }));
})();

/* ===== Hebahan & Galeri (dijana daripada data/site.json) ===== */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.ROVERS, { esc, safeUrl } = window.__rovers;
  const fmt = (d) => { if (!d) return ""; if (/^\d{4}$/.test(d)) return d; const t = new Date(d); return isNaN(t) ? d : t.toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" }); };
  const isExt = (u) => /^https?:/i.test(u);
  const hebahan = (D.hebahan || []).filter((h) => h.papar !== false)
    .sort((a, b) => (b.sematkan === true) - (a.sematkan === true) || String(b.tarikh || "").localeCompare(String(a.tarikh || "")));

  const card = (h) => {
    const url = safeUrl(h.pautan), img = safeUrl(h.gambar);
    const tag = url ? "a" : "article", attrs = url ? ` href="${esc(url)}"${isExt(url) ? ' target="_blank" rel="noopener"' : ""}` : "";
    return `<${tag} class="ncard${h.sematkan ? " ncard--pin" : ""}"${attrs}>
      ${img ? `<span class="ncard__img" style="background-image:url('${esc(img)}')"></span>` : ""}
      <span class="ncard__body">
        <span class="ncard__meta"><span class="badge">${esc(h.kategori || "Hebahan")}</span>${h.sematkan ? '<span class="badge badge--pin">Disematkan</span>' : ""}${h.tarikh ? `<time>${esc(fmt(h.tarikh))}</time>` : ""}<span class="ncard__read">⏱ ${Math.max(1, Math.ceil(String((h.tajuk || "") + " " + (h.ringkasan || "")).split(/\s+/).length / 200))} min baca</span></span>
        <b>${esc(h.tajuk)}</b>
        ${h.ringkasan ? `<span class="ncard__txt">${esc(h.ringkasan)}</span>` : ""}
        ${url ? "<em>Baca lanjut →</em>" : ""}
      </span></${tag}>`;
  };
  const none = '<p class="muted">Tiada hebahan buat masa ini.</p>';
  const home = $("#hebahanUtama"), acara = $("#hebahanAcara");
  if (home) home.innerHTML = hebahan.slice(0, 3).map(card).join("") || none;
  if (acara) acara.innerHTML = hebahan.map(card).join("") || none;

  /* Galeri */
  const albums = (D.galeri || []).filter((a) => (a.gambar || []).length);
  const filt = $("#galeriFilter"), grid = $("#galeriGrid");
  if (!grid) return;
  filt.innerHTML = [`<button type="button" class="chip" aria-pressed="true" data-al="*">Semua <span>${albums.reduce((n, a) => n + a.gambar.length, 0)}</span></button>`]
    .concat(albums.map((a) => `<button type="button" class="chip" aria-pressed="false" data-al="${esc(a.id)}">${esc(a.tajuk)} <span>${a.gambar.length}</span></button>`)).join("");
  const items = albums.flatMap((a) => a.gambar.map((g) => ({ ...g, al: a })));
  let list = items, idx = 0;
  const draw = (id) => {
    list = id === "*" ? items : items.filter((x) => x.al.id === id);
    grid.innerHTML = list.map((g, i) => `<figure class="gitem" style="--d:${(i % 12) * 40}ms">
      <button type="button" data-i="${i}" aria-label="Buka gambar ${i + 1}: ${esc(g.kapsyen || g.al.tajuk)}"><img loading="lazy" src="${esc(safeUrl(g.src))}" alt="${esc(g.kapsyen || g.al.tajuk)}" /></button>
      <figcaption><b>${esc(g.al.tajuk)}</b>${g.kapsyen ? `<span>${esc(g.kapsyen)}</span>` : g.al.tarikh ? `<span>${esc(fmt(g.al.tarikh))}</span>` : ""}</figcaption></figure>`).join("");
    const al = albums.find((a) => a.id === id);
    $("#galeriInfo").textContent = al ? al.keterangan || "" : "Semua gambar aktiviti lepas unit.";
  };
  filt.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", filt).forEach((c) => c.setAttribute("aria-pressed", c === b));
    draw(b.dataset.al);
  });
  draw("*");

  /* Lightbox galeri dengan navigasi */
  const lb = $("#gbox"), im = $("img", lb), cap = $(".gbox__cap", lb);
  const open = (i) => { idx = (i + list.length) % list.length; const g = list[idx]; im.src = safeUrl(g.src); im.alt = g.kapsyen || g.al.tajuk; cap.textContent = `${g.al.tajuk}${g.kapsyen ? " · " + g.kapsyen : ""} (${idx + 1}/${list.length})`; lb.hidden = false; };
  grid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { open(+b.dataset.i); $(".gbox__x", lb).focus(); } });
  lb.addEventListener("click", (e) => {
    if (e.target.closest(".gbox__prev")) open(idx - 1);
    else if (e.target.closest(".gbox__next")) open(idx + 1);
    else if (e.target === lb || e.target.closest(".gbox__x")) lb.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lb.hidden = true;
    if (e.key === "ArrowRight") open(idx + 1);
    if (e.key === "ArrowLeft") open(idx - 1);
  });
  let sx = 0;
  lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) open(idx + (dx < 0 ? 1 : -1)); });
  /* Footer: tutup akordion pada telefon */
  if (matchMedia("(max-width: 860px)").matches) document.querySelectorAll(".fcol").forEach((d) => d.removeAttribute("open"));
  document.querySelectorAll(".fcol summary").forEach((sm) => sm.addEventListener("click", (e) => { if (!matchMedia("(max-width: 860px)").matches) e.preventDefault(); }));
})();

/* Kesan tilt interaktif kotak lambang (tetikus & sentuhan) */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-tilt]").forEach(function (el) {
    function gerak(x, y) {
      var r = el.getBoundingClientRect();
      var px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      el.style.setProperty("--ry", ((px - 0.5) * 16).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * 16).toFixed(2) + "deg");
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    }
    function reset() {
      el.classList.remove("is-active");
      el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--mx", "50%"); el.style.setProperty("--my", "50%");
    }
    el.addEventListener("pointermove", function (e) { el.classList.add("is-active"); gerak(e.clientX, e.clientY); });
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointerdown", function (e) { el.classList.add("is-active"); gerak(e.clientX, e.clientY); });
    el.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") setTimeout(reset, 900); });
    el.addEventListener("pointercancel", reset);
  });
})();

/* ---------- Takwim KSM ADTEC KL (daripada Google Slides "Takwim KSM ADTEC KL") ---------- */
(function () {
  var box = document.getElementById("takwimKad");
  if (!box) return;
  /* s: 1 = ditanda √ dalam slaid, 0 = ditanda ? dalam slaid, tiada = belum bertanda */
  var T = {
    2026: [
      [[["Promosi & Pendaftaran 2.0", 1], ["Bengkel Pengurusan Acara & ARPRM 2.0", 1]], ["Promosi & Pendaftaran Keahlian Pelajar Sem 1", "Bengkel untuk Kelana K01 & K02"]],
      [[["PERKASA 1.0", 1, "Uu Yam, Sg Tua"], ["White Water Rafting 1.0", 1, "Gopeng"]], ["Perkhemahan untuk Kelana & Pemimpin", "Penjelajahan Lasak ARPRM Gangsa", "Rafting @Perak"]],
      [[["Mesy Agung Majlis Pengakap Daerah 1.0", 1], ["CSR: Prihatin 1.0", 1], ["Program Bubur Lambuk", 1]], ["Mesyuarat Agung Pemimpin", "Berbuka puasa bersama anak-anak yatim/asnaf", "Edaran bubur lambuk"]],
      [[["CSR: Kempen Alam Sekitar 1.0", 1, "PRIMA"]], ["Kem Rakan Muda Prihatin & Rakan Mahir"]],
      [[["Hiking 2.0", 1, "Kota Damansara"], ["Hiking 3.0", 1, "Sg. Pisang"]], ["Flora/Fauna"]],
      [[["Mesy EXCO Majlis Pengakap Daerah 1.0", 1], ["Majlis Makan Malam Amal Negeri KSM", 0]], ["Mesyuarat Pemimpin", "Untuk dana HINEX CAMP PPM Negeri KSM Ke-XV 2027"]],
      [[["Promosi & Pendaftaran 3.0", 1], ["Mesy EXCO Majlis Pengakap Daerah 2.0", 0], ["Bengkel Pengurusan Acara & ARPRM 3.0", 1]], ["Promosi & Pendaftaran Keahlian Pelajar Sem 1", "Mesyuarat Pemimpin", "Bengkel untuk Kelana K02 & K03"]],
      [[["PERKASA 2.0", 0], ["Retreat 1.0 & Scuba: Open Water Diving", 1, "Tioman"]], ["Perkhemahan untuk Kelana & Pemimpin", "Penjelajahan Lasak ARPRM Gangsa & Perak", "Lesen & Leisure @Pulau Tioman/Pulau Redang"]],
      [[["Jambori Pengakap Malaysia Ke-XV Pulau Pinang"]], ["Petugas", "Penjaja - Lencana Keusahawanan bagi dana HINEX CAMP Ke-XV 2027"]],
      [[["Aeroboree Pertama Malaysia (A1M)"], ["World Jota Joti (WJJ)"]], ["Petugas"]],
      [[["Lawatan Sambil Belajar 2.0"], ["Discovery Scuba Diving 3.0"]], ["Hangar @PGU Subang & TUDM Subang", "Kursus DSD terbuka"]],
      [[["Terengganu International Jamboree (TIJ 100)"]], ["Petugas", "Penjaja - Lencana Keusahawanan bagi dana HINEX CAMP Ke-XV 2027"]]
    ],
    2027: [
      [[["Promosi & Pendaftaran 3.0"], ["Mesyuarat Majlis Pengakap Daerah 3.0"], ["PERKASA 3.0"]], ["Promosi & Pendaftaran Keahlian Pelajar Sem 1", "Mesyuarat Pemimpin", "Perkhemahan untuk Kelana & Pemimpin", "Penjelajahan Lasak ARPRM Gangsa & Perak"]],
      [[["CSR: Prihatin 2.0"]], ["Edaran bubur lambuk", "Berbuka puasa bersama anak-anak yatim/asnaf"]],
      [[["Bengkel Pengurusan Acara & ARPRM 4.0"]], ["Bengkel untuk semua Pemimpin & Kelana K02, K03 & K04", "Simulasi HINEX CAMP"]],
      [[["Higher Institution Expedition Camp (HINEX CAMP) Ke-XV Peringkat PPM Negeri Kelanasiswa Malaysia @ADTEC JTM Kampus Kuala Lumpur"]], ["Perhimpunan Kelanasiswa Peringkat Negeri", "International Youth Forum", "CSR", "Kemahiran Berani Mencuba", "Silang Budaya", "Ekspedisi"], "hinex"],
      [[["TBA"]], ["TBA"]],
      [[["Scuba: Advanced Open Water Diving"]], ["Lesen & Leisure @Pulau Mabul"]],
      [[["Promosi & Pendaftaran 4.0"], ["Mesyuarat Majlis Pengakap Daerah 4.0"], ["Bengkel Pengurusan Acara & ARPRM 5.0"], ["White Water Rafting 2.0"]], ["Promosi & Pendaftaran Keahlian Pelajar Sem 1", "Mesyuarat Pemimpin", "Bengkel untuk Kelana K04 & K05", "Rafting"]],
      [[["PERKASA 4.0"]], ["Perkhemahan untuk Kelana & Pemimpin", "Penjelajahan Lasak ARPRM Gangsa & Perak"]],
      [[["Retreat 2.0"]], ["TBA"]],
      [[["TBA"]], ["TBA"]],
      [[["TBA"]], ["TBA"]],
      [[["TBA"]], ["TBA"]]
    ]
  };
  if (window.__rovers) window.__rovers.takwim = T; /* dibaca oleh rovi.js */
  var BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  var now = new Date(), thisY = now.getFullYear(), thisM = now.getMonth();
  var tahun = T[thisY] ? thisY : 2026, tapis = "";
  var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  box.innerHTML =
    '<div class="tk__bar">' +
    '<div class="tk__years" role="tablist" aria-label="Tahun takwim">' + Object.keys(T).map(function (y) { return '<button type="button" role="tab" class="chip" data-y="' + y + '">' + y + "</button>"; }).join("") + "</div>" +
    '<label class="search search--sm tk__search"><span class="sr">Cari program dalam takwim</span><input type="search" placeholder="Cari program… (cth. PERKASA, Scuba)" autocomplete="off" /></label>' +
    "</div>" +
    '<p class="tk__legend"><span class="tk__st tk__st--ok">✓ Selesai</span><span class="tk__st tk__st--q">? Belum pasti</span><span class="muted">*Tertakluk kepada pindaan dari semasa ke semasa.</span></p>' +
    '<div class="tk__grid"></div>' +
    '<p class="tk__empty muted" hidden>Tiada program sepadan dengan carian.</p>';

  var grid = box.querySelector(".tk__grid"), empty = box.querySelector(".tk__empty");

  function render() {
    box.querySelectorAll("[data-y]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.y === tahun)); b.setAttribute("aria-selected", String(+b.dataset.y === tahun)); });
    var q = tapis.toLowerCase(), shown = 0;
    grid.innerHTML = T[tahun].map(function (m, i) {
      var prog = m[0], ket = m[1], tba = prog.length === 1 && prog[0][0] === "TBA";
      var hay = (prog.map(function (p) { return p.join(" "); }).join(" ") + " " + ket.join(" ")).toLowerCase();
      if (q && hay.indexOf(q) < 0) return "";
      shown++;
      var semasa = tahun === thisY && i === thisM, lepas = tahun < thisY || (tahun === thisY && i < thisM);
      var cls = "tk__card tk__card--q" + Math.floor(i / 4) + (semasa ? " is-now" : "") + (lepas ? " is-past" : "") + (tba ? " is-tba" : "") + (m[2] ? " is-hinex" : "");
      return '<article class="' + cls + '" style="--d:' + i * 40 + 'ms">' +
        '<header class="tk__head"><span class="tk__num">' + String(i + 1).padStart(2, "0") + "</span><span class=\"tk__mon\">" + BULAN[i] + " " + tahun + "</span>" + (semasa ? '<span class="tk__now">Bulan ini</span>' : "") + "</header>" +
        '<ul class="tk__progs">' + prog.map(function (p) {
          var st = p[1] === 1 ? '<span class="tk__st tk__st--ok" title="Selesai">✓</span>' : p[1] === 0 ? '<span class="tk__st tk__st--q" title="Belum pasti">?</span>' : "";
          return "<li><b>" + e(p[0]) + "</b>" + st + (p[2] ? '<span class="tk__loc">📍 ' + e(p[2]) + "</span>" : "") + "</li>";
        }).join("") + "</ul>" +
        (tba ? "" : '<details class="tk__more"' + (semasa || q ? " open" : "") + "><summary>Butiran</summary><ul>" + ket.map(function (k) { return "<li>" + e(k) + "</li>"; }).join("") + "</ul></details>") +
        (m[2] ? '<a class="tk__link" href="hinex2027/">Laman HINEX CAMP 2027 →</a>' : "") +
        "</article>";
    }).join("");
    empty.hidden = shown > 0;
  }
  box.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-y]");
    if (b) { tahun = +b.dataset.y; render(); }
  });
  box.querySelector("input").addEventListener("input", function (ev) { tapis = ev.target.value.trim(); render(); });
  render();
})();

/* ---------- Senarai aktiviti (data/site.json > rekod, daripada Google Sheet unit) ---------- */
(function () {
  var box = document.getElementById("rekodKad");
  if (!box) return;
  var R = ((window.ROVERS || {}).rekod || []).slice().sort(function (a, b) { return b.mula.localeCompare(a.mula) || b.bil - a.bil; });
  if (!R.length) { box.innerHTML = '<p class="empty">Tiada aktiviti untuk dipaparkan.</p>'; return; }
  var BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  var KUMP = ["Kelana", "Pemimpin", "Jurulatih", "Luar", "Tetamu"], SAIZ = 12;
  var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  var d = new Date(), kini = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  var tahun = "", kat = "", q = "", had = SAIZ;

  function tarikh(a, b) {
    var x = a.split("-").map(Number), y = b.split("-").map(Number), bx = BULAN[x[1] - 1], by = BULAN[y[1] - 1];
    if (a === b) return x[2] + " " + bx + " " + x[0];
    if (x[0] === y[0] && x[1] === y[1]) return x[2] + "–" + y[2] + " " + bx + " " + x[0];
    return x[2] + " " + bx + (x[0] === y[0] ? "" : " " + x[0]) + " – " + y[2] + " " + by + " " + y[0];
  }
  R.forEach(function (r) { r.teks = tarikh(r.mula, r.tamat); r.cari = norm([r.nama, r.kategori, r.tempat, r.anjuran, r.kerjasama, r.peringkat, r.teks].join(" ")); });

  var kira = function (f) { return R.filter(f).length; };
  var unik = function (f) { return R.map(f).filter(function (v, i, a) { return a.indexOf(v) === i; }); };
  var chip = function (jenis, v, teks, n) { return '<button type="button" class="chip" data-' + jenis + '="' + e(v) + '">' + e(teks) + "<span>" + n + "</span></button>"; };
  box.innerHTML =
    '<div class="tk__bar"><div class="chips rk__chips" role="group" aria-label="Tahun aktiviti">' + chip("rth", "", "Semua", R.length) +
    unik(function (r) { return r.mula.slice(0, 4); }).map(function (y) { return chip("rth", y, y, kira(function (r) { return r.mula.slice(0, 4) === y; })); }).join("") + "</div>" +
    '<label class="search search--sm tk__search"><span class="sr">Cari dalam senarai aktiviti</span><input id="cariRekod" type="search" placeholder="Cari nama, tempat, penganjur…" autocomplete="off" /></label></div>' +
    '<div class="chips rk__chips" role="group" aria-label="Kategori aktiviti">' + chip("rkt", "", "Semua kategori", R.length) +
    ["Program", "Latihan", "Mesyuarat"].map(function (k) { return chip("rkt", k, k, kira(function (r) { return r.kategori === k; })); }).join("") + "</div>" +
    '<p class="muted rk__kira" role="status"></p><div class="tk__grid rk__grid"></div>' +
    '<p class="empty" hidden>Tiada aktiviti sepadan dengan carian anda.</p>' +
    '<p class="center"><button type="button" class="btn btn--line rk__lagi">Tunjuk lagi</button></p>';
  var grid = box.querySelector(".rk__grid"), lagi = box.querySelector(".rk__lagi"), input = box.querySelector("input");

  function baris(k, v) { return v ? "<div><dt>" + k + "</dt><dd>" + e(v) + "</dd></div>" : ""; }
  function kad(r) {
    var g = r.penglibatan || [], n = g.reduce(function (a, b) { return a + b; }, 0);
    var status = r.mula > kini ? "Akan datang" : r.tamat >= kini ? "Sedang berlangsung" : "";
    return '<article class="tk__card rk__card rk__card--' + r.kategori.toLowerCase() + '">' +
      '<header class="rk__head"><span class="rk__kat">' + e(r.kategori) + '</span><span class="rk__per">' + e(r.peringkat) + "</span>" + (status ? '<span class="tk__now">' + status + "</span>" : "") + "</header>" +
      '<p class="rk__tar"><time datetime="' + r.mula + '">' + r.teks + "</time></p><h3>" + e(r.nama) + "</h3>" +
      '<p class="rk__loc"><span aria-hidden="true">📍 </span><span>' + e(r.tempat) + "</span></p>" +
      '<details class="tk__more"><summary>Butiran</summary><dl class="rk__dl">' + baris("Anjuran", r.anjuran) + baris("Kerjasama", r.kerjasama) +
      (n ? "<div><dt>Penglibatan</dt><dd>" + n + '</dd></div><div class="rk__pec">' + g.map(function (v, i) { return v ? "<span><span>" + KUMP[i] + "</span> <b>" + v + "</b></span>" : ""; }).join("") + "</div>" : "") + "</dl></details>" +
      (r.pautan ? '<a class="tk__link" href="' + e(r.pautan) + '">Laman HINEX CAMP 2027 →</a>' : "") + "</article>";
  }
  function render() {
    var kata = norm(q).split(/\s+/).filter(Boolean);
    var hit = R.filter(function (r) { return (!tahun || r.mula.slice(0, 4) === tahun) && (!kat || r.kategori === kat) && kata.every(function (w) { return r.cari.indexOf(w) > -1; }); });
    box.querySelectorAll("[data-rth]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.rth === tahun)); });
    box.querySelectorAll("[data-rkt]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.rkt === kat)); });
    grid.innerHTML = hit.slice(0, had).map(kad).join("");
    box.querySelector(".rk__kira").textContent = "Memaparkan " + Math.min(had, hit.length) + " daripada " + hit.length + " aktiviti";
    box.querySelector(".empty").hidden = hit.length > 0;
    lagi.hidden = hit.length <= had;
  }
  box.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-rth],[data-rkt]");
    if (b) { if ("rth" in b.dataset) tahun = b.dataset.rth; else kat = b.dataset.rkt; had = SAIZ; render(); }
    if (ev.target.closest(".rk__lagi")) {
      var dari = had; had += SAIZ; render();
      var s = grid.children[dari] && grid.children[dari].querySelector("summary");
      if (s) s.focus({ preventScroll: true });
    }
  });
  /* Carian laman menghantar "semua" supaya penapis lama tidak menyembunyikan hasil */
  input.addEventListener("input", function (ev) { if (ev.detail === "semua") tahun = kat = ""; q = input.value.trim(); had = SAIZ; render(); });
  render();
})();

/* ---------- PdP KSM: pemapar slaid ---------- */
(function () {
  var v = document.getElementById("pdpViewer");
  if (!v) return;
  var f = document.getElementById("pdpVFrame"), t = document.getElementById("pdpVTitle"), o = document.getElementById("pdpVOpen");
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-slide]");
    if (b) {
      var base = "https://docs.google.com/presentation/d/" + b.dataset.slide;
      f.src = base + "/embed?start=false&loop=false";
      o.href = base + "/present";
      t.textContent = b.dataset.title;
      document.querySelectorAll("[data-slide]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
      v.hidden = false;
      v.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (ev.target.closest("#pdpVClose")) { v.hidden = true; f.src = "about:blank"; document.querySelectorAll("[data-slide]").forEach(function (x) { x.classList.remove("is-on"); }); }
  });
})();

/* =========================================================
   Tema v3: kuiz vibe, misi Lencana Penjelajah, cahaya kursor
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.ROVERS || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAFTAR = "https://bit.ly/ahliADTECKLROVERS";
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } } };
  const goTab = (id, sub) => { const a = document.createElement("a"); a.href = "#" + id; a.dataset.tabLink = id; if (sub) a.dataset.subLink = sub; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); };

  /* ---------- Konfeti ---------- */
  function confetti() {
    if (reduce) return;
    const box = document.createElement("div");
    box.className = "confetti";
    const cols = ["#f2b705", "#ff6b4a", "#2dd4a7", "#3420b8", "#ffd34d", "#4cc9f0"];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900}deg;animation-delay:${Math.random() * .4}s`;
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2600);
  }

  /* ---------- Cahaya ikut kursor pada kad ---------- */
  if (matchMedia("(hover: hover)").matches) {
    const sel = ".qtile, .xcard, .hcard, .card, .ncard, .event, .promo";
    $$(sel).forEach((el) => el.classList.add("spot"));
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(".spot");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  /* ---------- Kuiz vibe Rovers ---------- */
  const stage = $("#vibeStage"), bar = $("#vibeBar");
  if (stage) {
    const Q = [
      { q: "Hujung minggu ideal anda?", o: [["🌄", "Daki bukit, kejar sunrise", "darat"], ["🌊", "Main air & redah jeram", "air"], ["🎮", "Game, gajet & tech", "tech"], ["🤝", "Bantu komuniti", "khidmat"]] },
      { q: "Level adrenalin anda?", o: [["😌", "Chill je", 0], ["😎", "Sederhana, boleh cuba", 1], ["🔥", "MAX! Bagi yang paling mencabar", 2]] },
      { q: "Anda jenis yang mana dalam squad?", o: [["🧭", "Solo explorer", "solo"], ["🫶", "Geng ramai-ramai", "geng"], ["📣", "Ketua yang plan semua", "ketua"]] }
    ];
    const MAP = {
      darat: { p: "Penjelajah Puncak", a: ["Camping", "Hiking", "Wall Climbing"] },
      air: { p: "Hero Jeram", a: ["Recreation", "Open Water Diving", "White Water Rafting"] },
      tech: { p: "Tech Rover", a: ["Jamboree On The Air", "E-Sport", "Drone Piloting"] },
      khidmat: { p: "Wira Komuniti", a: ["Volunteering", "Lawatan Muhibah", "Exploration & Nature"] }
    };
    const BONUS = { solo: "Archery", geng: "Paintball", ketua: "Survival" };
    const acts = D.aktiviti || [];
    const find = (n) => acts.find((a) => a.nama === n) || { nama: n, ikon: "⚜" };
    let ans = [];

    const render = () => {
      const i = ans.length;
      bar.style.width = (i / Q.length) * 100 + "%";
      if (i < Q.length) {
        const q = Q[i];
        stage.innerHTML = `<p class="vibe__step">Soalan ${i + 1} / ${Q.length}</p><h3 class="vibe__q">${q.q}</h3>
          <div class="vibe__opts">${q.o.map((o, k) => `<button type="button" class="vibe__opt" data-k="${k}"><b aria-hidden="true">${o[0]}</b><span>${o[1]}</span></button>`).join("")}</div>`;
        return;
      }
      const m = MAP[ans[0]], main = find(m.a[ans[1]]), bonus = find(BONUS[ans[2]]);
      const img = /^(https:\/\/|assets\/)[^'"()\s]+$/.test(main.gambar || "") ? `style="background-image:url('${esc(main.gambar)}')"` : "";
      stage.innerHTML = `<div class="vibe__res">
          <div class="vibe__img" ${img}></div>
          <div><p class="vibe__step">Vibe anda</p><h3>${main.ikon || ""} ${m.p}</h3>
            <p>Aktiviti paling ngam: <b>${esc(main.nama)}</b>. Cuba juga <b>${esc(bonus.nama)}</b> ${bonus.ikon || ""}</p>
            <div class="vibe__tags">${m.a.map((n) => `<span>${esc(n)}</span>`).join("")}</div></div>
          <div class="vibe__acts">
            <a class="btn btn--gold" href="${DAFTAR}" target="_blank" rel="noopener">Jom Join <span aria-hidden="true">→</span></a>
            <button type="button" class="btn btn--ghost" data-vibe-mark="${esc(main.nama)}|${esc(bonus.nama)}">Tandakan minat ✓</button>
            <button type="button" class="vibe__again">Cuba lagi</button>
          </div></div>`;
      confetti();
    };
    stage.addEventListener("click", (e) => {
      const o = e.target.closest(".vibe__opt");
      if (o) { ans.push(Q[ans.length].o[+o.dataset.k][2]); render(); stage.querySelector("button")?.focus({ preventScroll: true }); return; }
      if (e.target.closest(".vibe__again")) { ans = []; render(); return; }
      const mk = e.target.closest("[data-vibe-mark]");
      if (mk) {
        mk.dataset.vibeMark.split("|").forEach((n) => {
          const b = $$("#senaraiAktiviti .act").find((x) => x.dataset.nama === n);
          if (b && b.getAttribute("aria-pressed") !== "true") b.click();
        });
        goTab("aktiviti");
      }
    });
    render();
  }

  /* ---------- Misi Lencana Penjelajah ---------- */
  const tabs = $$('[role="tab"][data-tab]');
  if (tabs.length) {
    const ICON = { utama: "🏕️", aktiviti: "🧗", organisasi: "🧭", acara: "📅", mengenai: "⚜️", galeri: "📸", pdp: "📚", sertai: "🔥" };
    const KEY = "adtecklrovers.lencana";
    const got = new Set(store.get(KEY, []));
    const total = tabs.length;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "quest";
    chip.setAttribute("aria-expanded", "false");
    chip.setAttribute("aria-controls", "questPanel");
    chip.innerHTML = `<span class="quest__ring" aria-hidden="true">⚜</span><span class="quest__txt">Lencana Penjelajah <b></b></span><span class="sr">Lihat misi Lencana Penjelajah</span>`;
    const panel = document.createElement("div");
    panel.className = "quest__panel";
    panel.id = "questPanel";
    panel.hidden = true;
    document.body.append(chip, panel);
    let celebrated = got.size >= total;

    const paint = () => {
      const n = [...got].filter((id) => ICON[id] || tabs.some((t) => t.dataset.tab === id)).length;
      chip.querySelector(".quest__ring").style.setProperty("--p", Math.round((n / total) * 100));
      chip.querySelector("b").textContent = `${n}/${total}`;
      chip.classList.toggle("done", n >= total);
      chip.querySelector(".quest__ring").textContent = n >= total ? "🏅" : "⚜";
      panel.innerHTML = `<h4>${n >= total ? "🏅 Lencana Penjelajah dibuka!" : "Misi: Terokai semua bahagian"}</h4>
        <p>${n >= total ? "Anda dah jelajah seluruh portal. Langkah seterusnya: sertai unit kami!" : "Buka setiap tab untuk kumpul lencana. Kumpul semua dan buka Lencana Penjelajah."}</p>
        <div class="quest__grid">${tabs.map((t) => `<button type="button" class="${got.has(t.dataset.tab) ? "got" : ""}" data-go="${t.dataset.tab}"><span aria-hidden="true">${ICON[t.dataset.tab] || "⭐"}</span>${esc(t.textContent.trim().split(" ")[0])}</button>`).join("")}</div>
        ${n >= total ? `<a class="btn btn--gold" href="${DAFTAR}" target="_blank" rel="noopener">Daftar Ahli sekarang →</a>` : ""}`;
    };
    const stamp = (id) => {
      if (!id || got.has(id)) return;
      got.add(id);
      store.set(KEY, [...got]);
      paint();
      if (got.size >= total && !celebrated) {
        celebrated = true;
        confetti();
        panel.hidden = false;
        chip.setAttribute("aria-expanded", "true");
      }
    };
    chip.addEventListener("click", () => { panel.hidden = !panel.hidden; chip.setAttribute("aria-expanded", String(!panel.hidden)); });
    panel.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { goTab(b.dataset.go); panel.hidden = true; chip.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; chip.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("click", (e) => { if (!panel.hidden && !e.target.closest(".quest, .quest__panel")) { panel.hidden = true; chip.setAttribute("aria-expanded", "false"); } });
    const cur = () => (tabs.find((t) => t.getAttribute("aria-selected") === "true") || {}).dataset;
    new MutationObserver(() => stamp((cur() || {}).tab)).observe($(".tabs__list"), { attributes: true, subtree: true, attributeFilter: ["aria-selected"] });
    paint();
    stamp((cur() || {}).tab);
  }
})();

/* =========================================================
   Susun atur ala scout.org: carian laman, karusel sorotan, menu akordion
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.ROVERS || {};
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const tabName = (id) => { const t = $(`[role="tab"][data-tab="${id}"]`); return t ? t.textContent.trim() : ""; };
  const goTab = (id, sub) => { const a = document.createElement("a"); a.href = "#" + id; a.dataset.tabLink = id; if (sub) a.dataset.subLink = sub; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); };

  /* ---------- Menu mega: akordion pada telefon ---------- */
  const mq = matchMedia("(max-width: 720px)");
  const syncMega = () => $$(".mega__col").forEach((c) => { const b = $(".mega__h", c); const open = !mq.matches; b.setAttribute("aria-expanded", open); $(".mega__links", c).hidden = !open; });
  $$(".mega__h").forEach((b) => b.addEventListener("click", () => {
    if (!mq.matches) return;
    const open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", open);
    b.closest(".mega__col").querySelector(".mega__links").hidden = !open;
  }));
  syncMega();
  mq.addEventListener("change", syncMega);

  /* ---------- Karusel sorotan ---------- */
  const rail = $("#sorotanTrack");
  if (rail) {
    const btns = $$('[aria-controls="sorotanTrack"]');
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth - 4;
      btns.forEach((b) => { b.disabled = b.dataset.scroll < 0 ? rail.scrollLeft <= 4 : rail.scrollLeft >= max; });
    };
    btns.forEach((b) => b.addEventListener("click", () => {
      const card = rail.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 18 : rail.clientWidth * .8;
      rail.scrollBy({ left: step * +b.dataset.scroll, behavior: "smooth" });
    }));
    rail.addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
  }

  /* ---------- Carian laman ---------- */
  const box = $("#search"), input = $("#searchInput"), list = $("#searchList"), open = $("#searchBtn");
  if (!box) return;
  const idx = [];
  const add = (o) => { if (o.t && !idx.some((x) => x.t === o.t && x.href === o.href && x.tab === o.tab)) idx.push(o); };
  $$('[role="tab"][data-tab]').forEach((t) => add({ k: "Bahagian", t: t.textContent.trim(), d: "Buka tab " + t.textContent.trim(), tab: t.dataset.tab }));
  (D.aktiviti || []).forEach((a) => add({ k: "Aktiviti", t: `${a.ikon || ""} ${a.nama}`.trim(), d: "Senarai aktiviti Kelanasiswa", tab: "aktiviti", q: a.nama }));
  (D.hebahan || []).filter((h) => h.papar !== false).forEach((h) => add({ k: "Hebahan", t: h.tajuk, d: h.ringkasan || h.kategori || "", tab: "acara" }));
  (D.rekod || []).forEach((r) => add({ k: "Acara", t: r.nama, d: `${r.kategori} · ${r.tempat}`, tab: "acara", rekod: r.nama }));
  $$("main .panel").forEach((p) => $$("h2, h3", p).filter((hd) => !hd.closest("#rekodKad")).forEach((hd) => add({ k: tabName(p.id) || "Laman", t: hd.textContent.trim(), d: "Dalam " + (tabName(p.id) || "laman"), tab: p.id, el: hd })));
  $$("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (/^(https?:|mailto:|hinex2027|admin)/.test(href)) {
      const b = a.querySelector("b"), sp = a.querySelector("span:not([aria-hidden])");
      add({ k: "Pautan", t: (b ? b.textContent : a.textContent).trim().replace(/\s+/g, " "), d: sp && b ? sp.textContent.trim() : href.replace(/^https?:\/\//, "").slice(0, 60), href, ext: /^https?:/.test(href) });
    }
  });
  const alt = (s) => (window.I18N ? window.I18N.alt(s) : "");
  idx.forEach((o) => (o.n = norm([o.t, o.d, o.k, alt(o.t), alt(o.d), alt(o.k)].join(" "))));

  let sel = 0, res = [];
  const draw = () => {
    const q = norm(input.value.trim());
    const words = q.split(/\s+/).filter(Boolean);
    res = !words.length ? idx.filter((o) => o.k === "Bahagian") : idx.filter((o) => words.every((w) => o.n.includes(w)))
      .sort((a, b) => (norm(b.t).startsWith(words[0]) - norm(a.t).startsWith(words[0])) || (b.k === "Bahagian") - (a.k === "Bahagian")).slice(0, 12);
    sel = 0;
    list.innerHTML = res.length ? res.map((o, i) => `<li role="option" id="sr${i}" aria-selected="${i === sel}" data-i="${i}"><span class="ssearch__k">${esc(o.k)}</span><b>${esc(o.t)}</b><small>${esc(o.d)}</small>${o.ext ? '<em aria-hidden="true">↗</em>' : ""}</li>`).join("")
      : `<li class="ssearch__none">Tiada hasil untuk “${esc(input.value)}”. Cuba kata kunci lain.</li>`;
    input.setAttribute("aria-activedescendant", res.length ? "sr0" : "");
  };
  const mark = () => $$("li[role=option]", list).forEach((li, i) => { li.setAttribute("aria-selected", i === sel); if (i === sel) { li.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", li.id); } });
  const go = (o) => {
    close();
    if (!o) return;
    if (o.href) { if (o.ext) window.open(o.href, "_blank", "noopener"); else location.href = o.href; return; }
    goTab(o.tab);
    if (o.q) { const f = $("#cariAktiviti"); if (f) { f.value = o.q; f.dispatchEvent(new Event("input", { bubbles: true })); } }
    if (o.rekod) {
      const sb = $('.subtab[data-sub="lepas"]'), f = $("#cariRekod");
      if (sb) sb.click();
      if (f) { f.value = o.rekod; f.dispatchEvent(new CustomEvent("input", { detail: "semua" })); }
    }
    if (o.el) setTimeout(() => { const y = o.el.getBoundingClientRect().top + scrollY - 150; scrollTo({ top: y, behavior: "smooth" }); o.el.classList.add("flash"); setTimeout(() => o.el.classList.remove("flash"), 1600); }, 350);
  };
  const openS = () => { box.hidden = false; document.body.classList.add("noscroll"); input.value = ""; draw(); setTimeout(() => input.focus(), 30); };
  const close = () => { box.hidden = true; document.body.classList.remove("noscroll"); open.focus({ preventScroll: true }); };
  open.addEventListener("click", openS);
  input.addEventListener("input", draw);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === "Enter") { e.preventDefault(); go(res[sel]); }
  });
  list.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) go(res[+li.dataset.i]); });
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".ssearch__close")) close();
    const q = e.target.closest("[data-q]"); if (q) { input.value = q.dataset.q; draw(); input.focus(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.hidden) close();
    if ((e.key === "/" || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) && box.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openS(); }
  });
})();

/* =========================================================
   Naik taraf premium: kiraan detik, testimoni, stories, mod gelap, PWA, lazy-load
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.ROVERS || {};
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = (u) => (/^(https?:|assets\/|data\/|\.\/)/i.test(u || "") ? u : "");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Kiraan detik ---------- */
  $$("[data-countdown]").forEach((el) => {
    const start = new Date(el.dataset.countdown).getTime(), end = new Date(el.dataset.end || el.dataset.countdown).getTime();
    const u = (k) => el.querySelector(`[data-u="${k}"]`);
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = Date.now();
      if (now >= start) {
        el.querySelector(".cd__grid").innerHTML = `<span class="cd__live">${now <= end ? "Sedang berlangsung!" : "Terima kasih kerana menyertai!"}</span>`;
        return clearInterval(t);
      }
      let s = Math.floor((start - now) / 1000);
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      u("d").textContent = d; u("h").textContent = pad(h); u("m").textContent = pad(m); u("s").textContent = pad(s);
    };
    const t = setInterval(tick, 1000);
    tick();
  });

  /* ---------- 2. Testimoni (daripada data.testimoni) ---------- */
  const tl = (D.testimoni || []).filter((x) => x && x.petikan && x.nama && x.papar !== false);
  const tsec = $("#testimoniSec");
  if (tsec && tl.length) {
    const ini = (n) => n.split(/\s+/).filter((w) => !/^(bin|binti|a\/l|a\/p)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    $("#testimoniList").innerHTML = tl.map((x) => `<figure class="tcard reveal is-in">
        <blockquote>“${esc(x.petikan)}”</blockquote>
        <figcaption>${safe(x.gambar) ? `<img src="${esc(safe(x.gambar))}" alt="" loading="lazy" />` : `<span class="tcard__ini" aria-hidden="true">${esc(ini(x.nama))}</span>`}
        <span><b>${esc(x.nama)}</b>${x.peranan ? `<small>${esc(x.peranan)}</small>` : ""}</span></figcaption></figure>`).join("");
    tsec.hidden = false;
  }

  /* ---------- 3. Stories galeri ---------- */
  const albums = (D.galeri || []).filter((a) => (a.gambar || []).length);
  const strip = $("#stories"), view = $("#storyView");
  if (strip && view && albums.length) {
    const SEEN = "adtecklrovers.stories";
    let seen = new Set(); try { seen = new Set(JSON.parse(localStorage.getItem(SEEN) || "[]")); } catch (e) { /* abaikan */ }
    const cover = (a) => safe(a.gambar[0].src);
    strip.innerHTML = albums.map((a, i) => `<button type="button" role="listitem" class="sbub${seen.has(a.id) ? " is-seen" : ""}" data-a="${i}">
        <span class="sbub__ring"><span class="sbub__img" style="background-image:url('${esc(cover(a))}')"></span></span><span class="sbub__t">${esc(a.tajuk)}</span></button>`).join("");
    const img = $("#storyImg"), bars = $("#storyBars"), stage = $("#storyStage");
    let A = 0, I = 0, timer = null, t0 = 0, left = 0, paused = false, zoom = 1, last = null;
    const DUR = 5000;
    const fill = () => $$(".story__bar i", bars).forEach((b, k) => { b.style.transition = "none"; b.style.width = k < I ? "100%" : "0%"; });
    const run = (ms) => {
      clearTimeout(timer);
      const cur = $$(".story__bar i", bars)[I];
      if (!cur || reduce) return;
      requestAnimationFrame(() => { cur.style.transition = `width ${ms}ms linear`; cur.style.width = "100%"; });
      t0 = Date.now(); left = ms;
      timer = setTimeout(next, ms);
    };
    const setZoom = (z, ox = 50, oy = 50) => { zoom = Math.max(1, Math.min(4, z)); img.style.transformOrigin = `${ox}% ${oy}%`; img.style.transform = `scale(${zoom})`; view.classList.toggle("is-zoom", zoom > 1); };
    const show = () => {
      const a = albums[A], g = a.gambar[I];
      seen.add(a.id); try { localStorage.setItem(SEEN, JSON.stringify([...seen])); } catch (e) { /* abaikan */ }
      strip.querySelector(`[data-a="${A}"]`).classList.add("is-seen");
      bars.innerHTML = a.gambar.map(() => '<span class="story__bar"><i></i></span>').join("");
      fill();
      $("#storyAv").style.backgroundImage = `url('${cover(a)}')`;
      $("#storyAlbum").textContent = a.tajuk;
      $("#storyN").textContent = `${I + 1}/${a.gambar.length}`;
      img.src = safe(g.src); img.alt = g.kapsyen || a.tajuk;
      $("#storyCap").textContent = g.kapsyen && g.kapsyen !== a.tajuk ? g.kapsyen : "";
      setZoom(1);
      paused = false; $("#storyPause").textContent = "❚❚";
      run(DUR);
    };
    function next() { const a = albums[A]; if (I < a.gambar.length - 1) I++; else if (A < albums.length - 1) { A++; I = 0; } else return close(); show(); }
    const prev = () => { if (I > 0) I--; else if (A > 0) { A--; I = albums[A].gambar.length - 1; } show(); };
    const pause = (p) => {
      if (p === paused) return; paused = p;
      const cur = $$(".story__bar i", bars)[I];
      if (p) { clearTimeout(timer); left = Math.max(300, left - (Date.now() - t0)); if (cur) { const w = getComputedStyle(cur).width; cur.style.transition = "none"; cur.style.width = w; } }
      else run(left);
      $("#storyPause").textContent = p ? "▶" : "❚❚";
    };
    const open = (a) => { A = a; I = 0; view.hidden = false; document.body.classList.add("noscroll"); show(); $("#storyClose").focus({ preventScroll: true }); };
    function close() { clearTimeout(timer); view.hidden = true; document.body.classList.remove("noscroll"); img.removeAttribute("src"); const b = strip.querySelector(`[data-a="${A}"]`); if (b) b.focus({ preventScroll: true }); }
    strip.addEventListener("click", (e) => { const b = e.target.closest(".sbub"); if (b) open(+b.dataset.a); });
    $("#storyNext").addEventListener("click", () => (zoom > 1 ? setZoom(1) : next()));
    $("#storyPrev").addEventListener("click", () => (zoom > 1 ? setZoom(1) : prev()));
    $("#storyClose").addEventListener("click", close);
    $("#storyPause").addEventListener("click", () => pause(!paused));
    view.addEventListener("click", (e) => { if (e.target === view) close(); });
    document.addEventListener("keydown", (e) => {
      if (view.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") { e.preventDefault(); pause(!paused); }
    });
    /* zum: ketik dua kali (tetikus/sentuh) dan cubit */
    const dbl = (x, y) => { const r = stage.getBoundingClientRect(); if (zoom > 1) { setZoom(1); pause(false); } else { pause(true); setZoom(2.5, ((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100); } };
    view.addEventListener("dblclick", (e) => { e.preventDefault(); dbl(e.clientX, e.clientY); });
    let pinch = null, sy = null, holdT = null;
    view.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) { const [p, q] = e.touches; pinch = { d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), z: zoom }; pause(true); }
      else if (e.touches.length === 1) {
        const tt = e.touches[0], now = Date.now();
        if (last && now - last.t < 300 && Math.hypot(tt.clientX - last.x, tt.clientY - last.y) < 30) { e.preventDefault(); dbl(tt.clientX, tt.clientY); last = null; return; }
        last = { t: now, x: tt.clientX, y: tt.clientY }; sy = tt.clientY;
        holdT = setTimeout(() => pause(true), 250);
      }
    }, { passive: false });
    view.addEventListener("touchmove", (e) => {
      if (pinch && e.touches.length === 2) { e.preventDefault(); const [p, q] = e.touches; setZoom(pinch.z * (Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY) / pinch.d)); }
    }, { passive: false });
    view.addEventListener("touchend", (e) => {
      clearTimeout(holdT);
      if (pinch && e.touches.length < 2) { pinch = null; if (zoom <= 1.05) { setZoom(1); pause(false); } return; }
      const ch = e.changedTouches[0];
      if (sy != null && zoom === 1 && ch.clientY - sy > 90) { close(); }
      else if (paused && zoom === 1) pause(false);
      sy = null;
    });
  }

  /* ---------- 5. Mod gelap "Unggun" ---------- */
  const tb = $("#themeBtn"), root = document.documentElement;
  const meta = $('meta[name="theme-color"]');
  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    if (tb) { tb.setAttribute("aria-pressed", t === "gelap"); tb.title = t === "gelap" ? "Mod cerah" : "Mod gelap Unggun"; }
    if (meta) meta.content = t === "gelap" ? "#0b0626" : "#180579";
  };
  applyTheme(root.getAttribute("data-theme") || "cerah");
  if (tb) tb.addEventListener("click", () => {
    const t = root.getAttribute("data-theme") === "gelap" ? "cerah" : "gelap";
    try { localStorage.setItem("adtecklrovers.tema", t); } catch (e) { /* abaikan */ }
    root.classList.add("theme-anim"); setTimeout(() => root.classList.remove("theme-anim"), 500);
    applyTheme(t);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null; try { saved = localStorage.getItem("adtecklrovers.tema"); } catch (er) { /* abaikan */ }
    if (!saved) applyTheme(e.matches ? "gelap" : "cerah");
  });

  /* ---------- 4. PWA: butang pasang ---------- */
  const ib = $("#installBtn");
  let deferred = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; if (ib) ib.hidden = false; });
  if (ib) ib.addEventListener("click", async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice.catch(() => null); deferred = null; ib.hidden = true; });
  addEventListener("appinstalled", () => { if (ib) ib.hidden = true; });

  /* ---------- 6. Lazy-load gambar latar ---------- */
  const lazy = $$("[data-bg]");
  if (lazy.length) {
    const load = (el) => { el.style.backgroundImage = el.dataset.bg; el.removeAttribute("data-bg"); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { rootMargin: "300px 0px" });
      lazy.forEach((el) => io.observe(el));
    } else lazy.forEach(load);
  }
})();
