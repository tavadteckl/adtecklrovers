/* Penyesuai untuk laman yang dihidangkan oleh Apps Script (HtmlService).
   - Pautan dalaman (hinex2027/, admin.html, ./) ditukar kepada URL Web App ?page=…
   - Semua pautan http(s) dibuka di tetingkap atas (_top), bukan dalam iframe Apps Script
   - Tab semasa disalin ke URL atas (#tab) supaya boleh dikongsi, dan dibaca semula semasa dibuka */
(function () {
  "use strict";
  var E = window.ROVERS_ENV || {};
  var base = E.base || "";
  var gs = window.google && google.script;

  var dibenam = false;
  try { dibenam = window.parent !== window.top; } catch (err) { dibenam = true; }

  function map(h) {
    if (!h || /^(#|mailto:|tel:|javascript:|https?:)/i.test(h)) return null;
    var parts = h.split("#");
    var path = parts[0].split("?");
    var p = path[0].replace(/^(\.\.?\/)+/, "").replace(/\/?index\.html$/i, "").replace(/\/$/, "");
    var hash = parts[1] ? "#" + parts[1] : "";
    var tinjauan = /(^|&)tinjauan(=|&|$)/.test(path[1] || "") || hash === "#tinjauan";
    var muat = /(^|&)muat-?turun(=|&|$)/.test(path[1] || "");
    /* Dalam Google Sites: buka halaman Sites yang sepadan (hinex2027, hinex2027/tinjauan, index) */
    if (dibenam && E.sites) {
      if (/^hinex2027$/i.test(p)) return E.sites + "/hinex2027" + (tinjauan ? "/tinjauan" : muat ? "/muat-turun" : "");
      if ((p === "" || p === "..") && !hash) return E.sites + "/";
    }
    if (/^hinex2027$/i.test(p)) return base + "?page=" + (tinjauan ? "tinjauan" : muat ? "muatturun" : "hinex") + (tinjauan || muat ? "" : hash);
    if (/^admin(\.html)?$/i.test(p)) return base + "?page=admin";
    if (p === "" || p === "..") return base + hash;
    return null;
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var u = map(a.getAttribute("href"));
    if (u) a.setAttribute("href", u);
    var ke = a.getAttribute("href");
    /* Dibenam (Google Sites): buka tab baharu, kerana Google Sites menyekat navigasi tetingkap atas */
    if (/^https?:/i.test(ke) && !a.getAttribute("target")) a.setAttribute("target", dibenam ? "_blank" : "_top");
  }, true);

  var push = history.pushState;
  history.pushState = function (s, t, u) {
    try { push.apply(history, arguments); } catch (err) { /* abaikan dalam sandbox */ }
    try {
      if (gs && gs.history && typeof u === "string" && u.charAt(0) === "#") {
        gs.history.push(null, E.page && E.page !== "index" ? { page: E.page } : {}, u.slice(1));
      }
    } catch (err) { /* abaikan */ }
  };

  function bukaTab(id) {
    if (id === "tinjauan" && window.bukaTinjauan) return window.bukaTinjauan();
    var b = id && document.querySelector('[role="tab"][data-tab="' + id + '"]');
    if (b && b.getAttribute("aria-selected") !== "true") b.click();
  }
  window.addEventListener("load", function () {
    if (gs && gs.url) gs.url.getLocation(function (loc) {
      bukaTab(loc.hash || (loc.parameter && loc.parameter.tab));
    });
    if (gs && gs.history) gs.history.setChangeHandler(function (ev) { bukaTab(ev.location && ev.location.hash); });
  });
})();
