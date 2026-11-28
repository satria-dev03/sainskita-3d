import {
  ClinicCaseDetail,
  DigestiveOrganDetail,
  MarketStallDetail,
  WorldChapterInfo
} from '../types/game';

export const SIX_WORLDS_DATA: WorldChapterInfo[] = [
  {
    id: 1,
    title: 'World 1 — Healthy Body Island',
    subtitle: 'Bab 1: Makanan Bergizi untuk Kesehatan Pencernaanmu',
    unlocked: true
  },
  {
    id: 2,
    title: 'World 2 — Breathing World',
    subtitle: 'Bab 2: Tarik dan Embuskan',
    unlocked: false
  },
  {
    id: 3,
    title: 'World 3 — Heroes of the Past',
    subtitle: 'Bab 3: Jejak Sang Pahlawan',
    unlocked: false
  },
  {
    id: 4,
    title: 'World 4 — Culture of Nusantara',
    subtitle: 'Bab 4: Kearifan Lokal, Warisan Leluhur untuk Persatuan Bangsa',
    unlocked: false
  },
  {
    id: 5,
    title: 'World 5 — Energy Guardians',
    subtitle: 'Bab 5: Energi untuk Masa Depan',
    unlocked: false
  },
  {
    id: 6,
    title: 'World 6 — Galaxy Explorers',
    subtitle: 'Bab 6: Mengembara di Jagat Raya',
    unlocked: false
  }
];

export const DIGESTIVE_ORGANS_ORDER = [
  'Mulut',
  'Kerongkongan (Esofagus)',
  'Lambung',
  'Usus Halus',
  'Usus Besar',
  'Rektum',
  'Anus'
];

export const DIGESTIVE_ORGANS_DETAIL: DigestiveOrganDetail[] = [
  {
    id: 'mulut',
    name: 'Mulut',
    shortRole: 'Mengunyah makanan (mekanis) dan memecah zat pati dengan enzim air liur (kimiawi)',
    explanation: [
      '1. MULUT — Pintu Masuk Sistem Pencernaan',
      'Di dalam mulut terjadi pencernaan mekanis oleh gigi yang menghaluskan makanan serta pencernaan kimiawi oleh enzim amilase pada air liur.',
      'Lidah membantu mengaduk makanan menjadi gumpalan lembut (bolus) dan mendorongnya menuju kerongkongan.'
    ]
  },
  {
    id: 'kerongkongan',
    name: 'Kerongkongan (Esofagus)',
    shortRole: 'Mendorong makanan dari mulut ke lambung melalui gerakan peristaltik',
    explanation: [
      '2. KERONGKONGAN (ESOFAGUS) — Saluran Penghubung',
      'Kerongkongan adalah saluran berotot sepanjang sekitar 25 cm yang menghubungkan rongga mulut dengan lambung.',
      'Otot-otot dinding kerongkongan melakukan gerakan meremas dan mendorong yang disebut gerakan peristaltik agar makanan turun ke lambung.'
    ]
  },
  {
    id: 'lambung',
    name: 'Lambung',
    shortRole: 'Mengaduk makanan dan mencernanya dengan asam lambung (HCl) serta enzim',
    explanation: [
      '3. LAMBUNG — Kantong Pencernaan Asam & Enzim',
      'Dinding lambung meremas makanan secara mekanis sekaligus menghasilkan asam klorida (HCl) untuk membunuh kuman penyakit.',
      'Enzim di lambung (seperti pepsin) memecah protein menjadi molekul lebih sederhana hingga makanan berubah menjadi bubur halus.'
    ]
  },
  {
    id: 'usus_halus',
    name: 'Usus Halus',
    shortRole: 'Menyerap sari-sari makanan (nutrisi) untuk diedarkan darah ke seluruh tubuh',
    explanation: [
      '4. USUS HALUS — Pusat Penyerapan Sari Makanan',
      'Usus halus terdiri dari usus dua belas jari, usus kosong, dan usus penyerapan.',
      'Dinding usus halus memiliki jonjot usus (vili) yang menyerap sari-sari makanan ke dalam aliran darah.'
    ]
  },
  {
    id: 'usus_besar',
    name: 'Usus Besar',
    shortRole: 'Menyerap kembali air dan garam mineral dari sisa makanan serta membusukkannya',
    explanation: [
      '5. USUS BESAR — Penyerap Air & Pembentuk Feses',
      'Sisa makanan masuk ke usus besar untuk diserap kembali air dan mineralnya agar tubuh tidak kekurangan cairan.',
      'Bakteri baik membantu membusukkan sisa makanan menjadi feses (tinja).'
    ]
  },
  {
    id: 'rektum',
    name: 'Rektum',
    shortRole: 'Menyimpan feses sementara sebelum dikeluarkan melalui anus',
    explanation: [
      '6. REKTUM — Ruang Penyimpanan Sementara',
      'Rektum adalah bagian akhir usus besar yang menampung feses sementara sebelum dikeluarkan.'
    ]
  },
  {
    id: 'anus',
    name: 'Anus',
    shortRole: 'Pintu keluarnya feses (sisa hasil pencernaan) dari dalam tubuh',
    explanation: [
      '7. ANUS — Pintu Pembuangan Akhir',
      'Anus merupakan lubang keluarnya feses dari dalam tubuh yang dilengkapi otot sfingter.'
    ]
  }
];

