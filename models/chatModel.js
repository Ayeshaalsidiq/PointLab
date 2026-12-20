/**
 * ChatModel - PointLab MVC Model Layer
 * Knowledge base resmi PointLab/WarmingUp (Ngolab) Lantai 4 FIT.
 *
 * Isi KB disinkronkan dengan KNOWLEDGE_BASE.md. Harga/promo dapat berubah,
 * maka jawaban menu dan voucher menyertakan catatan konfirmasi di kasir.
 */

const OUT_OF_SCOPE_ANSWER =
  "Maaf, saya belum bisa menjawab pertanyaan itu secara akurat.\n\n" +
  "Saya asisten PointLab/WarmingUp Lantai 4 FIT untuk informasi tentang menu dan harga, promo/voucher, poin dan tier, lokasi, jam operasional, cara pesan, pembayaran, kerja sama, dan kontak bantuan. " +
  "Untuk hal di luar topik tersebut, silakan konfirmasi ke kasir atau hubungi WhatsApp +62 813-7488-1250.\n\n" +
  "Saya tidak akan menebak atau mengarang informasi yang tidak ada.";

const PRICE_DISCLAIMER =
  "Harga dan promo dapat berubah sewaktu-waktu, silakan konfirmasi di kasir.";

const KNOWLEDGE_ITEMS = [
  {
    topic: "poin_dan_tier",
    // Hanya dipakai jika query memahami DAN topik poin + topik tier.
    all: [
      ["poin", "point", "koin", "dapat poin", "kumpul poin", "tambah poin", "bonus", "reward"],
      [
        "tier",
        "tingkatan",
        "level",
        "membership",
        "classmate",
        "study buddy",
        "campus star",
        "hall of fame",
        "keuntungan",
        "benefit",
        "multiplier",
        "pengali"
      ]
    ],
    bonus: 4,
    answer:
      "Cara mengumpulkan poin PointLab:\n" +
      "1. Transaksi F&B: setiap Rp 1.000 belanja di WarmingUp FIT = 1 poin. Tunjukkan QR Member PointLab di kasir sebelum bayar.\n" +
      "2. Bonus akun baru: 100 poin saat pertama kali mendaftar.\n" +
      "3. Play & Earn: mainkan mini-game harian di aplikasi Ngolab Gami.\n" +
      "4. Study Session: catat sesi belajar di coworking (misal 90 menit = 45 poin).\n" +
      "5. Multiplier tier: tier lebih tinggi melipatgandakan poin, hingga 2x.\n\n" +
      "Tingkatan tier:\n" +
      "- Classmate (0-5.000 poin): 1x poin; akses promo bulanan; gratis 1 minuman selamat datang; ulasan menu.\n" +
      "- Study Buddy (5.001-15.000): 1.2x poin; upsize 1x/minggu; gratis topping; promo 2 hari lebih awal; diskon 5% setiap Selasa.\n" +
      "- Campus Star (15.001-35.000): 1.5x poin; diskon tetap 5% semua menu; Birthday Treat; antrian dapur prioritas; akses Secret Menu; reservasi meja.\n" +
      "- Hall of Fame (>35.000): 2x poin; diskon tetap 15%; bebas upsize tanpa batas; Birthday Feast Rp 150.000; meja VVIP; gratis kopi pagi tiap hari operasional; CS VIP 24/7.\n\n" +
      "Ketentuan poin/tier dapat berubah; rincian final mengikuti aplikasi PointLab dan kebijakan outlet."
  },
  {
    topic: "lokasi_jam",
    all: [
      ["lokasi", "di mana", "dimana", "alamat", "gedung", "lantai", "fit", "telkom", "warmingup", "ngolab", "posisi"],
      ["jam", "buka", "tutup", "operasional", "jadwal", "jam buka", "jam operasional", "open", "close"]
    ],
    bonus: 4,
    answer:
      "WarmingUp/Ngolab berada di Lantai 4 Gedung Fakultas Ilmu Terapan (FIT), Telkom University, Bandung, Jawa Barat.\n\n" +
      "Jam operasional: Senin-Jumat 08.00-17.00 WIB; tutup Sabtu, Minggu, dan hari libur nasional.\n\n" +
      "Cara pesan: gunakan Kiosk Sensor Gestur di depan outlet atau langsung di kasir Lantai 4 FIT. Untuk pre-order, pesan sebelum batas waktu harian. Tunjukkan QR Member PointLab di kasir sebelum bayar untuk mengumpulkan poin."
  },
  {
    topic: "voucher_promo",
    keywords: [
      "voucher",
      "redeem",
      "tukar",
      "tukar poin",
      "klaim",
      "promo",
      "kode promo",
      "reward",
      "hadiah",
      "diskon",
      "cashback",
      "potongan"
    ],
    bonus: 2,
    answer:
      "Penukaran poin, voucher, dan promo:\n" +
      "- Diskon 20% Ayam Bakar: 200 poin (minimal order Rp 10.000).\n" +
      "- Beli Ayam Bakar Gratis Es Teh: 400 poin.\n" +
      "- Cashback 20%: 2.500 poin.\n" +
      "- Voucher Makan Kantin Rp 50.000: 5.000 poin.\n" +
      "- Kode promo tambahan: gunakan NGOLABin88 untuk potongan diskon ekstra saat promo berlangsung.\n\n" +
      "Cara tukar/klaim: buka aplikasi PointLab, tab Rewards/Voucher, pilih voucher atau masukkan kode promo, lalu klik Tukar/Klaim sebelum transaksi di kasir. Tunjukkan QR Member PointLab agar transaksi tercatat dan mendapat poin.\n\n" +
      PRICE_DISCLAIMER +
      " Cek tab Rewards/Voucher untuk promo aktif lainnya."
  },
  {
    topic: "menu_ayam",
    keywords: ["ayam", "ayam bakar"],
    bonus: 2,
    answer:
      "Ayam Bakar tersedia seharga Rp 23.000, yaitu ready meal bumbu bakar dengan daging empuk dan rempah khas.\n\n" +
      PRICE_DISCLAIMER
  },
  {
    topic: "menu_nasi_goreng",
    keywords: ["nasi goreng", "gila", "reguler"],
    bonus: 2,
    answer:
      "Pilihan nasi goreng di WarmingUp:\n" +
      "- Nasi Goreng Gila: Rp 14.000 (pedas nampol, dengan sosis, bakso, telur, dan racikan cabai).\n" +
      "- Nasi Goreng Reguler: Rp 15.000 (gurih, porsi pas).\n\n" +
      PRICE_DISCLAIMER
  },
  {
    topic: "menu_es_teh",
    keywords: ["es teh", "teh manis", "teh"],
    bonus: 2,
    answer:
      "Es Teh Manis seharga Rp 7.000, minuman teh melati manis yang dingin dan segar.\n\n" +
      PRICE_DISCLAIMER
  },
  {
    topic: "menu_rekomendasi",
    keywords: ["rekomendasi", "favorit", "enak", "best seller", "pedas", "murah", "hemat", "paling"],
    bonus: 1,
    answer:
      "Rekomendasi menu favorit:\n" +
      "1. Ayam Bakar - Rp 23.000 (bumbu bakar khas).\n" +
      "2. Nasi Goreng Gila - Rp 14.000 (pedas dan gurih, cocok untuk penyuka cabai).\n" +
      "3. Es Teh Manis - Rp 7.000 (menyegarkan).\n" +
      "Menu pre-order juga tersedia: Mie Dok Dok Rp 17.000 dan Nasi Padang Rp 15.000.\n\n" +
      "Untuk menu paling pedas, pilih Nasi Goreng Gila. Untuk yang paling hemat, Es Teh Manis Rp 7.000 atau Nasi Goreng Gila Rp 14.000.\n\n" +
      PRICE_DISCLAIMER
  },
  {
    topic: "menu_makanan",
    keywords: ["menu", "makan", "minum", "harga", "daftar menu", "lihat menu"],
    answer:
      "Daftar menu resmi WarmingUp FIT:\n" +
      "- Ayam Bakar: Rp 23.000 (ready meal bumbu bakar).\n" +
      "- Nasi Goreng Gila: Rp 14.000 (pedas, sosis, bakso, telur).\n" +
      "- Nasi Goreng Reguler: Rp 15.000 (gurih).\n" +
      "- Es Teh Manis: Rp 7.000 (melati dingin segar).\n" +
      "- Mie Dok Dok (Pre-Order): Rp 17.000.\n" +
      "- Nasi Padang (PO Jumat Berkah): Rp 15.000.\n\n" +
      PRICE_DISCLAIMER
  },
  {
    topic: "menu_preorder",
    keywords: ["pre order", "preorder", "po", "dok dok", "mie dok", "padang", "jumat", "jumat berkah"],
    bonus: 1,
    answer:
      "Menu spesial pre-order (PO) WarmingUp:\n" +
      "1. Mie Dok Dok (PO): Rp 17.000 (kuah kental gurih hangat).\n" +
      "2. Nasi Padang (PO Jumat Berkah): Rp 15.000 (paket lengkap spesial Jumat).\n\n" +
      "Pesan sebelum batas waktu harian di kasir. " +
      PRICE_DISCLAIMER
  },
  {
    topic: "poin_dan_cara_dapat",
    keywords: [
      "poin",
      "point",
      "koin",
      "dapat poin",
      "kumpul poin",
      "tambah poin",
      "bonus",
      "reward",
      "cara dapat",
      "mendapat poin",
      "kumpulan poin"
    ],
    answer:
      "Cara mengumpulkan poin PointLab:\n" +
      "1. Transaksi F&B: setiap Rp 1.000 belanja di WarmingUp FIT = 1 poin. Tunjukkan QR Member PointLab di kasir sebelum bayar.\n" +
      "2. Bonus akun baru: 100 poin saat pertama kali mendaftar.\n" +
      "3. Play & Earn: mainkan mini-game harian di aplikasi Ngolab Gami.\n" +
      "4. Study Session: catat sesi belajar di coworking (misal 90 menit = 45 poin).\n" +
      "5. Multiplier tier: tier lebih tinggi melipatgandakan poin, hingga 2x.\n\n" +
      "Penukaran poin dapat dilakukan di tab Rewards/Voucher; lihat info voucher/promo yang tersedia. " +
      "Ketentuan akhir mengikuti aplikasi PointLab."
  },
  {
    topic: "tier_membership",
    keywords: [
      "tier",
      "tingkatan",
      "level",
      "membership",
      "classmate",
      "study buddy",
      "campus star",
      "hall of fame",
      "keuntungan",
      "benefit",
      "multiplier",
      "pengali",
      "naik tier"
    ],
    answer:
      "Tingkatan tier membership PointLab:\n" +
      "- Classmate (0-5.000 poin): 1x poin; akses promo bulanan; gratis 1 minuman selamat datang; ulasan menu.\n" +
      "- Study Buddy (5.001-15.000): 1.2x poin; upsize 1x/minggu; gratis topping; promo 2 hari lebih awal; diskon 5% setiap Selasa.\n" +
      "- Campus Star (15.001-35.000): 1.5x poin; diskon tetap 5% semua menu; Birthday Treat; antrian dapur prioritas; akses Secret Menu; reservasi meja.\n" +
      "- Hall of Fame (>35.000): 2x poin; diskon tetap 15%; bebas upsize tanpa batas; Birthday Feast Rp 150.000; meja VVIP; gratis kopi pagi tiap hari operasional; CS VIP 24/7.\n\n" +
      "Naik tier dengan mengumpulkan poin lewat transaksi F&B, bonus pendaftaran, game harian, dan study session. " +
      "Ketentuan akhir mengikuti aplikasi PointLab."
  },
  {
    topic: "cara_pesan",
    keywords: [
      "cara pesan",
      "cara memesan",
      "cara order",
      "pesan makan",
      "order makan",
      "kiosk",
      "kasir",
      "pre order",
      "preorder",
      "po",
      "gestur",
      "sensor"
    ],
    bonus: 1,
    answer:
      "Cara memesan di WarmingUp/Ngolab Lantai 4 FIT:\n" +
      "1. Kiosk Sensor Gestur (Gesture-Eats): pesan mandiri di mesin kios depan outlet dengan gestur tangan, tanpa menyentuh layar.\n" +
      "2. Meja kasir: datang langsung ke kasir Lantai 4 FIT, pilih menu, dan bayar tunai/QRIS.\n" +
      "3. Pre-order (PO): pesan Mie Dok Dok atau Nasi Padang sebelum batas waktu harian di kasir.\n\n" +
      "Tunjukkan QR Member PointLab sebelum bayar agar transaksi mengumpulkan poin. " +
      PRICE_DISCLAIMER
  },
  {
    topic: "lokasi",
    keywords: [
      "lokasi",
      "di mana",
      "dimana",
      "alamat",
      "gedung",
      "lantai",
      "fit",
      "telkom",
      "warmingup",
      "ngolab",
      "posisi"
    ],
    answer:
      "WarmingUp/Ngolab berlokasi di Lantai 4 Gedung Fakultas Ilmu Terapan (FIT), Telkom University, Bandung, Jawa Barat. " +
      "Area ini berisi kantin F&B modern sekaligus coworking/student lounge dengan meja belajar, colokan listrik, dan WiFi kampus."
  },
  {
    topic: "jam_operasional",
    keywords: [
      "jam",
      "buka",
      "tutup",
      "operasional",
      "jadwal",
      "jam buka",
      "jam operasional",
      "open",
      "close"
    ],
    answer:
      "WarmingUp/Ngolab beroperasi Senin-Jumat pukul 08.00-17.00 WIB. " +
      "Tutup pada Sabtu, Minggu, dan hari libur nasional. " +
      "Untuk konfirmasi jam pada hari tertentu, silakan tanyakan di kasir."
  },
  {
    topic: "pembayaran",
    keywords: [
      "bayar",
      "pembayaran",
      "qris",
      "tunai",
      "cash",
      "gopay",
      "ovo",
      "dana",
      "shopeepay",
      "debit",
      "kartu",
      "e-wallet"
    ],
    answer:
      "Metode pembayaran di WarmingUp FIT: QRIS (semua e-wallet dan m-Banking) dan tunai/cash di meja kasir. " +
      "Sebelum membayar, buka aplikasi PointLab dan tunjukkan QR Member Anda agar transaksi otomatis mengumpulkan poin (Rp 1.000 = 1 poin)."
  },
  {
    topic: "kerja_sama_dan_cashback",
    keywords: [
      "kerja sama",
      "kerjasama",
      "rapat",
      "meeting",
      "gathering",
      "katering",
      "event",
      "organisasi",
      "komunitas",
      "kemitraan",
      "collab",
      "sewa",
      "booking",
      "cashback cash"
    ],
    answer:
      "WarmingUp FIT terbuka untuk kerja sama organisasi/komunitas sebagai tempat rapat, gathering, workshop, atau pemesanan katering/F&B acara. " +
      "Setiap kerja sama bisa mendapat keuntungan spesial berupa cashback langsung dalam bentuk uang tunai (cash). " +
      "Koordinasi melalui kasir Lantai 4 FIT atau WhatsApp/Instagram resmi di bawah."
  },
  {
    topic: "kontak_cs",
    keywords: [
      "kontak",
      "cs",
      "customer service",
      "whatsapp",
      "instagram",
      "bantuan",
      "admin",
      "telepon",
      "nomor telp",
      "no hp",
      "wa",
      "ig",
      "pusat bantuan",
      "support"
    ],
    answer:
      "Pusat Bantuan PointLab/WarmingUp FIT:\n" +
      "- WhatsApp: +62 813-7488-1250 (https://wa.me/6281374881250)\n" +
      "- Instagram: @ngolabcafe (https://instagram.com/ngolabcafe)\n" +
      "- Langsung: meja kasir WarmingUp Lantai 4 Gedung FIT Telkom University."
  },
  {
    topic: "fasilitas_coworking",
    keywords: [
      "fasilitas",
      "coworking",
      "wifi",
      "colokan",
      "listrik",
      "nugas",
      "belajar",
      "meja belajar",
      "lounge",
      "tempat duduk"
    ],
    answer:
      "Area WarmingUp Lantai 4 FIT dilengkapi coworking/student lounge: meja belajar untuk nugas/diskusi, colokan listrik di area tempat duduk, WiFi kampus cepat, dan sirkulasi ruangan terbuka yang sejuk."
  },
  {
    topic: "kiosk_sensor",
    keywords: ["kiosk", "sensor", "gestur", "gesture", "tanpa sentuh", "gesture-eats"],
    answer:
      "Pemesanan mandiri bisa dilakukan di mesin Kiosk depan outlet tanpa menyentuh layar, menggunakan sensor gestur tangan (Gesture-Eats). " +
      "Proses cepat, higienis, dan modern."
  },
  {
    topic: "rfid_member_card",
    keywords: ["rfid", "kartu", "tap", "kartu fisik", "sensor kartu"],
    answer:
      "Setiap member PointLab memiliki ID RFID digital dan dapat ditautkan dengan kartu fisik RFID. " +
      "Tempel/scan kartu atau QR Member di mesin kasir/kiosk untuk login instan dan akumulasi poin."
  },
  {
    topic: "study_session",
    keywords: ["study session", "sesi belajar", "nugas", "timer", "belajar mandiri"],
    answer:
      "Fitur Study Session memungkinkan Anda mencatat waktu belajar mandiri/kelompok di area coworking WarmingUp. " +
      "Mulai sesi di tab Study Tracker; setelah selesai, dapatkan poin loyalitas tambahan (misal 90 menit = 45 poin)."
  },
  {
    topic: "game_play_earn",
    keywords: ["game", "play", "earn", "ngolab catch", "boba", "burger", "koin game"],
    answer:
      "Anda bisa bermain game interaktif seperti Ngolab Catch, Boba Tap, dan Fast Burger di aplikasi NGOLAB-GAMI. " +
      "Skor tertinggi harian bisa mengubah menjadi koin reward yang masuk ke akun PointLab."
  },
  {
    topic: "lupa_password",
    keywords: [
      "lupa password",
      "reset password",
      "ganti password",
      "ubah sandi",
      "kata sandi",
      "lupa pwd"
    ],
    answer:
      "Untuk reset/ganti password:\n" +
      "1. Belum login: klik 'Lupa Password?' di halaman Login, masukkan email/username terdaftar untuk menerima petunjuk reset.\n" +
      "2. Sudah login: menu Akun/Profile, Pengaturan Profil, Ganti Password; buat sandi baru minimal 6 karakter, lalu simpan."
  },
  {
    topic: "smalltalk_greeting",
    smallTalk: true,
    keywords: [
      "halo",
      "hai",
      "hi",
      "hello",
      "pagi",
      "siang",
      "sore",
      "malam",
      "assalamualaikum",
      "permisi",
      "p",
      "selamat pagi",
      "selamat siang",
      "selamat sore",
      "selamat malam"
    ],
    answer:
      "Halo! Senang bertemu kamu. Ada yang bisa saya bantu seputar menu, promo, poin, " +
      "atau lokasi WarmingUp Lantai 4 FIT?"
  },
  {
    topic: "smalltalk_thanks",
    smallTalk: true,
    keywords: [
      "makasih",
      "terima kasih",
      "thanks",
      "thank you",
      "thx",
      "tengkyu",
      "ok makasih",
      "sip makasih",
      "oke makasih",
      "makasih ya",
      "trims",
      "tq"
    ],
    answer:
      "Sama-sama! Senang bisa membantu. Kalau ada pertanyaan lain seputar menu, promo, " +
      "atau poin PointLab, langsung tanya saja ya!"
  },
  {
    topic: "smalltalk_closing",
    smallTalk: true,
    keywords: [
      "ok",
      "oke",
      "sip",
      "siap",
      "baik",
      "noted",
      "paham",
      "mantap",
      "keren",
      "oke siap",
      "dah",
      "bye",
      "sampai jumpa",
      "dadah",
      "goodbye",
      "see you"
    ],
    answer:
      "Siap! Kalau nanti butuh info menu, promo, atau poin PointLab, " +
      "chat di sini lagi ya."
  }
];

