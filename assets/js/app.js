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
  let minat = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  const ul = $("#senaraiAktiviti");
  ul.innerHTML = D.aktiviti.map((a, i) => `
    <li><button type="button" class="act" data-nama="${esc(a.nama)}" aria-pressed="false" style="--d:${i * 30}ms">
      <span class="act__ico" aria-hidden="true">${a.ikon}</span>
      <span class="act__name">${esc(a.nama)}</span>
      <span class="act__tick" aria-hidden="true">✓</span>
    </button></li>`).join("");

  function syncMinat() {
    $$(".act", ul).forEach((b) => b.setAttribute("aria-pressed", minat.has(b.dataset.nama)));
    $("#minatCount").textContent = minat.size;
    $("#minatCta").hidden = minat.size === 0;
    $("#minatList").textContent = [...minat].join(", ");
    localStorage.setItem(KEY, JSON.stringify([...minat]));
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
  const person = (p) => `
    <article class="person${p.utama ? " person--lead" : ""}">
      <span class="avatar" aria-hidden="true">${esc(initials(p.nama))}</span>
      <div><p class="person__role">${esc(p.jawatan)}</p><h3>${esc(p.nama)}</h3>${p.nota ? `<p class="muted">${esc(p.nota)}</p>` : ""}</div>
    </article>`;
  $("#orgPimpinan").innerHTML = D.pimpinan.map(person).join("");
  $("#orgPpd").innerHTML = D.ppd.map(person).join("");

  const ol = $("#senaraiAhli");
  ol.innerHTML = D.ahliMajlis.map((n) => `<li><span class="avatar avatar--sm" aria-hidden="true">${esc(initials(n))}</span>${esc(n)}</li>`).join("");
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
})();