export const FOOD_JOURNEY_SIMULATION_STEPS = [
  {
    stageTitle: 'Tahap 1: Makanan Masuk ke Rongga Mulut',
    prompt: 'Sepotong nasi dan tempe baru saja masuk ke mulut. Proses apa yang langsung terjadi di organ ini?',
    choices: [
      'Gigi mengunyah secara mekanis dan air liur mencerna secara kimiawi',
      'Penyerapan air oleh bakteri baik menjadi feses',
      'Penyimpanan sementara sebelum keluar tubuh'
    ],
    correctIndex: 0,
    explanation: 'Tepat! Gigi menghaluskan makanan secara mekanis sementara enzim di air liur memulai pencernaan kimiawi.'
  },
  {
    stageTitle: 'Tahap 2: Melewati Kerongkongan Menuju Lambung',
    prompt: 'Bagaimana makanan dapat turun melewati kerongkongan dan dicerna di dalam lambung?',
    choices: [
      'Disedot langsung oleh jantung menuju paru-paru',
      'Didorong gerakan peristaltik kerongkongan lalu diolah asam lambung dan enzim',
      'Langsung dibuang keluar tanpa diolah'
    ],
    correctIndex: 1,
    explanation: 'Benar! Gerakan peristaltik mendorong makanan ke lambung, lalu asam lambung (HCl) membunuh kuman dan enzim memecah protein.'
  },
  {
    stageTitle: 'Tahap 3: Penyerapan Nutrisi & Pembuangan Sisa',
    prompt: 'Setelah menjadi bubur halus di lambung, ke mana sari-sari makanan diserap dan di mana air diserap kembali?',
    choices: [
      'Sari makanan diserap di Usus Halus, lalu sisa makanan diserap airnya di Usus Besar',
      'Sari makanan diserap di Kerongkongan, lalu air diserap di Mulut',
      'Semua nutrisi langsung dibuang melalui Rektum'
    ],
    correctIndex: 0,
    explanation: 'Luar biasa! Usus Halus menyerap sari makanan ke dalam darah, sedangkan Usus Besar menyerap air hingga terbentuk feses.'
  }
];