const normalizeText = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const scoreKeyword = (keyword, lower) => {
  const kw = normalizeText(keyword);
  if (!kw) return 0;

  const isPhrase = kw.includes(' ');
  const pattern = isPhrase
    ? new RegExp(`(^|\\s)${escapeRegExp(kw)}(?=\\s|$)`)
    : new RegExp(`\\b${escapeRegExp(kw)}\\b`);

  return pattern.test(lower) ? (isPhrase ? 4 : 2) : 0;
};

const scoreItem = (item, lower) => {
  const bonus = Number(item.bonus) || 0;

  if (Array.isArray(item.all) && item.all.length > 0) {
    const groupScores = item.all.map((group) =>
      Math.max(0, ...group.map((keyword) => scoreKeyword(keyword, lower)))
    );

    if (groupScores.some((score) => score === 0)) return 0;
    return groupScores.reduce((total, score) => total + score, 0) + bonus;
  }

  const keywordScore = (item.keywords || []).reduce(
    (total, keyword) => total + scoreKeyword(keyword, lower),
    0
  );

  if (keywordScore === 0) return 0;
  return keywordScore + bonus;
};

class ChatModel {
  constructor() {
    this.knowledge = [...KNOWLEDGE_ITEMS];
  }

  findKnowledge(query) {
    if (!query) return null;

    const lower = normalizeText(query);
    let bestCore = null;
    let bestCoreScore = 0;
    let bestSmallTalk = null;
    let bestSmallTalkScore = 0;

    for (const item of this.knowledge) {
      const score = scoreItem(item, lower);
      if (score <= 0) continue;

      if (item.smallTalk) {
        if (score > bestSmallTalkScore) {
          bestSmallTalk = item;
          bestSmallTalkScore = score;
        }
      } else if (score > bestCoreScore) {
        bestCore = item;
        bestCoreScore = score;
      }
    }

    // Inti topik selalu menang dibala basa-basi, supaya pertanyaan campuran
    // seperti "halo, harga ayam bakar" tetap dijawab sebagai topik menu.
    if (bestCore) return bestCore.answer;
    if (bestSmallTalk) return bestSmallTalk.answer;
    return OUT_OF_SCOPE_ANSWER;
  }

  getKnowledgeBase() {
    return this.knowledge;
  }
}

export default new ChatModel();