/*
 * HINEX CAMP 2027 — DATA LAMAN
 * ------------------------------------------------------------------
 * Semua maklumat acara diisi DI SINI SAHAJA. Nilai `null` atau senarai
 * kosong akan dipaparkan sebagai "Akan diumumkan" di laman.
 * JANGAN letak maklumat yang belum disahkan oleh penganjur.
 * Buka laman dengan ?semak=1 untuk melihat senarai medan yang belum diisi.
 */
window.HINEX = {
  // ---------- Identiti ----------
  singkatan: "HINEX CAMP 2027",
  // Sumber: Kertas Kerja HINEX CAMP Ke-XV KSM 2027 (Umum), Bil. 70 – D22/2026 (pautan.kertasKerja)
  namaProgram: "HINEX CAMP KE-XV KELANASISWA MALAYSIA @ADTEC JTM KAMPUS KUALA LUMPUR 2027",
  namaPenuh: "Higher Institution Expedition Camp",
  edisi: "HINEX CAMP Ke-XV",              // cth. "Edisi ke-1" — jika ini bukan edisi pertama
  tema: "Jom Teamwork, Together",
  penganjur: "Kelanasiswa Malaysia ADTEC Kuala Lumpur",
  penganjurBersama: ["Kelanasiswa Malaysia ADTEC Kuala Lumpur", "ADTEC JTM Kampus Kuala Lumpur", "PPM Negeri Kelanasiswa Malaysia"],
  logo: "../assets/img/logo-hinex-camp-xv-2027.jpg",               // laluan fail logo, cth. "assets/img/logo-hinex2027.png"

  // ---------- Tarikh & tempat ----------
  tarikhMula: "2027-04-22",   // Khamis
  tarikhTamat: "2027-04-25",  // Ahad
  tarikhTutupDaftar: null,  // format "2027-MM-DD"
  lokasi: "ADTEC JTM Kampus Kuala Lumpur dan sekitarnya",             // nama tapak perkhemahan / kawasan ekspedisi
  negeri: "Wilayah Persekutuan Kuala Lumpur",
  petaEmbed: "https://maps.google.com/maps?q=ADTEC%20JTM%20Kampus%20Kuala%20Lumpur&output=embed", // URL "embed" Google Maps

  // ---------- Peserta & yuran ----------
  sasaranPeserta: 360,       // 60 kontinjen × 6 orang (1 pemimpin + 5 kelana)
  kelayakan: [],            // ["Ahli Kelanasiswa berdaftar di IPT", ...]
  yuran: [
    { kategori: "Peserta dalam negara", amaun: "RM150 / pax", nota: "Meliputi kit peserta, makan minum, sijil dan sebagainya" },
    { kategori: "Peserta luar negara", amaun: "Belum dimuktamadkan", nota: "" },
  ],

  // ---------- Pautan (Google Form dsb.) ----------
  pautan: {
    daftarMinat: "https://forms.gle/iNqnnN5RkwiMzfnW7",   // Tinjauan Jangkaan Penyertaan (butiran dalam `tinjauan` di bawah)
    pendaftaranKontinjen: null,
    pendaftaranPeserta: null,
    sukarelawan: null,        // permohonan urus setia / sukarelawan
    semakStatus: null,
    kitInformasi: null,       // PDF kit informasi / surat edaran
    kertasKerja: "https://docs.google.com/document/d/1KF_i8mwdEdu8kAWMdGQhQXcCWQO3otm3R5aiPh-aLjs/view",   // Kertas Kerja HINEX CAMP Ke-XV (Umum)
    maklumBalas: null,
  },

  // ---------- Tinjauan Jangkaan Penyertaan (Google Form) ----------
  // `medan` ialah ID entry soalan dalam Google Form, digunakan untuk mengisi borang secara automatik.
  // `daerah` mesti SAMA TEPAT dengan pilihan "Daerah KSM" dalam borang. Jika borang diubah, kemas kini di sini.
  // Tetapkan `tinjauan: null` dan `daftarMinat: null` untuk menutup bahagian ini.
  tinjauan: {
    pautanKongsi: "https://www.adtecklrovers.my/hinex2027/tinjauan",   // halaman tinjauan untuk dikongsi kepada PIC
    borang: "https://docs.google.com/forms/d/e/1FAIpQLSff_9b65DRQbdllk_3GrVSc32avi18e7zxA9Bz_xMhvtewkJg/viewform",
    medan: { daerah: "entry.198544715", pemimpin: "entry.1928330956", ahli: "entry.625286103" },
    daerah: ["UniMAP", "KUIPs", "PTSS", "UUM", "POLIMAS", "UniSHAMS", "PTSB", "PBU", "USM", "UiTM TAPAH", "PSAS", "UPSI", "UIAM GOMBAK", "UTM KL", "UM", "PSA", "PBS", "ADTEC KUALA LUMPUR", "UPM SERDANG", "UKM", "UIS", "INTI IU", "KKTM REMBAU", "PPD", "PMM", "UTHM", "PTSN", "UTM JB", "PMS", "UIAM KUANTAN", "POLISAS", "TATiUC", "KKTM KEMAMAN", "UMT", "UniSZA GONG BADAK", "UniSZA BESUT", "UiTM MACHANG", "PKB", "UMK", "PMU"],
  },

  // ---------- Hubungan ----------
  emel: "adtecklrovers@gmail.com",
  telefon: [{ nama: "Dr Fen (Pegawai Perhubungan)", no: "6019-353 8585" }],   // [{ nama: "Urus Setia", no: "01x-xxxxxxx" }]
  pegawaiPerhubungan: "Dr Fen",
  alamat: ["Bahagian Pengurusan Pelajar", "ADTEC JTM KL", "Jalan Kuchai Lama", "58200 Kuala Lumpur"],
  whatsapp: "60193538585",  // nombor WhatsApp (format antarabangsa, tanpa + atau sengkang)
  whatsappTeks: "Salam, saya ingin bertanya tentang HINEX CAMP 2027",
  // URL Web App Apps Script untuk borang aduan & maklum balas (dihantar ke e-mel di atas)
  backend: "https://script.google.com/macros/s/AKfycbxyFrYod7Zf-ed-w4HoevAYWAtC5ea1ZCJk5rO0hU7udqhhJy95lVRmbhz5JUwMHq498A/exec",
  mediaSosial: [],          // [{ nama: "Instagram", url: "https://..." }]

  // ---------- Siaran rasmi / pengumuman ----------
  // [{ tarikh: "2027-01-15", tajuk: "", ringkasan: "", pautan: "" }]
  pengumuman: [],

  // ---------- Program ----------
  // Jadual harian: [{ hari: "Hari 1", tarikh: "2027-..", slot: [{ masa: "0800", acara: "" }] }]
  jadual: [],

  // Modul ekspedisi/aktiviti — senarai cadangan; tandakan `sah: true` bila disahkan penganjur.
  modul: [
    { ico: "🗣️", nama: "Youth Forum", sah: true, ket: ["Melibatkan peserta dalam dan luar negara secara hibrid"] },
    { ico: "🛠️", nama: "Kemahiran Teknologi \"Berani Mencuba\" & Pameran", sah: true, ket: ["Melibatkan 7 kursus dalam ADTEC JTM Kampus KL dan termasuk kursus pengendalian drone", "Melibatkan agensi kerajaan berkaitan"] },
    { ico: "🏛️", nama: "Town Hall: Santai Bersama Kepimpinan Pengakap Malaysia \"Jom Teamwork Together\"", sah: true, ket: ["Bicara bersama Tokoh Kepimpinan PPM, KSM, Belia & Alumni KSM", "Dari luar negara secara hibrid"] },
    { ico: "🧭", nama: "XPDC Siswa \"Jom Teamwork Together\"", sah: true, ket: ["Peserta akan dipecahkan kepada kumpulan pelbagai IPT", "Peserta dapat menghayati dan mencintai alam dan kemahiran melalui ekspedisi ini dengan aktiviti 'kempen alam sekitar, Pengakap & TVET' seperti mempromosi kepada orang awam di sepanjang perjalanan"] },
    { ico: "🤝", nama: "Bakti Siswa \"Jom Teamwork Together\"", sah: true, ket: ["Peserta akan dipecahkan kepada kumpulan pelbagai IPT", "Peserta akan menjalankan aktiviti persahabatan dan aktiviti khidmat bakti kepada komuniti setempat"] },
    { ico: "🍲", nama: "Juadah Silang Budaya \"Jom Teamwork Together\"", sah: true, ket: ["Peserta akan dipecahkan kepada kumpulan pelbagai IPT", "Peserta akan menyediakan juadah ringan berdasarkan tema budaya negeri yang dipilih"] },
    { ico: "🎭", nama: "Malam Pengakap \"Silang Budaya\"", sah: true, ket: ["Terbuka kepada kontinjen yang ingin mengambil bahagian persembahan kebudayaan dari negeri/negara masing-masing", "Dari luar negara secara hibrid"] },
  ],

  // ---------- Organisasi ----------
  // [{ jawatan: "Pengarah Program", nama: "" }]
  jawatankuasa: [],

  // ---------- Penaja ----------
  // [{ nama: "", peringkat: "Platinum|Emas|Perak|Rakan", logo: "", url: "" }]
  penaja: [],

  // ---------- Media ----------
  buletin: [],              // [{ bil: 1, tajuk: "", tarikh: "", pautan: "" }]
  video: [{ tajuk: "Lagu Tema HINEX CAMP XV: Jom Teamwork, Together", youtubeId: "jEJBTTWS1s8" }],                // [{ tajuk: "", youtubeId: "" }]
  galeri: [],               // [{ src: "assets/img/...", alt: "" }]

  // ---------- Soalan lazim ----------
  // Soalan sahaja disediakan; jawapan `null` dipaparkan sebagai "Jawapan akan dikemas kini".
  faq: [
    { s: "Siapakah yang layak menyertai HINEX CAMP 2027?", j: "Sasaran penyertaan ialah 60 kontinjen dari pelbagai daerah KSM dan kumpulan kelana. Setiap kontinjen terdiri daripada 6 orang (1 pemimpin + 5 kelana)." },
    { s: "Bilakah tarikh tutup pendaftaran?", j: null },
    { s: "Berapakah yuran penyertaan dan apa yang termasuk?", j: "RM150.00 seorang, meliputi kit peserta, makan minum, sijil dan sebagainya. Yuran peserta luar negara belum dimuktamadkan." },
    { s: "Bagaimanakah cara membuat pendaftaran secara berkumpulan (kontinjen)?", j: null },
    { s: "Adakah pengangkutan ke tapak disediakan?", j: null },
    { s: "Apakah barang yang wajib dibawa?", j: null },
    { s: "Adakah peserta perlu mempunyai insurans?", j: null },
    { s: "Bolehkah pelawat harian hadir?", j: null },
    { s: "Siapakah yang perlu dihubungi jika ada pertanyaan?", j: "Hubungi pegawai perhubungan, Dr Fen, di talian 6019-353 8585 atau e-mel adtecklrovers@gmail.com. Alamat: Bahagian Pengurusan Pelajar, ADTEC JTM KL, Jalan Kuchai Lama, 58200 Kuala Lumpur." },
  ],
};