export const MARKET_STALLS_DETAIL: MarketStallDetail[] = [
  {
    id: 'makanan_pokok',
    name: 'Kios Makanan Pokok (Karbohidrat)',
    nutrientFocus: 'Sumber Tenaga Utama (Nasi, Jagung, Singkong, Ubi, Roti Gandum)',
    explanation: [
      'KIOS 1: MAKANAN POKOK — SUMBER KARBOHIDRAT',
      'Karbohidrat berfungsi sebagai sumber tenaga utama bagi tubuh untuk belajar, bermain, dan beraktivitas.',
      'Dalam pedoman Isi Piringku, makanan pokok mengisi 2/3 bagian dari setengah piring makanmu!'
    ]
  },
  {
    id: 'lauk_pauk',
    name: 'Kios Lauk-Pauk (Protein & Lemak Sehat)',
    nutrientFocus: 'Zat Pembangun Tubuh (Ikan, Telur, Ayam, Tempe, Tahu, Kacang-kacangan)',
    explanation: [
      'KIOS 2: LAUK-PAUK — PROTEIN HEWANI & NABATI',
      'Protein berperan sebagai zat pembangun untuk pertumbuhan tubuh, kecerdasan otak, dan memperbaiki sel yang rusak.',
      'Dalam pedoman Isi Piringku, lauk-pauk mengisi 1/3 bagian dari setengah piring makanmu!'
    ]
  },
  {
    id: 'sayur_mayur',
    name: 'Kios Sayur-Mayur (Vitamin, Mineral & Serat)',
    nutrientFocus: 'Melancarkan Pencernaan & Daya Tahan Tubuh (Bayam, Wortel, Brokoli, Kangkung)',
    explanation: [
      'KIOS 3: SAYUR-MAYUR — KAYA SERAT & VITAMIN',
      'Sayuran mengandung serat tinggi yang sangat penting untuk melancarkan gerakan usus dan mencegah sembelit.',
      'Dalam pedoman Isi Piringku, sayuran mengisi 2/3 dari setengah piring bagian sayur dan buah!'
    ]
  },
  {
    id: 'buah_buahan',
    name: 'Kios Buah & Air Minum (Vitamin & Cairan Tubuh)',
    nutrientFocus: 'Menjaga Keseimbangan Cairan & Kekebalan Tubuh (Pisang, Pepaya, Jeruk, Air Putih)',
    explanation: [
      'KIOS 4: BUAH-BUAHAN & AIR PUTIH',
      'Buah-buahan menyuplai vitamin, mineral, dan antioksidan alami bagi tubuh.',
      'Minum air putih minimal 8 gelas sehari serta batasi gula, garam, dan lemak berlebih!'
    ]
  }
];

export const ISI_PIRINGKU_OPTIONS = {
  staple: [
    { label: 'Nasi Merah / Nasi Putih Hangat', healthy: true },
    { label: 'Keripik Kemasan Tinggi Garam & Micin', healthy: false }
  ],
  protein: [
    { label: 'Ikan Kembung Bakar & Tempe Bacem', healthy: true },
    { label: 'Sosis Goreng Ultra-Proses Berlebihan', healthy: false }
  ],
  veggie: [
    { label: 'Tumis Bayam & Wortel Segar', healthy: true },
    { label: 'Tanpa Sayur (Dikosongkan)', healthy: false }
  ],
  fruitAndDrink: [
    { label: 'Potongan Pepaya Matang & Air Putih', healthy: true },
    { label: 'Minuman Soda Manis & Permen Warna-Warni', healthy: false }
  ]
};

export const CLINIC_CASES_DETAIL: ClinicCaseDetail[] = [
  {
    id: 'sembelit',
    title: 'Kasus 1: Sembelit (Konstipasi)',
    symptom: 'Feses keras dan sulit buang air besar karena jarang makan sayur serta kurang minum air putih.',
    prevention: 'Perbanyak konsumsi serat (sayur dan buah) serta minum air putih minimal 8 gelas sehari.',
    explanation: [
      'STUDI KASUS 1 — SEMBELIT (KONSTIPASI)',
      'Penyebab: Kekurangan serat dan cairan membuat usus besar menyerap terlalu banyak air sehingga feses menjadi keras dan sulit dikeluarkan.',
      'Pencegahan: Rutin makan sayur-mayur, buah pepaya/pisang, cukup minum air putih, dan tidak menahan buang air besar.'
    ]
  },
  {
    id: 'maag',
    title: 'Kasus 2: Maag (Gastritis)',
    symptom: 'Perut bagian atas terasa perih dan mual akibat sering terlambat makan atau makan terlalu pedas/asam.',
    prevention: 'Makan teratur tepat waktu dan hindari makanan terlalu pedas atau asam saat perut kosong.',
    explanation: [
      'STUDI KASUS 2 — MAAG (GASTRITIS)',
      'Penyebab: Pola makan tidak teratur membuat asam lambung (HCl) mengiritasi dinding lambung yang kosong.',
      'Pencegahan: Biasakan sarapan pagi, makan tepat waktu dalam porsi wajar, dan batasi jajanan pedas maupun asam.'
    ]
  },
  {
    id: 'diare',
    title: 'Kasus 3: Diare',
    symptom: 'Buang air besar encer berkali-kali akibat mengonsumsi makanan yang tercemar kuman atau lupa mencuci tangan.',
    prevention: 'Cuci tangan dengan sabun sebelum makan, pilih makanan bersih tertutup, dan minum oralit bila mengalami diare.',
    explanation: [
      'STUDI KASUS 3 — DIARE',
      'Penyebab: Infeksi bakteri/virus dari makanan kotor membuat usus besar gagal menyerap air secara optimal.',
      'Pencegahan: Selalu cuci tangan pakai sabun sebelum makan, tutup makanan dari lalat, dan minum air matang.'
    ]
  }
];

