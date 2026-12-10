/*
 * HINEX 2027 — DATA LAMAN
 * ------------------------------------------------------------------
 * Semua maklumat acara diisi DI SINI SAHAJA. Nilai `null` atau senarai
 * kosong akan dipaparkan sebagai "Akan diumumkan" di laman.
 * JANGAN letak maklumat yang belum disahkan oleh penganjur.
 * Buka laman dengan ?semak=1 untuk melihat senarai medan yang belum diisi.
 */
window.HINEX = {
  // ---------- Identiti ----------
  singkatan: "HINEX 2027",
  // [SAHKAN] Dua kembangan diberi; pilih satu yang rasmi.
  namaPenuh: "Higher Institutions National Expedition and Camping",
  namaPenuhAlt: "Higher Institutions National Exploration & Camping",
  edisi: null,              // cth. "Edisi ke-1" — jika ini bukan edisi pertama
  tema: null,               // tema / cogan kata rasmi
  penganjur: null,          // nama badan penganjur utama
  penganjurBersama: [],     // ["Nama organisasi", ...]
  logo: null,               // laluan fail logo, cth. "assets/img/logo-hinex2027.png"

  // ---------- Tarikh & tempat ----------
  tarikhMula: null,         // format "2027-MM-DD" — mengaktifkan kiraan detik
  tarikhTamat: null,        // format "2027-MM-DD"
  tarikhTutupDaftar: null,  // format "2027-MM-DD"
  lokasi: null,             // nama tapak perkhemahan / kawasan ekspedisi
  negeri: null,
  petaEmbed: null,          // URL "embed" Google Maps (pilihan)

  // ---------- Peserta & yuran ----------
  sasaranPeserta: null,     // nombor, cth. 500
  kelayakan: [],            // ["Ahli Kelanasiswa berdaftar di IPT", ...]
  yuran: [],                // [{ kategori: "Peserta", amaun: "RM —", nota: "" }]

  // ---------- Pautan (Google Form dsb.) ----------
  pautan: {
    daftarMinat: null,
    pendaftaranKontinjen: null,
    pendaftaranPeserta: null,
    sukarelawan: null,        // permohonan urus setia / sukarelawan
    semakStatus: null,
    kitInformasi: null,       // PDF kit informasi / surat edaran
    maklumBalas: null,
  },

  // ---------- Hubungan ----------
  emel: null,
  telefon: [],              // [{ nama: "Urus Setia", no: "01x-xxxxxxx" }]
  mediaSosial: [],          // [{ nama: "Instagram", url: "https://..." }]

  // ---------- Siaran rasmi / pengumuman ----------
  // [{ tarikh: "2027-01-15", tajuk: "", ringkasan: "", pautan: "" }]
  pengumuman: [],

  // ---------- Program ----------
  // Jadual harian: [{ hari: "Hari 1", tarikh: "2027-..", slot: [{ masa: "0800", acara: "" }] }]
  jadual: [],

  // Modul ekspedisi/aktiviti — senarai cadangan; tandakan `sah: true` bila disahkan penganjur.
  modul: [
    { ico: "🧭", nama: "Navigasi & Orienteering", sah: false },
    { ico: "⛰️", nama: "Ekspedisi Mendaki", sah: false },
    { ico: "🏕️", nama: "Perkhemahan & Kemahiran Hutan", sah: false },
    { ico: "🛶", nama: "Aktiviti Air", sah: false },
    { ico: "🩹", nama: "Pertolongan Cemas", sah: false },
    { ico: "🔥", nama: "Unggun Api & Persembahan", sah: false },
    { ico: "🤝", nama: "Khidmat Masyarakat", sah: false },
    { ico: "🌿", nama: "Kelestarian Alam", sah: false },
  ],

  // ---------- Organisasi ----------
  // [{ jawatan: "Pengarah Program", nama: "" }]
  jawatankuasa: [],

  // ---------- Penaja ----------
  // [{ nama: "", peringkat: "Platinum|Emas|Perak|Rakan", logo: "", url: "" }]
  penaja: [],

  // ---------- Media ----------
  buletin: [],              // [{ bil: 1, tajuk: "", tarikh: "", pautan: "" }]
  video: [],                // [{ tajuk: "", youtubeId: "" }]
  galeri: [],               // [{ src: "assets/img/...", alt: "" }]

  // ---------- Soalan lazim ----------
  // Soalan sahaja disediakan; jawapan `null` dipaparkan sebagai "Jawapan akan dikemas kini".
  faq: [
    { s: "Siapakah yang layak menyertai HINEX 2027?", j: null },
    { s: "Bilakah tarikh tutup pendaftaran?", j: null },
    { s: "Berapakah yuran penyertaan dan apa yang termasuk?", j: null },
    { s: "Bagaimanakah cara membuat pendaftaran secara berkumpulan (kontinjen)?", j: null },
    { s: "Adakah pengangkutan ke tapak disediakan?", j: null },
    { s: "Apakah barang yang wajib dibawa?", j: null },
    { s: "Adakah peserta perlu mempunyai insurans?", j: null },
    { s: "Bolehkah pelawat harian hadir?", j: null },
    { s: "Siapakah yang perlu dihubungi jika ada pertanyaan?", j: null },
  ],
};
