/* Pilihan bahasa: Bahasa Melayu (asal) / English.
   Teks dalam HTML ialah Bahasa Melayu; fail ini menterjemah nod teks dan atribut
   yang sepadan dengan kamus EN di bawah, termasuk kandungan yang dijana oleh app.js.
   Nama khas, nama orang dan tajuk dokumen tidak diterjemah. Pilihan disimpan dalam localStorage. */
(() => {
  "use strict";
  const EN = {
"Senarai Aktiviti": "Activity List",
"Tiada aktiviti untuk dipaparkan.": "No activities to show.",
"Tahun aktiviti": "Activity year",
"Kategori aktiviti": "Activity category",
"Semua kategori": "All categories",
"Cari dalam senarai aktiviti": "Search the activity list",
"Cari nama, tempat, penganjur…": "Search name, venue, organiser…",
"Latihan": "Training",
"Mesyuarat": "Meeting",
"Daerah": "District",
"Negeri": "State",
"Kebangsaan": "National",
"Antarabangsa": "International",
"Akan datang": "Upcoming",
"Sedang berlangsung": "Ongoing",
"Anjuran": "Organised by",
"Kerjasama": "In collaboration with",
"Penglibatan": "Participation",
"Kelana": "Rovers",
"Pemimpin": "Leaders",
"Jurulatih": "Trainers",
"Luar": "External",
"Tetamu": "Guests",
"Tunjuk lagi": "Show more",
"Langkau ke kandungan": "Skip to content",
"Kelanasiswa Malaysia · Persekutuan Pengakap Malaysia · Reg. M-017": "Kelanasiswa Malaysia · Scouts Association of Malaysia · Reg. M-017",
"HINEX CAMP 2027": "HINEX CAMP 2027",
"Cari dalam laman": "Search the site",
"Menu": "Menu",
"Utama": "Home",
"Aktiviti": "Activities",
"Organisasi": "Organisation",
"Acara": "Events",
"Mengenai": "About",
"Galeri": "Gallery",
"Sertai & Hubungi": "Join & Contact",
"Siapa Kami": "Who We Are",
"Mengenai Kami": "About Us",
"Apa Kami Buat": "What We Do",
"Acara & Takwim": "Events & Calendar",
"Galeri Aktiviti Lepas": "Past Activities Gallery",
"Sumber": "Resources",
"Takwim": "Calendar",
"Admin": "Admin",
"Pengakap Malaysia": "Scouts Malaysia",
"Pengakap Kelana": "Rover Scouts",
"Latihan Manikayu": "Wood Badge Training",
"Dokumen PPM": "PPM Documents",
"Borang PPM": "PPM Forms",
"Berita & Sertai": "News & Join",
"Berita PPM": "PPM News",
"Berita KSM": "KSM News",
"Bertindak sekarang": "Act now",
"Jom Join ADTEC KL Rovers": "Join ADTEC KL Rovers",
"Isi borang pendaftaran ahli →": "Fill in the membership form →",
"Kelanasiswa Malaysia · ADTEC JTM Kampus Kuala Lumpur": "Kelanasiswa Malaysia · ADTEC JTM Kuala Lumpur Campus",
"Kami menawarkan aktiviti yang mencabar & menyeronokkan untuk belia masa kini.": "We offer challenging & fun activities for today's youth.",
"Daftar Ahli": "Register as Member",
"Terokai Aktiviti": "Explore Activities",
"Sukan Ekstrem": "Extreme Sports",
"Lawatan Muhibah": "Goodwill Visits",
"18 jenis aktiviti": "18 activity types",
"Majlis Pengakap Daerah": "District Scout Council",
"Perancangan aktiviti": "Activity planning",
"Slaid & bahan PdP": "Slides & learning materials",
"Gambar & poster": "Photos & posters",
"SERTAI": "JOIN",
"Borang keahlian": "Membership form",
"Ditubuhkan 24 Februari": "Founded 24 February",
"Tahun berkhidmat": "Years of service",
"Jenis aktiviti": "Activity types",
"Barisan Majlis Pengakap Daerah": "District Scout Council members",
"Acara Akan Datang": "Upcoming Event",
"Higher Institution Expedition Camp. Maklumat program, pendaftaran dan soalan lazim.": "Higher Institution Expedition Camp. Programme details, registration and FAQ.",
"Lawati laman HINEX": "Visit the HINEX site",
"Tanya Kay-El": "Ask Kay-El",
"Hai, saya Kay-El! Jom jelajah laman HINEX CAMP 2027 bersama saya.": "Hi, I'm Kay-El! Come and explore the HINEX CAMP 2027 site with me.",
"Kuiz 30 saat": "30-second quiz",
"Apa": "What's your",
"vibe Rovers": "Rovers vibe",
"anda?": "?",
"Jawab 3 soalan ringkas dan kami cadangkan aktiviti ADTEC KL Rovers yang paling kena dengan jiwa anda.": "Answer 3 quick questions and we'll suggest the ADTEC KL Rovers activity that suits you best.",
"Hujung minggu ideal anda?": "Your ideal weekend?",
"Daki bukit, kejar sunrise": "Climb hills, chase sunrises",
"Main air & redah jeram": "Water play & rapids",
"Game, gajet & tech": "Games, gadgets & tech",
"Bantu komuniti": "Help the community",
"Level adrenalin anda?": "Your adrenaline level?",
"Chill je": "Just chill",
"Sederhana, boleh cuba": "Moderate, willing to try",
"MAX! Bagi yang paling mencabar": "MAX! Give me the toughest",
"Anda jenis yang mana dalam squad?": "What are you like in a squad?",
"Solo explorer": "Solo explorer",
"Geng ramai-ramai": "Big group vibes",
"Ketua yang plan semua": "The leader who plans it all",
"Vibe anda": "Your vibe",
"Penjelajah Puncak": "Summit Explorer",
"Hero Jeram": "Rapids Hero",
"Tech Rover": "Tech Rover",
"Wira Komuniti": "Community Hero",
"Aktiviti paling ngam:": "Best-match activity:",
"Cuba juga": "Also try",
"Tandakan minat ✓": "Mark interest ✓",
"Cuba lagi": "Try again",
"Hebahan Terkini": "Latest Announcements",
"Pengumuman & aktiviti": "Announcements & activities",
"Semua hebahan →": "All announcements →",
"Sejak 2004 · M-017": "Since 2004 · M-017",
"Moto Kami": "Our Motto",
"“Berkhidmat untuk Negara melalui Kepengakapan.”": "“Serving the Nation through Scouting.”",
"Kelanasiswa Pemangkin Kelestarian Negara": "Kelanasiswa: Catalyst for National Sustainability",
"Kelanasiswa Malaysia ADTEC KL ditubuhkan pada 24 Februari 2004 (No. Pendaftaran M-017) dan bernaung di bawah Majlis Pengakap Daerah ADTEC JTM Kampus Kuala Lumpur.": "Kelanasiswa Malaysia ADTEC KL was founded on 24 February 2004 (Registration No. M-017) under the District Scout Council of ADTEC JTM Kuala Lumpur Campus.",
"Eksplorasi Dunia Rovers": "Explore the Rovers World",
"Apa yang anda akan ceburi?": "What will you get into?",
"Pengembaraan, khidmat masyarakat dan kemahiran baharu dalam satu unit.": "Adventure, community service and new skills in one unit.",
"Aktiviti Lasak": "Outdoor Adventure",
"Hiking, rafting, wall climbing, ATV dan banyak lagi.": "Hiking, rafting, wall climbing, ATV and much more.",
"Terokai →": "Explore →",
"Perkhemahan, rekreasi dan program akan datang.": "Camps, recreation and upcoming programmes.",
"Lihat acara →": "See events →",
"Kepimpinan": "Leadership",
"Barisan Majlis Pengakap Daerah ADTEC KL.": "ADTEC KL District Scout Council members.",
"Kenali →": "Meet them →",
"Sertai Kami": "Join Us",
"Daftar ahli dan ikuti berita PPM serta KSM.": "Register as a member and follow PPM and KSM news.",
"Sertai →": "Join →",
"Sorotan & Pencapaian": "Highlights & Achievements",
"Kenangan bersama ADTEC KL Rovers": "Memories with ADTEC KL Rovers",
"Lihat semua di Galeri →": "See all in the Gallery →",
"Program": "Programme",
"Pencapaian": "Achievement",
"Anugerah": "Award",
"Tonton & Baca": "Watch & Read",
"Video & pembentangan": "Videos & presentations",
"Aktiviti Kelanasiswa": "Kelanasiswa Activities",
"Aktiviti yang mencabar & menyeronokkan untuk belia masa kini. Klik kad untuk menandakan aktiviti yang anda minati.": "Challenging & fun activities for today's youth. Click a card to mark the activities you are interested in.",
"Cari aktiviti": "Search activities",
"aktiviti ditanda ·": "activities marked ·",
"Kosongkan": "Clear",
"Tiada aktiviti sepadan dengan carian anda.": "No activities match your search.",
"Berminat dengan": "Interested in",
"? Daftar sebagai ahli dan sertai kami.": "? Register as a member and join us.",
"Barisan kepimpinan Kelanasiswa Malaysia ADTEC KL.": "Leadership of Kelanasiswa Malaysia ADTEC KL.",
"Kepimpinan Utama": "Main Leadership",
"Pesuruhjaya & Penolong": "Commissioners & Assistants",
"Ahli Majlis": "Council Members",
"Yang Dipertua": "President",
"Pengarah ADTEC JTM Kampus KL": "Director, ADTEC JTM KL Campus",
"Pengerusi": "Chairman",
"Timbalan Pengarah Latihan": "Deputy Director (Training)",
"Timbalan Pengerusi": "Deputy Chairman",
"Timbalan Pengarah Operasi": "Deputy Director (Operations)",
"Naib Pengerusi": "Vice Chairman",
"Setiausaha Kehormat": "Honorary Secretary",
"Bendahari Kehormat": "Honorary Treasurer",
"Pesuruhjaya Pengakap Daerah": "District Scout Commissioner",
"Penolong Pesuruhjaya Pengakap Daerah": "Assistant District Scout Commissioner",
"Ahli Majlis Pengakap Daerah": "District Scout Council Member",
"Cari nama ahli majlis": "Search council member names",
"Ikuti perancangan aktiviti dan acara terkini unit.": "Follow the unit's activity plans and latest events.",
"Akan Datang": "Upcoming",
"Aktiviti Lepas": "Past Activities",
"Rekod aktiviti tahun 2025.": "Activity records for 2025.",
"Lihat Galeri Aktiviti Lepas →": "View Past Activities Gallery →",
"Cari program dalam takwim": "Search programmes in the calendar",
"✓ Selesai": "✓ Done",
"? Belum pasti": "? To be confirmed",
"*Tertakluk kepada pindaan dari semasa ke semasa.": "*Subject to change from time to time.",
"Januari 2026": "January 2026",
"Februari 2026": "February 2026",
"Mac 2026": "March 2026",
"April 2026": "April 2026",
"Mei 2026": "May 2026",
"Jun 2026": "June 2026",
"Julai 2026": "July 2026",
"Ogos 2026": "August 2026",
"September 2026": "September 2026",
"Oktober 2026": "October 2026",
"November 2026": "November 2026",
"Disember 2026": "December 2026",
"Promosi & Pendaftaran 2.0": "Promotion & Registration 2.0",
"Promosi & Pendaftaran 3.0": "Promotion & Registration 3.0",
"Bengkel Pengurusan Acara & ARPRM 2.0": "Event Management & ARPRM Workshop 2.0",
"Bengkel Pengurusan Acara & ARPRM 3.0": "Event Management & ARPRM Workshop 3.0",
"Butiran": "Details",
"Promosi & Pendaftaran Keahlian Pelajar Sem 1": "Promotion & membership registration for Sem 1 students",
"Bengkel untuk Kelana K01 & K02": "Workshop for Rovers K01 & K02",
"Bengkel untuk Kelana K02 & K03": "Workshop for Rovers K02 & K03",
"Perkhemahan untuk Kelana & Pemimpin": "Camp for Rovers & Leaders",
"Penjelajahan Lasak ARPRM Gangsa": "ARPRM Bronze Adventurous Journey",
"Penjelajahan Lasak ARPRM Gangsa & Perak": "ARPRM Bronze & Silver Adventurous Journey",
"Mesy Agung Majlis Pengakap Daerah 1.0": "District Scout Council AGM 1.0",
"CSR: Prihatin 1.0": "CSR: Prihatin (Caring) 1.0",
"Program Bubur Lambuk": "Bubur Lambuk Programme",
"Mesyuarat Agung Pemimpin": "Leaders' General Meeting",
"Berbuka puasa bersama anak-anak yatim/asnaf": "Breaking fast with orphans/asnaf children",
"Edaran bubur lambuk": "Bubur lambuk distribution",
"CSR: Kempen Alam Sekitar 1.0": "CSR: Environmental Campaign 1.0",
"Mesy EXCO Majlis Pengakap Daerah 1.0": "District Scout Council EXCO Meeting 1.0",
"Mesy EXCO Majlis Pengakap Daerah 2.0": "District Scout Council EXCO Meeting 2.0",
"Majlis Makan Malam Amal Negeri KSM": "KSM State Charity Dinner",
"Mesyuarat Pemimpin": "Leaders' Meeting",
"Untuk dana HINEX CAMP PPM Negeri KSM Ke-XV 2027": "For the 15th HINEX CAMP PPM Negeri KSM 2027 fund",
"Lesen & Leisure @Pulau Tioman/Pulau Redang": "Licence & Leisure @Tioman Island/Redang Island",
"Petugas": "Crew",
"Penjaja - Lencana Keusahawanan bagi dana HINEX CAMP Ke-XV 2027": "Vendors - Entrepreneurship Badge for the 15th HINEX CAMP 2027 fund",
"Lawatan Sambil Belajar 2.0": "Study Visit 2.0",
"Kursus DSD terbuka": "Open DSD course",
"Bulan ini": "This month",
"Tiada program sepadan dengan carian.": "No programmes match your search.",
"Kalendar ADTEC KL Rovers": "ADTEC KL Rovers Calendar",
"Buka kalendar penuh →": "Open full calendar →",
"Kelanasiswa Malaysia ADTEC KL, unit di bawah Persekutuan Pengakap Malaysia.": "Kelanasiswa Malaysia ADTEC KL, a unit under the Scouts Association of Malaysia.",
"Fakta Unit": "Unit Facts",
"Nama": "Name",
"Ditubuhkan": "Founded",
"24 Februari 2004": "24 February 2004",
"No. Pendaftaran": "Registration No.",
"Institusi": "Institution",
"ADTEC JTM Kampus Kuala Lumpur": "ADTEC JTM Kuala Lumpur Campus",
"Moto": "Motto",
"Berkhidmat untuk Negara melalui Kepengakapan · Kelanasiswa Pemangkin Kelestarian Negara": "Serving the Nation through Scouting · Kelanasiswa: Catalyst for National Sustainability",
"Sejarah": "History",
"Unit Kelanasiswa ADTEC KL ditubuhkan (No. Pendaftaran M-017).": "The Kelanasiswa ADTEC KL unit was founded (Registration No. M-017).",
"Kini": "Today",
"Teks sejarah penuh akan dikemas kini oleh unit.": "The full history will be updated by the unit.",
"Rangkaian Kepengakapan": "Scouting Network",
"Lambang Rasmi": "Official Emblems",
"Lambang Persekutuan Pengakap Malaysia, Pengakap Laut dan Pengakap Udara. Sumber:": "Emblems of the Scouts Association of Malaysia, Sea Scouts and Air Scouts. Source:",
"dan": "and",
"laman ADTEC KL Rovers": "ADTEC KL Rovers site",
"Persekutuan Pengakap Malaysia": "Scouts Association of Malaysia",
"Pengakap Laut": "Sea Scouts",
"Pengakap Udara": "Air Scouts",
"Semua gambar aktiviti lepas unit.": "All photos of the unit's past activities.",
"Semua": "All",
"Poster Program": "Programme Posters",
"Lencana": "Badges",
"Lawatan": "Visits",
"Memanah": "Archery",
"Program Derma Darah Sesi 2/2026 (Sumber: Laman Rasmi ADTEC JTM Kuala Lumpur)": "Blood Donation Programme Session 2/2026 (Source: ADTEC JTM Kuala Lumpur official website)",
"Selamat Menyambut Tahun Baharu 2026": "Happy New Year 2026",
"Kursus Kepimpinan Manikayu Peringkat Pengenalan": "Wood Badge Leadership Course, Introductory Level",
"Program Eksplorasi Alam & Penjelajahan Lasak · 15 Nov 2025": "Nature Exploration & Adventurous Journey Programme · 15 Nov 2025",
"JOTA-JOTI · 17–19 Oktober 2025": "JOTA-JOTI · 17–19 October 2025",
"Asas Pengendalian Dron": "Drone Handling Basics",
"Bengkel Pengurusan Acara": "Event Management Workshop",
"Mini Karnival Esports · 14 Ogos 2025": "Mini Esports Carnival · 14 August 2025",
"Program Memasak & Agihan Bubur Lambuk 1447H/2026": "Bubur Lambuk Cooking & Distribution Programme 1447H/2026",
"Lencana Nakhoda Kelas I": "Nakhoda Badge Class I",
"Lencana Nakhoda Kelas II": "Nakhoda Badge Class II",
"PdP Kelanasiswa Malaysia": "Kelanasiswa Malaysia Teaching & Learning (PdP)",
"Platform Pengajaran dan Pembelajaran yang seragam untuk semua Pemimpin, Jurulatih dan Ahli Pengakap Kelana.": "A standardised Teaching and Learning platform for all Rover Scout Leaders, Trainers and Members.",
"Pengenalan": "Introduction",
"PdP Kelanasiswa Malaysia adalah satu platform Pengajaran dan Pembelajaran yang seragam untuk semua Pemimpin, Jurulatih dan Ahli Pengakap Kelana bagi Negeri Kelanasiswa Malaysia (KSM) khususnya dan dalam serta luar Persekutuan Pengakap Malaysia (PPM) amnya.": "PdP Kelanasiswa Malaysia is a standardised Teaching and Learning platform for all Rover Scout Leaders, Trainers and Members, specifically for the Kelanasiswa Malaysia (KSM) State and, more broadly, within and beyond the Scouts Association of Malaysia (PPM).",
"Mengenai kami": "About us",
"Pasukan Latihan Negeri, PPM Negeri Kelanasiswa Malaysia berusaha untuk menyeragamkan PdP bagi input, proses dan output yang sama (minimum) di seluruh negara (Negeri KSM) berdasarkan Skim Latihan Pengakap Kelana. Justeru itu, PdP ini disesuaikan (mapping) dengan silibus Kokurikulum Berkredit (KKB) atau aktiviti Persatuan/Kelab Kelanasiswa di setiap Institusi Pengajian Tinggi Malaysia (IPTM).": "The State Training Team of PPM Negeri Kelanasiswa Malaysia works to standardise PdP so that inputs, processes and outputs are the same (at minimum) nationwide (KSM State), based on the Rover Scout Training Scheme. The PdP is therefore mapped to the Credit-Bearing Co-curriculum (KKB) syllabus or the Kelanasiswa Society/Club activities at every Malaysian Higher Education Institution (IPTM).",
"Slide PdP": "PdP Slides",
"Lain-Lain": "Others",
"Pautan Pantas": "Quick Links",
"Buka skrin penuh ↗": "Open full screen ↗",
"Tutup ✕": "Close ✕",
"Buka borang →": "Open form →",
"Lihat slaid →": "View slides →",
"Sumber:": "Source:",
"oleh Pasukan Latihan Negeri PPM Negeri Kelanasiswa Malaysia.": "by the State Training Team, PPM Negeri Kelanasiswa Malaysia.",
"Sertai & Hubungi Kami": "Join & Contact Us",
"Semua pautan penting unit dalam satu tempat.": "All the unit's important links in one place.",
"Jadi ahli ADTEC KL Rovers": "Become an ADTEC KL Rovers member",
"Isi borang pendaftaran ahli dan pihak unit akan menghubungi anda.": "Fill in the membership form and the unit will contact you.",
"Imbas untuk": "Scan to",
"Hubungi kami": "Contact us",
"Salin": "Copy",
"Dasar perlindungan ahli Persekutuan Pengakap Malaysia": "Member safeguarding policy of the Scouts Association of Malaysia",
"Skim unit Kelana, Pengakap Malaysia": "Rover unit scheme, Scouts Malaysia",
"E-Pendaftaran Keahlian": "Membership e-Registration",
"Sistem pendaftaran ahli PPM": "PPM membership registration system",
"Latihan pemimpin dewasa PPM": "PPM adult leader training",
"E-Pembelajaran (LMS)": "E-Learning (LMS)",
"Kursus dalam talian PPM": "PPM online courses",
"Facebook Persekutuan Pengakap Malaysia": "Scouts Association of Malaysia Facebook",
"Facebook Kelanasiswa Malaysia": "Kelanasiswa Malaysia Facebook",
"Bahan pengajaran & pembelajaran": "Teaching & learning materials",
"Perancangan aktiviti unit": "Unit activity planning",
"Laman Google Sites asal": "Original Google Sites page",
"Kalendar": "Calendar",
"Kalendar aktiviti ADTEC KL Rovers": "ADTEC KL Rovers activity calendar",
"Sedia untuk kembara seterusnya?": "Ready for your next adventure?",
"Jadi ahli ADTEC KL Rovers. Isi borang pendaftaran ahli dan pihak unit akan menghubungi anda.": "Become an ADTEC KL Rovers member. Fill in the membership form and the unit will contact you.",
"Hubungi Kami": "Contact Us",
"Ikuti kami": "Follow us",
"Berita terkini Pengakap Malaysia dan Kelanasiswa Malaysia": "Latest news from Scouts Malaysia and Kelanasiswa Malaysia",
"Emel": "Email",
"Cuba:": "Try:",
"takwim": "calendar",
"daftar": "register",
"Kelanasiswa Malaysia ADTEC KL. Ditubuhkan 24 Februari 2004, No. Pendaftaran M-017.": "Kelanasiswa Malaysia ADTEC KL. Founded 24 February 2004, Registration No. M-017.",
"Berkhidmat untuk Negara melalui Kepengakapan": "Serving the Nation through Scouting",
"Takwim PPM": "PPM Calendar",
"Lambang & Logotaip PPM": "PPM Emblems & Logotypes",
"Hubungi": "Contact",
"Bernaung di bawah: Persekutuan Pengakap Malaysia • Kelanasiswa Malaysia": "Under: Scouts Association of Malaysia • Kelanasiswa Malaysia",
"Lencana Penjelajah": "Explorer Badge",
"Lihat misi Lencana Penjelajah": "View the Explorer Badge mission",
"Misi: Terokai semua bahagian": "Mission: Explore every section",
"Buka setiap tab untuk kumpul lencana. Kumpul semua dan buka Lencana Penjelajah.": "Open each tab to collect badges. Collect them all to unlock the Explorer Badge.",
"🏅 Lencana Penjelajah dibuka!": "🏅 Explorer Badge unlocked!",
"Anda dah jelajah seluruh portal. Langkah seterusnya: sertai unit kami!": "You've explored the whole portal. Next step: join our unit!",
"Daftar Ahli sekarang →": "Register now →",
"Sertai": "Join",
"Bahagian": "Section",
"Hebahan": "Announcement",
"Pautan": "Link",
"Laman": "Site",
"Baca lanjut →": "Read more →",
"Disematkan": "Pinned",
"Tiada hebahan buat masa ini.": "No announcements at the moment.",
"Program Derma Darah Sesi 2/2026": "Blood Donation Programme Session 2/2026",
"Coming Soon! Butiran akan diumumkan.": "Coming Soon! Details will be announced.",
"Anjuran Kelanasiswa ADTEC JTM Kampus Kuala Lumpur dengan kerjasama Pusat Darah Negara, untuk menggalakkan budaya menderma darah serta menyemai semangat keprihatinan dan tanggungjawab sosial dalam kalangan warga ADTEC JTM. Jumaat, 27 November 2026, 10.00 pagi hingga 4.00 petang di Dewan Jubli Dato' Wan Seman, ADTEC JTM Kampus Kuala Lumpur. Sumber: Portal & Laman Rasmi ADTEC JTM Kampus Kuala Lumpur.": "Organised by Kelanasiswa ADTEC JTM Kuala Lumpur Campus in collaboration with the National Blood Centre, to promote a culture of blood donation and foster care and social responsibility among the ADTEC JTM community. Friday, 27 November 2026, 10.00 am to 4.00 pm at Dewan Jubli Dato' Wan Seman, ADTEC JTM Kuala Lumpur Campus. Source: ADTEC JTM Kuala Lumpur Campus official portal & website.",
"Data laman gagal dimuat. Sila muat semula halaman.": "Site data failed to load. Please reload the page.",
"Disalin!": "Copied!",
"Navigasi utama": "Main navigation",
"Bahagian laman": "Site sections",
"Daftar ahli ADTEC KL Rovers": "Register as an ADTEC KL Rovers member",
"Pilih gambar latar": "Choose background image",
"Logo ADTEC KL Rovers": "ADTEC KL Rovers logo",
"Lencana Kelanasiswa ADTEC KL Rovers": "ADTEC KL Rovers Kelanasiswa badge",
"Lencana Kelanasiswa": "Kelanasiswa badge",
"Sorotan sebelumnya": "Previous highlight",
"Sorotan seterusnya": "Next highlight",
"Sorotan dan pencapaian, skrol ke tepi": "Highlights and achievements, scroll sideways",
"Lihat pembentangan dan video": "View presentations and videos",
"Cari aktiviti… (cth: drone, diving)": "Search activities… (e.g. drone, diving)",
"Peringkat organisasi": "Organisation levels",
"Cari nama…": "Search names…",
"Ahli ADTEC KL Rovers dalam lawatan": "ADTEC KL Rovers members on a visit",
"Ahli ADTEC KL Rovers dalam aktiviti paintball": "ADTEC KL Rovers members playing paintball",
"Jenis acara": "Event type",
"Tahun takwim": "Calendar year",
"Cari program… (cth. PERKASA, Scuba)": "Search programmes… (e.g. PERKASA, Scuba)",
"Selesai": "Done",
"Belum pasti": "To be confirmed",
"Logo Pengakap Malaysia": "Scouts Malaysia logo",
"Logo Pengakap Laut": "Sea Scouts logo",
"Logo Pengakap Udara": "Air Scouts logo",
"Tapis album": "Filter albums",
"Bahagian PdP KSM": "PdP KSM sections",
"Slaid PdP KSM": "PdP KSM slides",
"Kod QR Daftar Ahli (bit.ly/ahliADTECKLROVERS)": "Membership registration QR code (bit.ly/ahliADTECKLROVERS)",
"Kod QR laman ADTEC KL Rovers (bit.ly/adtecklrovers)": "ADTEC KL Rovers site QR code (bit.ly/adtecklrovers)",
"Sertai dan ikuti kami": "Join and follow us",
"Cari aktiviti, hebahan, pautan… (cth: rafting, takwim)": "Search activities, announcements, links… (e.g. rafting, calendar)",
"Tutup carian": "Close search",
"Hasil carian": "Search results",
"Kembali ke atas": "Back to top",
"Tutup": "Close",
"Sebelum": "Previous",
"Seterusnya": "Next",
"Paparan gambar": "Image viewer",
"Pengakap Malaysia · Kelanasiswa Malaysia · ADTEC Kuala Lumpur": "Scouts Malaysia · Kelanasiswa Malaysia · ADTEC Kuala Lumpur",
"Pengakap Malaysia Kelanasiswa ADTEC Kuala Lumpur": "Scouts Malaysia Kelanasiswa ADTEC Kuala Lumpur",
"Pilih bahasa": "Choose language",
"Hari": "Days",
"Jam": "Hours",
"Minit": "Min",
"Saat": "Sec",
"22–25 April 2027": "22–25 April 2027",
"Sedang berlangsung!": "Happening now!",
"Terima kasih kerana menyertai!": "Thank you for joining!",
"Suara Ahli": "Member Voices",
"Apa kata Rovers kami": "What our Rovers say",
"Jeda": "Pause",
"Ketik dua kali atau cubit untuk zum": "Double-tap or pinch to zoom",
"Mod gelap Unggun": "Campfire dark mode",
"Mod cerah": "Light mode",
"Mod gelap": "Dark mode",
"⬇ Pasang App": "⬇ Install App",
"Stories album": "Album stories",
". Cuba juga": ". Also try"
};
  const BULAN = { Januari: "January", Februari: "February", Mac: "March", April: "April", Mei: "May", Jun: "June", Julai: "July", Ogos: "August", September: "September", Oktober: "October", November: "November", Disember: "December" };
  const t1 = (s) => EN[s] || s;
  const PAT = [
    [/^Memaparkan (\d+) daripada (\d+) aktiviti$/, "Showing $1 of $2 activities"],
    [/^(\d{1,2}–\d{1,2}) (Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember) (\d{4})$/, (_, d, m, y) => `${d} ${BULAN[m]} ${y}`],
    [/^(\d{1,2}) (Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember)( \d{4})? – (\d{1,2}) (Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember) (\d{4})$/, (_, a, m, y, b, n, z) => `${a} ${BULAN[m]}${y || ""} – ${b} ${BULAN[n]} ${z}`],
    [/^Soalan (\d+) \/ (\d+)$/, "Question $1 / $2"],
    [/^Buka gambar (\d+): (.+)$/, (_, n, x) => `Open image ${n}: ${t1(x)}`],
    [/^Besarkan poster: (.+)$/, (_, x) => `Enlarge poster: ${t1(x)}`],
    [/^Gambar (\d+)$/, "Image $1"],
    [/^Buka tab (.+)$/, (_, x) => `Open the ${t1(x)} tab`],
    [/^Dalam (.+)$/, (_, x) => `In ${t1(x)}`],
    [/^⏱ (\d+) min baca$/, "⏱ $1 min read"],
    [/^Tiada hasil untuk “(.*)”\. Cuba kata kunci lain\.$/, "No results for “$1”. Try another keyword."],
    [/^(.+) · ADTEC KL Rovers$/, (_, x) => `${t1(x)} · ADTEC KL Rovers`],
    [/^(\d{1,2}) (Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember) (\d{4})$/, (_, d, m, y) => `${d} ${BULAN[m]} ${y}`],
    [/^(Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember) (\d{4})$/, (_, m, y) => `${BULAN[m]} ${y}`]
  ];
  const REV = {};
  Object.keys(EN).forEach((k) => { if (!(EN[k] in REV)) REV[EN[k]] = k; });
  const KEY = "adtecklrovers.lang";
  let lang = "ms";
  try { lang = localStorage.getItem(KEY) === "en" ? "en" : "ms"; } catch (e) { /* abaikan */ }

  const tr = (s) => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, " ");
    if (!core) return null;
    let r = EN[core];
    if (r == null) for (const [re, f] of PAT) if (re.test(core)) { r = core.replace(re, f); break; }
    if (r == null) { const e = /^([^\p{L}\d"“]+\s)(.+)$/u.exec(core); if (e && EN[e[2]]) r = e[1] + EN[e[2]]; }
    return r == null ? null : (/^[?.!,]/.test(r) ? "" : m[1]) + r + m[3];
  };
  const ATTRS = ["placeholder", "aria-label", "alt", "title"];
  const txt = new WeakMap(), att = new WeakMap();
  const skip = (el) => !el || el.closest("script, style, [data-noi18n]");

  function doText(n) {
    if (skip(n.parentElement)) return;
    const rec = txt.get(n), cur = n.nodeValue;
    if (lang === "en") {
      if (rec && cur === rec.t) return;
      const t = tr(cur);
      if (t != null && t !== cur) { txt.set(n, { o: cur, t }); n.nodeValue = t; }
    } else if (rec && cur === rec.t) { n.nodeValue = rec.o; txt.delete(n); }
  }
  function doAttrs(el) {
    if (skip(el)) return;
    let m = att.get(el);
    ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const cur = el.getAttribute(a), rec = m && m[a];
      if (lang === "en") {
        if (rec && cur === rec.t) return;
        const t = tr(cur);
        if (t != null && t !== cur) { if (!m) att.set(el, (m = {})); m[a] = { o: cur, t }; el.setAttribute(a, t); }
      } else if (rec && cur === rec.t) { el.setAttribute(a, rec.o); delete m[a]; }
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    root.querySelectorAll("[placeholder],[aria-label],[alt],[title]").forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) doText(n);
  }
  let busy = false;
  const mo = new MutationObserver((list) => {
    if (busy || lang !== "en") return;
    busy = true;
    list.forEach((r) => {
      if (r.type === "childList") r.addedNodes.forEach(walk);
      else if (r.type === "characterData") doText(r.target);
      else if (r.type === "attributes") doAttrs(r.target);
    });
    busy = false;
  });

  const meta = document.querySelector('meta[name="description"]');
  const metaMs = meta && meta.content;
  const META_EN = "Official site of ADTEC KL Rovers (Kelanasiswa Malaysia ADTEC KL), founded 24 February 2004, Registration No. M-017. Serving the nation through scouting.";

  function apply() {
    busy = true;
    document.documentElement.lang = lang === "en" ? "en" : "ms";
    walk(document.body);
    const tt = lang === "en" ? tr(document.title) : (REV[document.title.replace(/ · ADTEC KL Rovers$/, "")] ? REV[document.title.replace(/ · ADTEC KL Rovers$/, "")] + " · ADTEC KL Rovers" : null);
    if (tt) document.title = tt;
    if (meta) meta.content = lang === "en" ? META_EN : metaMs;
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    busy = false;
  }
  function set(l) {
    lang = l === "en" ? "en" : "ms";
    try { localStorage.setItem(KEY, lang); } catch (e) { /* abaikan */ }
    apply();
    document.dispatchEvent(new CustomEvent("rovers:lang", { detail: lang }));
  }
  window.I18N = { get lang() { return lang; }, set, t: (s) => (lang === "en" ? EN[s] || s : s), alt: (s) => EN[s] || REV[s] || "" };

  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) { e.preventDefault(); set(b.dataset.lang); } });
  mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  new MutationObserver(() => { if (lang === "en" && !busy) { const t = tr(document.title); if (t && t !== document.title) { busy = true; document.title = t; busy = false; } } })
    .observe(document.querySelector("title"), { childList: true, characterData: true, subtree: true });
  apply();
})();