export const KNOWLEDGE_GATE_QUIZ = [
  {
    question: '1. Organ pencernaan yang berfungsi menyerap sari-sari makanan ke dalam aliran darah adalah...',
    choices: ['Kerongkongan', 'Usus Halus', 'Usus Besar'],
    correctIndex: 1
  },
  {
    question: '2. Gerakan meremas dan mendorong makanan di dalam kerongkongan menuju lambung disebut gerakan...',
    choices: ['Peristaltik', 'Mekanis gigi', 'Penyerapan'],
    correctIndex: 0
  },
  {
    question: '3. Dalam pedoman gizi seimbang "Isi Piringku", setengah bagian piring harus diisi oleh...',
    choices: ['Lauk gorengan dan minuman manis', 'Sayur-mayur dan buah-buahan', 'Nasi dan mi instan saja'],
    correctIndex: 1
  },
  {
    question: '4. Andi sering melewatkan sarapan dan gemar jajan pedas sehingga perutnya terasa perih. Gangguan yang dialami Andi adalah...',
    choices: ['Sembelit', 'Diare', 'Maag (Gastritis)'],
    correctIndex: 2
  },
  {
    question: '5. Kebiasaan terbaik untuk mencegah sembelit (konstipasi) adalah...',
    choices: [
      'Makan makanan berserat (sayur & buah) serta cukup minum air putih',
      'Mengurangi minum air putih setiap hari',
      'Sering menahan buang air besar saat di sekolah'
    ],
    correctIndex: 0
  }
];

export const BADGES_CATALOG = [
  {
    id: 'badge_young_explorer',
    title: 'Penjelajah Muda Sains',
    desc: 'Menyelesaikan Misi 1: Pengenalan Sistem Pencernaan di Explorer Camp.'
  },
  {
    id: 'badge_organ_detective',
    title: 'Detektif Organ Pencernaan',
    desc: 'Memeriksa 7 organ pencernaan & mencocokkan fungsinya di Digestive Laboratory.'
  },
  {
    id: 'badge_sim_master',
    title: 'Simulasi Master Pencernaan',
    desc: 'Menuntaskan Simulasi Perjalanan Makanan (Misi 3) di Digestive Laboratory.'
  },
  {
    id: 'badge_nutrition_hero',
    title: 'Ahli Gizi Seimbang',
    desc: 'Menyusun menu Isi Piringku di Healthy Food Market (Misi 4).'
  },
  {
    id: 'badge_body_guardian',
    title: 'Penjaga Tubuh Sehat',
    desc: 'Menuntaskan studi kasus gangguan pencernaan & Knowledge Gate Bab 1 (Misi 5).'
  }
];

export const CAMP_INFO_BOARD_LINES = [
  'PAPAN INFORMASI EXPLORER CAMP — BAB 1 IPAS KELAS VI',
  '1. Utara Kamp: Digestive Laboratory (7 Organ Pencernaan & Simulator).',
  '2. Timur Kamp: Healthy Food Market (Gizi Seimbang & Isi Piringku).',
  '3. Barat Kamp: Health Clinic & Knowledge Gate (Gangguan Pencernaan & Ujian Bab 1).'
];