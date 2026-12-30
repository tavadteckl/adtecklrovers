/* Muat kandungan laman:
   1) data/site.json (data asas dalam repo)
   2) jika APPS_SCRIPT_URL ditetapkan, data dari Google Sheets menggantikan bahagian yang tidak kosong
   kemudian jalankan app.js */
(async () => {
  const getJSON = async (url, ms) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { cache: "no-store", signal: ctl.signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  };

  let data = null;
  try { data = await getJSON("data/site.json?v=" + Date.now(), 10000); } catch (e) { /* teruskan */ }

  const url = (window.ROVERS_CONFIG || {}).APPS_SCRIPT_URL;
  if (url) {
    try {
      const res = await getJSON(url + (url.indexOf("?") > -1 ? "&" : "?") + "format=json", 8000);
      const live = res && res.ok && res.data;
      if (live) {
        data = data || {};
        ["hebahan", "pimpinan", "ppd", "ahliMajlis", "galeri", "testimoni"].forEach((k) => {
          if (Array.isArray(live[k]) && live[k].length) data[k] = live[k];
        });
      }
    } catch (e) { console.warn("Data Google Sheets tidak dapat dimuat, guna data/site.json.", e); }
  }

  if (!data) {
    document.body.insertAdjacentHTML("afterbegin", '<p style="background:#fde8e8;color:#8a1c1c;padding:.8rem 1rem;margin:0;text-align:center">Data laman gagal dimuat. Sila muat semula halaman.</p>');
    return;
  }
  data.aktiviti = data.aktiviti || [];
  window.ROVERS = data;
  const s = document.createElement("script");
  s.src = "assets/js/app.js";
  /* Rovi (pemandu laman) selepas app.js: fakta HINEX dahulu, kemudian rovi.js walaupun fakta HINEX gagal dimuat */
  s.onload = () => {
    const h = document.createElement("script");
    h.src = "hinex2027/assets/js/data.js";
    h.onload = h.onerror = () => { const r = document.createElement("script"); r.src = "assets/js/rovi.js"; document.body.appendChild(r); };
    document.body.appendChild(h);
  };
  /* PWA: daftar service worker (hanya pada GitHub Pages / localhost) */
  if ("serviceWorker" in navigator && /(github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {});
    document.readyState === "complete" ? reg() : addEventListener("load", reg);
  }
  document.body.appendChild(s);
})();
