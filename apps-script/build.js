/* Jana fail HtmlService (apps-script/web/*.html) daripada sumber laman dalam repo.
   Sumber asal (index.html, admin.html, hinex2027/, assets/, data/site.json) kekal satu-satunya
   tempat untuk disunting. Jalankan: npm run build  (npm run push menjalankannya secara automatik). */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "web");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

/* Gambar dalam assets/img dibenam sebagai data URI (Apps Script tidak menghidangkan fail statik) */
/* Gambar besar (assets/img/site) dihidang dari salinan GitHub Pages repo ini, bukan dibenam */
const PAGES = "https://tavadteckl.github.io/adtecklrovers/";
const siteImg = (text) => text.replace(/(?:\.\.\/)?(assets\/img\/site\/[\w.-]+)/g, PAGES + "$1");
const inlineImg = (text) => siteImg(text).replace(/(?:\.\.\/)?assets\/img\/([\w.-]+\.(jpe?g|png|svg))/g, (m, f, ext) => {
  const p = path.join(ROOT, "assets/img", f);
  if (!fs.existsSync(p)) return m;
  const mime = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", svg: "image/svg+xml" }[ext];
  return "data:" + mime + ";base64," + fs.readFileSync(p).toString("base64");
});

const write = (name, content) => {
  content = inlineImg(content);
  if (name.startsWith("js_")) {
    /* HtmlService memproses (dan kadang-kadang merosakkan) JS sebaris, contohnya teks selepas "//".
       Oleh itu kod dihantar sebagai base64 dan dijalankan tanpa diubah di pelayar. */
    const b64 = Buffer.from(content, "utf8").toString("base64");
    content = '<script>(0, eval)(new TextDecoder().decode(Uint8Array.from(atob("' + b64 + '"), (c) => c.charCodeAt(0))));</script>';
  }
  if (name.startsWith("css_")) {
    /* CSS juga dihantar sebagai base64: HtmlService mengubah sesetengah peraturan CSS */
    const b64 = Buffer.from(content, "utf8").toString("base64");
    content = '<script>(function () { var s = document.createElement("style"); s.textContent = new TextDecoder().decode(Uint8Array.from(atob("' + b64 + '"), function (c) { return c.charCodeAt(0); })); document.head.appendChild(s); })();</script>';
  }
  fs.writeFileSync(path.join(OUT, name + ".html"), content, "utf8");
};

/* Bahagian kongsi (dimuatkan melalui include() dalam Code.gs) */
write("css_style", read("assets/css/style.css"));
write("css_rovi", read("assets/css/rovi.css"));
write("css_admin", read("assets/css/admin.css"));
write("css_hinex", read("hinex2027/assets/css/style.css"));
write("js_app", read("assets/js/app.js"));
write("js_i18n", read("assets/js/i18n.js"));
write("js_rovi", read("assets/js/rovi.js"));
/* Fakta HINEX untuk Rovi di laman utama (tanpa logo, supaya gambar tidak dibenam dua kali) */
write("js_hinex_fakta", read("hinex2027/assets/js/data.js").replace(/^\s*logo:.*$/m, ""));
write("js_admin", read("assets/js/admin.js"));
write("js_hinex_data", read("hinex2027/assets/js/data.js"));
write("js_hinex_app", read("hinex2027/assets/js/app.js"));
write("js_hinex_i18n", read("hinex2027/assets/js/i18n.js"));
write("js_shim", fs.readFileSync(path.join(__dirname, "shim.js"), "utf8"));
/* Data asas laman sebagai fail .gs (dibaca oleh Code.gs) */
fs.writeFileSync(path.join(__dirname, "SiteData.gs"),
  "/* DIJANA oleh build.js daripada data/site.json. Jangan sunting di sini. */\nconst SITE_DATA = " +
  JSON.stringify(JSON.parse(read("data/site.json"))) + ";\n", "utf8");

const env = `<script>window.ROVERS_ENV = <?!= env ?>;</script>\n  <?!= include("web/js_shim") ?>`;

function page(name, src, swaps) {
  let html = read(src);
  swaps.forEach(([from, to]) => {
    if (!html.includes(from)) throw new Error(`${src}: tidak jumpa "${from}"`);
    html = html.replace(from, to);
  });
  if (html.includes("<?") && !/<\?!?=/.test(html)) throw new Error(src + " mengandungi <?");
  write("page_" + name, html);
}

page("index", "index.html", [
  ['<link rel="stylesheet" href="assets/css/style.css" />', '<?!= include("web/css_style") ?>'],
  ['<link rel="stylesheet" href="assets/css/rovi.css" />', '<?!= include("web/css_rovi") ?>'],
  ['<script src="assets/js/i18n.js"></script>\n  <script src="assets/js/config.js"></script>\n  <script src="assets/js/boot.js"></script>',
    `<?!= include("web/js_i18n") ?>\n  <script>window.ROVERS = <?!= data ?>;</script>\n  ${env}\n  <?!= include("web/js_app") ?>\n  <?!= include("web/js_hinex_fakta") ?>\n  <?!= include("web/js_rovi") ?>`]
]);

page("admin", "admin.html", [
  ['<link rel="stylesheet" href="assets/css/admin.css" />', '<?!= include("web/css_admin") ?>'],
  ['<script src="assets/js/config.js"></script>\n  <script src="assets/js/admin.js"></script>',
    `<script>window.ROVERS_SITE = <?!= site ?>;</script>\n  ${env}\n  <?!= include("web/js_admin") ?>`]
]);

page("hinex", "hinex2027/index.html", [
  ['<link rel="stylesheet" href="assets/css/style.css" />', '<?!= include("web/css_hinex") ?>'],
  ['<link rel="stylesheet" href="../assets/css/rovi.css" />', '<?!= include("web/css_rovi") ?>'],
  ['<script src="assets/js/data.js"></script>\n  <script src="assets/js/app.js"></script>\n  <script src="assets/js/i18n.js"></script>\n  <script src="../assets/js/rovi.js"></script>',
    `${env}\n  <?!= include("web/js_hinex_data") ?>\n  <?!= include("web/js_hinex_app") ?>\n  <?!= include("web/js_hinex_i18n") ?>\n  <?!= include("web/js_rovi") ?>`]
]);

console.log("Siap: " + fs.readdirSync(OUT).length + " fail dalam apps-script/web/");
