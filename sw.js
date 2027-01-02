/* Service worker ADTEC KL Rovers (PWA).
   - Halaman, data, CSS & JS: rangkaian dahulu supaya kemas kini terus kelihatan
   - Imej Kay-El (rovi-*.webp): sentiasa disahkan dengan pelayan
   - Gambar & fon lain: cache dahulu dan dikemas kini di latar
   Tukar VERSI apabila struktur cache berubah. */
const VERSI = "rovers-v14";
const TERAS = [
  "./", "./index.html", "./manifest.webmanifest", "./data/site.json",
  "./assets/css/style.css", "./assets/css/rovi.css", "./assets/js/i18n.js", "./assets/js/config.js", "./assets/js/boot.js", "./assets/js/app.js", "./assets/js/rovi.js",
  "./assets/img/logo-pengakap-kelanasiswa-adteckl.jpg", "./assets/img/lencana-kelanasiswa.png", "./assets/img/icons/icon-192.png",
  "./assets/img/site/hiking.webp", "./assets/img/site/rovi-avatar.webp", "./assets/img/site/rovi-beg.webp", "./assets/img/site/rovi-badan.webp", "./assets/img/site/rovi-kepala.webp", "./assets/img/site/rovi-mata.webp", "./assets/img/site/rovi-mulut.webp", "./assets/img/site/rovi-lengan.webp", "./assets/img/site/rovi-tangan.webp", "./assets/img/site/rovi-siku.webp", "./assets/img/site/rovi-tiang.webp", "./assets/img/site/rovi-bendera.webp",
  "./hinex2027/", "./hinex2027/index.html", "./hinex2027/assets/css/style.css", "./hinex2027/assets/js/data.js", "./hinex2027/assets/js/app.js", "./hinex2027/assets/js/i18n.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => Promise.all(TERAS.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const rangkaianDahulu = async (req, pilihan) => {
  const c = await caches.open(VERSI);
  try {
    const res = await fetch(req, pilihan);
    if (res.ok) c.put(req.url.split("?")[0], res.clone());
    return res;
  } catch (err) {
    return (await c.match(req.url.split("?")[0])) || (req.mode === "navigate" ? (await c.match("./index.html")) : Response.error());
  }
};
const cacheDahulu = async (req) => {
  const c = await caches.open(VERSI);
  const hit = await c.match(req);
  const segar = fetch(req).then((res) => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await segar) || Response.error();
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sama = url.origin === self.location.origin;
  if (req.mode === "navigate" || (sama && /\.(json|css|js|webmanifest)$/.test(url.pathname))) return e.respondWith(rangkaianDahulu(req));
  // Imej Kay-El: nama fail kekal walaupun imej bertukar, jadi sentiasa sahkan dengan pelayan
  if (sama && /\/rovi-[a-z]+\.webp$/.test(url.pathname)) return e.respondWith(rangkaianDahulu(req, { cache: "no-cache" }));
  if (sama && /\.(png|jpe?g|webp|svg)$/.test(url.pathname)) return e.respondWith(cacheDahulu(req));
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(cacheDahulu(req));
});
