import {
  ClinicCaseDetail,
  DigestiveOrganDetail
} from '../types/game';

export const RESPIRATORY_INFO_BOARD_LINES = [
  'SELAMAT DATANG DI WORLD 2 — BREATHING WORLD (BAB 2: TARIK DAN EMBUSKAN)',
  '1. Jalur Udara: Hidung -> Faring -> Laring -> Trakea -> Bronkus -> Bronkiolus -> Alveolus.',
  '2. Alveolus adalah kantung udara kecil tempat pertukaran Oksigen (O2) dan Karbon Dioksida (CO2).',
  '3. Mekanisme Napas: Pernapasan Dada (otot antartulang rusuk) & Pernapasan Perut (otot diafragma).',
  '4. Jaga paru-paru dengan memakai masker di udara berpolusi, berolahraga teratur, dan menjauhi asap rokok!'
];

export const RESPIRATORY_ORGANS_DETAIL: DigestiveOrganDetail[] = [
  {
    id: 'hidung',
    name: 'Rongga Hidung',
    shortRole: 'Menyaring debu, menghangatkan, dan melembapkan udara yang masuk',
    explanation: [
      '1. RONGGA HIDUNG — Pintu Masuk Udara Bersih',
      'Di dalam rongga hidung terdapat rambut-rambut halus dan selaput lendir yang menyaring kotoran serta kuman.',
      'Udara juga disesuaikan suhu dan kelembapannya sebelum menuju tenggorokan.'
    ]
  },
  {
    id: 'trakea',
    name: 'Faring, Laring & Trakea',
    shortRole: 'Saluran penghubung tenggorokan menuju cabang paru-paru',
    explanation: [
      '2. FARING, LARING & TRAKEA (BATANG TENGGOROKAN)',
      'Udara melewati faring dan laring (kotak suara) lalu turun ke trakea yang tersusun atas cincin tulang rawan.',
      'Dinding trakea memiliki silia (rambut getar) untuk mendorong debu halus keluar melalui batuk atau bersin.'
    ]
  },
  {
    id: 'bronkus',
    name: 'Bronkus & Bronkiolus',
    shortRole: 'Percabangan saluran udara menuju paru-paru kanan dan kiri',
    explanation: [
      '3. BRONKUS & BRONKIOLUS — Cabang Saluran Paru-Paru',
      'Trakea bercabang dua menjadi bronkus kanan dan bronkus kiri yang masuk ke masing-masing paru-paru.',
      'Di dalam paru-paru, bronkus bercabang-cabang lagi menjadi saluran sangat halus bernama bronkiolus.'
    ]
  },
  {
    id: 'alveolus',
    name: 'Alveolus (Paru-Paru)',
    shortRole: 'Tempat pertukaran gas Oksigen (O2) dan Karbon Dioksida (CO2)',
    explanation: [
      '4. ALVEOLUS — Pusat Pertukaran Gas',
      'Di ujung bronkiolus terdapat jutaan gelembung tipis berdinding kapiler darah bernama alveolus.',
      'Oksigen (O2) diserap masuk ke dalam darah, sedangkan Karbon Dioksida (CO2) dilepaskan untuk diembuskan keluar.'
    ]
  }
];

export const BREATHING_MECHANISMS_DETAIL = [
  {
    id: 'inspirasi_dada',
    title: 'Inspirasi & Ekspirasi (Pernapasan Dada & Perut)',
    steps: [
      'TARIK NAPAS (INSPIRASI): Otot antartulang rusuk dan diafragma berkontraksi (diafragma mendatar).',
      'Rongga dada membesar, tekanan udara di paru-paru mengecil, sehingga udara luar masuk ke paru-paru.',
      'EMBUS NAPAS (EKSPIRASI): Otot diafragma dan tulang rusuk berelaksasi (diafragma melengkung ke atas).',
      'Rongga dada mengecil, tekanan udara meningkat, sehingga udara kaya CO2 terdorong keluar.'
    ]
  }
];

export const RESPIRATORY_CLINIC_CASES: ClinicCaseDetail[] = [
  {
    id: 'asma',
    title: 'Asma (Penyempitan Saluran Napas)',
    symptom: 'Sesak napas, dada terasa berat, dan napas berbunyi (mengi) saat terpapar debu/udara dingin.',
    prevention: 'Menghindari pemicu alergi (debu, bulu hewan, asap) dan membawa inhaler sesuai anjuran dokter.',
    explanation: [
      'KASUS 1: ASMA',
      'Asma terjadi karena saluran pernapasan mengalami penyempitan akibat alergi debu, asap, atau udara dingin.',
      'Pencegahannya adalah menjaga kebersihan kamar dan memakai masker saat berada di tempat berdebu.'
    ]
  },
  {
    id: 'ispa_flu',
    title: 'Influenza & ISPA (Infeksi Saluran Pernapasan)',
    symptom: 'Hidung tersumbat, bersin, batuk, sakit tenggorokan, dan demam.',
    prevention: 'Mencuci tangan pakai sabun, memakai masker saat sakit, serta mengonsumsi makanan bergizi.',
    explanation: [
      'KASUS 2: INFLUENZA & ISPA',
      'Disebabkan oleh infeksi virus atau bakteri pada saluran pernapasan bagian atas.',
      'Menutup mulut saat batuk/bersin mencegah penularan droplet ke teman di sekolah.'
    ]
  },
  {
    id: 'bahaya_asap',
    title: 'Bronkitis & Dampak Asap Rokok / Polusi',
    symptom: 'Batuk berdahak berkepanjangan dan berkurangnya kapasitas oksigen paru-paru.',
    prevention: 'Menjauhi paparan asap rokok dan asap kendaraan bermotor serta menanam pohon di sekitar rumah.',
    explanation: [
      'KASUS 3: BAHAYA ASAP ROKOK & POLUSI UDARA',
      'Zat beracun pada asap rokok dan polusi merusak silia trakea serta dinding alveolus.',
      'Udara bersih sangat penting agar alveolus dapat menyerap oksigen secara maksimal.'
    ]
  }
];

export const BAB2_QUIZ_QUESTIONS = [
  {
    question: 'Bagian paru-paru yang menjadi tempat pertukaran oksigen (O2) dan karbon dioksida (CO2) adalah...',
    options: ['Trakea', 'Alveolus', 'Laring', 'Rongga hidung'],
    correctIndex: 1
  },
  {
    question: 'Saat kita menarik napas (inspirasi), posisi otot diafragma adalah...',
    options: ['Berkontraksi dan mendatar', 'Berelaksasi dan melengkung ke atas', 'Diam tidak bergerak', 'Menyempit ke samping'],
    correctIndex: 0
  },
  {
    question: 'Fungsi rambut-rambut halus dan selaput lendir di dalam rongga hidung adalah...',
    options: ['Menukar oksigen dengan darah', 'Menyaring debu dan kotoran yang masuk bersama udara', 'Menghasilkan suara', 'Mendorong makanan ke lambung'],
    correctIndex: 1
  },
  {
    question: 'Gangguan pernapasan berupa penyempitan saluran napas yang dipicu alergi debu atau udara dingin disebut...',
    options: ['Maag', 'Asma', 'Anemia', 'Sembelit'],
    correctIndex: 1
  }
];