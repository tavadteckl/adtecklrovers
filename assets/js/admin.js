(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  const S = { url: "", pw: "", data: null, dirty: false, tab: "hebahan" };
  const KUMP = { pimpinan: "Kepimpinan Utama", ppd: "Pesuruhjaya & Penolong", ahliMajlis: "Ahli Majlis" };

  /* ---------------- API ---------------- */
  /* Dalam Apps Script (HtmlService) guna google.script.run; di luar guna fetch ke URL Web App */
  const GAS = !!window.ROVERS_ENV; // ditetapkan hanya oleh halaman Apps Script
  async function api(tindakan, extra = {}) {
    const req = { tindakan, kataLaluan: S.pw, ...extra };
    let j;
    if (GAS) {
      j = await new Promise((ok, no) => google.script.run.withSuccessHandler(ok).withFailureHandler(no).adminApi(req));
    } else {
      const r = await fetch(S.url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // elak preflight CORS
        body: JSON.stringify(req)
      });
      j = await r.json();
    }
    if (!j.ok) throw new Error(j.ralat || "Ralat pelayan");
    return j;
  }

  /* ---------------- Toast & status ---------------- */
  const toast = (m, bad) => { const t = $("#toast"); t.textContent = m; t.className = "toast on" + (bad ? " bad" : ""); clearTimeout(t._t); t._t = setTimeout(() => (t.className = "toast"), 2600); };
  const setDirty = (d = true) => {
    S.dirty = d;
    $("#saveBtn").disabled = !d;
    $("#status").textContent = d ? "Ada perubahan belum disimpan" : "Semua perubahan disimpan";
    $("#status").classList.toggle("warn", d);
  };
  addEventListener("beforeunload", (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------------- Log masuk ---------------- */
  const cfgUrl = (window.ROVERS_CONFIG || {}).APPS_SCRIPT_URL || "";
  $("#urlInput").value = GAS ? "apps-script" : (() => { try { return localStorage.getItem("rovers.admin.url"); } catch (e) { return null; } })() || cfgUrl;
  if (GAS) { $("#urlInput").required = false; $("#urlInput").type = "text"; $("#urlInput").closest("label").style.display = "none"; }
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    S.url = $("#urlInput").value.trim();
    S.pw = $("#pwInput").value;
    if (!GAS && !/^https:[/][/]script\.google(usercontent)?\.com[/]/.test(S.url)) { $("#loginErr").textContent = "URL mesti URL Web App Google Apps Script (berakhir /exec)."; return; }
    $("#loginBtn").disabled = true; $("#loginBtn").textContent = "Menyemak…"; $("#loginErr").textContent = "";
    try {
      const j = await api("log_masuk");
      try { localStorage.setItem("rovers.admin.url", S.url); } catch (e) { /* abaikan */ }
      sessionStorage.setItem("rovers.admin.pw", S.pw);
      start(j.data);
    } catch (err) {
      $("#loginErr").textContent = err.message === "Failed to fetch" ? "Tidak dapat menghubungi Apps Script. Semak URL dan tetapan deploy (Anyone)." : err.message;
    } finally { $("#loginBtn").disabled = false; $("#loginBtn").textContent = "Log masuk"; }
  });
  $("#logoutBtn").addEventListener("click", () => {
    if (S.dirty && !confirmLeave()) return;
    sessionStorage.removeItem("rovers.admin.pw"); location.reload();
  });
  const confirmLeave = () => window.confirm("Ada perubahan belum disimpan. Teruskan?");

  function normalise(d) {
    d = d || {};
    const person = (p) => (typeof p === "string" ? { jawatan: "Ahli Majlis Pengakap Daerah", nama: p, nota: "", gambar: "", utama: false } : { jawatan: "", nama: "", nota: "", gambar: "", utama: false, ...p });
    return {
      hebahan: (d.hebahan || []).map((h) => ({ id: h.id || uid(), tajuk: "", kategori: "Pengumuman", tarikh: "", ringkasan: "", pautan: "", gambar: "", sematkan: false, papar: true, ...h })),
      pimpinan: (d.pimpinan || []).map(person),
      ppd: (d.ppd || []).map(person),
      ahliMajlis: (d.ahliMajlis || []).map(person),
      galeri: (d.galeri || []).map((a) => ({ id: a.id || uid(), tajuk: "", tarikh: "", keterangan: "", ...a, gambar: (a.gambar || []).map((g) => ({ src: "", kapsyen: "", ...g })) }))
    };
  }

  function start(data) {
    S.data = normalise(data);
    $("#login").hidden = true; $("#app").hidden = false;
    const empty = !S.data.hebahan.length && !S.data.pimpinan.length && !S.data.galeri.length;
    $("#importNotice").hidden = !empty;
    renderAll(); setDirty(false);
  }

  $("#importBtn").addEventListener("click", async () => {
    try {
      const asas = window.ROVERS_SITE || await (await fetch("data/site.json?v=" + Date.now(), { cache: "no-store" })).json();
      S.data = normalise(JSON.parse(JSON.stringify(asas)));
      $("#importNotice").hidden = true; renderAll(); setDirty(true);
      toast("Kandungan diimport. Tekan Simpan & Terbit untuk simpan ke Google Sheet.");
    } catch { toast("Gagal import data/site.json", true); }
  });

  /* ---------------- Tab ---------------- */
  $$(".tabs [role=tab]").forEach((b) => b.addEventListener("click", () => {
    S.tab = b.dataset.t;
    $$(".tabs [role=tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
    $$(".pane").forEach((p) => (p.hidden = p.dataset.pane !== S.tab));
  }));

  /* ---------------- Gambar: muat naik ---------------- */
  function resize(file, max = 1600) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.85).split(",")[1]);
      };
      img.onerror = () => rej(new Error("Fail bukan gambar"));
      img.src = url;
    });
  }
  async function upload(file) {
    const base64 = await resize(file);
    const j = await api("muat_naik", { nama: file.name.replace(/\.\w+$/, "") + ".jpg", jenis: "image/jpeg", base64 });
    return j.url;
  }
  function pickFiles(multiple) {
    return new Promise((res) => {
      const i = document.createElement("input");
      i.type = "file"; i.accept = "image/*"; i.multiple = multiple;
      i.onchange = () => res([...i.files]);
      i.click();
    });
  }

  /* ---------------- Render ---------------- */
  const field = (label, key, val, type = "text", extra = "") => {
    if (type === "textarea") return `<label class="f f--wide">${label}<textarea data-k="${key}" rows="3" ${extra}>${esc(val)}</textarea></label>`;
    if (type === "check") return `<label class="chk"><input type="checkbox" data-k="${key}" ${val ? "checked" : ""} /> ${label}</label>`;
    if (type === "select") return `<label class="f">${label}<select data-k="${key}">${extra.split("|").map((o) => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
    return `<label class="f">${label}<input type="${type}" data-k="${key}" value="${esc(val)}" ${extra} /></label>`;
  };
  const tools = `<div class="tools"><button type="button" data-act="up" title="Naik">↑</button><button type="button" data-act="down" title="Turun">↓</button><button type="button" data-act="del" class="del" title="Padam">Padam</button></div>`;
  const imgBox = (src, initials = "") => `<div class="img">
      ${src ? `<img src="${esc(src)}" alt="" />` : `<span>${esc(initials) || "Tiada gambar"}</span>`}
      <button type="button" data-act="upload">Muat naik</button>
      ${src ? '<button type="button" data-act="clearimg" class="link">Buang</button>' : ""}
    </div>`;
  const ini = (n) => String(n || "").replace(/^(Ts\.|Dr\.|Hj\.|Encik|Puan|\s)+/g, "").split(/\s+/).filter((w) => !/^(bin|binti|anak|@)$/i.test(w)).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();

  function renderHebahan() {
    $("#list-hebahan").innerHTML = S.data.hebahan.map((h, i) => `
      <article class="item" data-list="hebahan" data-i="${i}">
        ${imgBox(h.gambar)}
        <div class="fields">
          ${field("Tajuk", "tajuk", h.tajuk, "text", "required")}
          ${field("Kategori", "kategori", h.kategori, "select", "Pengumuman|Acara|Aktiviti|Pencapaian|Anugerah|Hebahan")}
          ${field("Tarikh", "tarikh", /^\d{4}-\d{2}-\d{2}$/.test(h.tarikh) ? h.tarikh : "", "date")}
          ${field("Pautan (pilihan)", "pautan", h.pautan, "text", 'placeholder="https://… atau hinex2027/"')}
          ${field("Ringkasan", "ringkasan", h.ringkasan, "textarea")}
          <div class="row">${field("Sematkan di atas", "sematkan", h.sematkan, "check")}${field("Papar di laman", "papar", h.papar, "check")}</div>
        </div>
        ${tools}
      </article>`).join("") || '<p class="empty">Tiada hebahan. Tekan “+ Hebahan baharu”.</p>';
  }
  function renderPeople(k) {
    $("#list-" + k).innerHTML = S.data[k].map((p, i) => `
      <article class="item item--person" data-list="${k}" data-i="${i}">
        ${imgBox(p.gambar, ini(p.nama))}
        <div class="fields">
          ${field("Nama", "nama", p.nama)}
          ${field("Jawatan", "jawatan", p.jawatan)}
          ${field("Nota (cth. jawatan di ADTEC)", "nota", p.nota)}
          ${field("Kad utama (lebar penuh)", "utama", p.utama, "check")}
        </div>
        ${tools}
      </article>`).join("") || '<p class="empty">Kosong.</p>';
  }
  function renderGaleri() {
    $("#list-galeri").innerHTML = S.data.galeri.map((a, i) => `
      <article class="item item--album" data-list="galeri" data-i="${i}">
        <div class="fields">
          ${field("Nama aktiviti / album", "tajuk", a.tajuk)}
          ${field("Tarikh", "tarikh", a.tarikh, "text", 'placeholder="2025 atau 2025-08-17"')}
          ${field("Keterangan", "keterangan", a.keterangan, "textarea")}
          <div class="thumbs">
            ${a.gambar.map((g, j) => `<figure data-g="${j}"><img src="${esc(g.src)}" alt="" loading="lazy" /><input data-gk="kapsyen" value="${esc(g.kapsyen)}" placeholder="Kapsyen" /><button type="button" data-act="gdel" title="Buang gambar">×</button></figure>`).join("")}
            <button type="button" class="addimg" data-act="gadd">+ Muat naik gambar</button>
            <button type="button" class="addimg addimg--url" data-act="gurl">+ Tambah melalui URL</button>
          </div>
        </div>
        ${tools}
      </article>`).join("") || '<p class="empty">Tiada album. Tekan “+ Album baharu”.</p>';
  }
  function renderAll() { renderHebahan(); Object.keys(KUMP).forEach(renderPeople); renderGaleri(); }
  const rerender = (k) => (k === "hebahan" ? renderHebahan() : k === "galeri" ? renderGaleri() : renderPeople(k));

  /* ---------------- Interaksi ---------------- */
  $("#app").addEventListener("input", (e) => {
    const item = e.target.closest(".item"); if (!item) return;
    const obj = S.data[item.dataset.list][+item.dataset.i];
    if (e.target.dataset.k) obj[e.target.dataset.k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (e.target.dataset.gk) obj.gambar[+e.target.closest("figure").dataset.g][e.target.dataset.gk] = e.target.value;
    setDirty();
  });

  $("#app").addEventListener("click", async (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const k = add.dataset.add;
      if (k === "hebahan") S.data.hebahan.unshift({ id: uid(), tajuk: "", kategori: "Pengumuman", tarikh: new Date().toISOString().slice(0, 10), ringkasan: "", pautan: "", gambar: "", sematkan: false, papar: true });
      else if (k === "galeri") S.data.galeri.unshift({ id: uid(), tajuk: "", tarikh: "", keterangan: "", gambar: [] });
      else S.data[k].push({ jawatan: k === "ahliMajlis" ? "Ahli Majlis Pengakap Daerah" : "", nama: "", nota: "", gambar: "", utama: false });
      rerender(k); setDirty();
      const first = $(`#list-${k} .item:${k === "hebahan" || k === "galeri" ? "first" : "last"}-child input`);
      if (first) first.focus();
      return;
    }
    const btn = e.target.closest("[data-act]"); if (!btn) return;
    const item = btn.closest(".item"), k = item.dataset.list, i = +item.dataset.i, arr = S.data[k], obj = arr[i];
    const act = btn.dataset.act;
    if (act === "del") { if (!confirm("Padam item ini?")) return; arr.splice(i, 1); }
    else if (act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    else if (act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    else if (act === "clearimg") obj.gambar = "";
    else if (act === "gdel") obj.gambar.splice(+btn.closest("figure").dataset.g, 1);
    else if (act === "gurl") { const u = prompt("URL gambar (https://…)"); if (!u || !/^https:[/][/]/.test(u)) return; obj.gambar.push({ src: u.trim(), kapsyen: "" }); }
    else if (act === "upload" || act === "gadd") {
      const files = await pickFiles(act === "gadd"); if (!files.length) return;
      btn.disabled = true;
      try {
        for (let n = 0; n < files.length; n++) {
          btn.textContent = `Memuat naik ${n + 1}/${files.length}…`;
          const url = await upload(files[n]);
          if (act === "upload") obj.gambar = url; else obj.gambar.push({ src: url, kapsyen: "" });
        }
        toast("Gambar dimuat naik ke Google Drive");
      } catch (err) { toast("Muat naik gagal: " + err.message, true); }
    } else return;
    rerender(k); setDirty();
  });

  /* ---------------- Simpan ---------------- */
  $("#saveBtn").addEventListener("click", async () => {
    const bad = S.data.hebahan.find((h) => !h.tajuk.trim()) || S.data.galeri.find((a) => !a.tajuk.trim());
    if (bad) { toast("Setiap hebahan dan album mesti ada tajuk.", true); return; }
    const b = $("#saveBtn"); b.disabled = true; b.textContent = "Menyimpan…";
    try {
      const j = await api("simpan", { data: S.data });
      S.data = normalise(j.data); renderAll(); setDirty(false);
      toast("Disimpan. Laman dikemas kini serta-merta.");
    } catch (err) { toast("Gagal simpan: " + err.message, true); setDirty(true); }
    finally { b.textContent = "Simpan & Terbit"; }
  });

  /* Auto log masuk dalam sesi yang sama */
  const pw = sessionStorage.getItem("rovers.admin.pw");
  if (pw && $("#urlInput").value) { $("#pwInput").value = pw; $("#loginForm").requestSubmit(); }
})();
