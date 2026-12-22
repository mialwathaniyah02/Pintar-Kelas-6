import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Users, Award, FileText, Settings, LogOut, CheckCircle,
  Clock, Plus, Edit, Trash2, Download, Upload, Search, Filter,
  Lock, Key, Mail, User, School, Check, AlertCircle, X, Play,
  BarChart2, HelpCircle, Shield, ChevronRight, Menu, RefreshCw,
  FileSpreadsheet, Database, Eye, EyeOff, CheckSquare, ArrowLeft,
  Heart, FileUp, Sparkles, PieChart, AlertTriangle, Send, File,
  Image as ImageIcon
} from 'lucide-react';

// ==========================================
// KONFIGURASI PENYIMPANAN & SUPABASE
// ==========================================
// ⚠️ PENTING: Isi URL dan Anon Key dari Project Supabase Anda di bawah ini
// agar SEMUA siswa & perangkat yang membuka link otomatis terhubung ke data yang sama!
const DEFAULT_SUPABASE_CFG = {
  url: 'https://vsllmbloewmejbovdlzo.supabase.co',
  anonKey: 'sb_publishable_vc5xcwNNWFvaY_CBNqvGFg_PNhyBx7e'
};

const STORAGE_KEYS = {
  USERS: 'pintar_k6_users_v2',
  MATERIALS: 'pintar_k6_materials_v2',
  QUESTIONS: 'pintar_k6_questions_v2',
  EXAMS: 'pintar_k6_exams_v2',
  ATTEMPTS: 'pintar_k6_attempts_v2',
  SURVEYS: 'pintar_k6_surveys_v2',
  SURVEY_RESPONSES: 'pintar_k6_survey_responses_v2',
  CLASSES: 'pintar_k6_classes_v2',
  SUPABASE_CFG: 'pintar_k6_supabase_cfg_v2',
  SESSION: 'pintar_k6_session_v2'
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika kapasitas penyimpanan lokal penuh
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    } catch (err) {
      reject(err);
    }
  });
}

async function supabaseUpsertRows(cfg, table, rows) {
  if (!cfg?.url || !cfg?.anonKey || !Array.isArray(rows) || rows.length === 0) {
    return { ok: false };
  }
  const baseUrl = String(cfg.url).replace(/\/+$/, '');
  const formattedRows = rows
    .filter(item => item && item.id)
    .map(item => ({ id: String(item.id), data: item }));

  if (formattedRows.length === 0) return { ok: false };

  try {
    const res = await fetch(`${baseUrl}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify(formattedRows)
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

async function supabaseFetchTable(cfg, table) {
  if (!cfg?.url || !cfg?.anonKey) return null;
  const baseUrl = String(cfg.url).replace(/\/+$/, '');
  try {
    const res = await fetch(`${baseUrl}/rest/v1/${table}?select=*`, {
      method: 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`
      }
    });
    if (!res.ok) return null;
    const raw = await res.json();
    if (!Array.isArray(raw)) return null;
    return raw.map(row => (row && row.data ? row.data : row));
  } catch {
    return null;
  }
}

const LKPD_TATA_SURYA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320">
  <rect width="800" height="320" rx="20" fill="#0f172a"/>
  <circle cx="85" cy="160" r="54" fill="#f59e0b"/>
  <circle cx="85" cy="160" r="64" fill="#fbbf24" opacity="0.22"/>
  <text x="85" y="242" fill="#fde68a" font-size="13" font-family="sans-serif" font-weight="bold" text-anchor="middle">MATAHARI</text>
  <circle cx="185" cy="160" r="10" fill="#94a3b8"/>
  <text x="185" y="190" fill="#cbd5e1" font-size="11" font-family="sans-serif" text-anchor="middle">Merkurius</text>
  <circle cx="265" cy="160" r="15" fill="#fb923c"/>
  <text x="265" y="195" fill="#fed7aa" font-size="11" font-family="sans-serif" text-anchor="middle">Venus</text>
  <circle cx="355" cy="160" r="17" fill="#38bdf8"/>
  <circle cx="350" cy="155" r="5" fill="#4ade80"/>
  <text x="355" y="197" fill="#bae6fd" font-size="12" font-family="sans-serif" font-weight="bold" text-anchor="middle">Bumi</text>
  <circle cx="440" cy="160" r="13" fill="#ef4444"/>
  <text x="440" y="193" fill="#fecaca" font-size="11" font-family="sans-serif" text-anchor="middle">Mars</text>
  <circle cx="535" cy="160" r="28" fill="#eab308"/>
  <ellipse cx="535" cy="160" rx="34" ry="8" fill="none" stroke="#fef08a" stroke-width="2" opacity="0.7"/>
  <text x="535" y="208" fill="#fef9c3" font-size="12" font-family="sans-serif" font-weight="bold" text-anchor="middle">Jupiter</text>
  <circle cx="640" cy="160" r="22" fill="#facc15"/>
  <ellipse cx="640" cy="160" rx="38" ry="9" fill="none" stroke="#fde047" stroke-width="3"/>
  <text x="640" y="202" fill="#fef08a" font-size="11" font-family="sans-serif" text-anchor="middle">Saturnus</text>
  <circle cx="725" cy="160" r="15" fill="#22d3ee"/>
  <text x="725" y="195" fill="#a5f3fc" font-size="11" font-family="sans-serif" text-anchor="middle">Uranus</text>
  <circle cx="775" cy="160" r="14" fill="#3b82f6"/>
  <text x="775" y="195" fill="#bfdbfe" font-size="11" font-family="sans-serif" text-anchor="middle">Neptunus</text>
  <text x="400" y="42" fill="#f8fafc" font-size="18" font-family="sans-serif" font-weight="bold" text-anchor="middle">LKPD BERGAMBAR IPAS KELAS 6 — SUSUNAN PLANET TATA SURYA</text>
  <text x="400" y="292" fill="#94a3b8" font-size="12" font-family="sans-serif" text-anchor="middle">Amati urutan planet dari Matahari, lalu catat ciri khas setiap planet di buku tugasmu!</text>
</svg>
`;

const LKPD_BILANGAN_BULAT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 260" width="800" height="260">
  <rect width="800" height="260" rx="20" fill="#eff6ff"/>
  <text x="400" y="38" fill="#1e3a8a" font-size="18" font-family="sans-serif" font-weight="bold" text-anchor="middle">LKPD BERGAMBAR MATEMATIKA KELAS 6 — GARIS BILANGAN BULAT</text>
  <line x1="60" y1="130" x2="740" y2="130" stroke="#1d4ed8" stroke-width="4"/>
  <polygon points="740,130 726,122 726,138" fill="#1d4ed8"/>
  <polygon points="60,130 74,122 74,138" fill="#1d4ed8"/>
  <g font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">
    <line x1="100" y1="120" x2="100" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="100" y="162" fill="#dc2626">-6</text>
    <line x1="150" y1="120" x2="150" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="150" y="162" fill="#dc2626">-5</text>
    <line x1="200" y1="120" x2="200" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="200" y="162" fill="#dc2626">-4</text>
    <line x1="250" y1="120" x2="250" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="250" y="162" fill="#dc2626">-3</text>
    <line x1="300" y1="120" x2="300" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="300" y="162" fill="#dc2626">-2</text>
    <line x1="350" y1="120" x2="350" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="350" y="162" fill="#dc2626">-1</text>
    <circle cx="400" cy="130" r="7" fill="#0f172a"/><text x="400" y="162" fill="#0f172a">0</text>
    <line x1="450" y1="120" x2="450" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="450" y="162" fill="#059669">+1</text>
    <line x1="500" y1="120" x2="500" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="500" y="162" fill="#059669">+2</text>
    <line x1="550" y1="120" x2="550" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="550" y="162" fill="#059669">+3</text>
    <line x1="600" y1="120" x2="600" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="600" y="162" fill="#059669">+4</text>
    <line x1="650" y1="120" x2="650" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="650" y="162" fill="#059669">+5</text>
    <line x1="700" y1="120" x2="700" y2="140" stroke="#1e293b" stroke-width="2.5"/><text x="700" y="162" fill="#059669">+6</text>
  </g>
  <path d="M 300 116 Q 425 55 550 116" fill="none" stroke="#ea580c" stroke-width="3" stroke-dasharray="6,4"/>
  <polygon points="550,116 538,113 544,104" fill="#ea580c"/>
  <text x="425" y="76" fill="#c2410c" font-size="13" font-family="sans-serif" font-weight="bold" text-anchor="middle">Melangkah +5 ke kanan (-2 + 5 = +3)</text>
  <text x="400" y="218" fill="#334155" font-size="12" font-family="sans-serif" text-anchor="middle">Ke kiri dari 0 = bilangan bulat negatif • Ke kanan dari 0 = bilangan bulat positif</text>
</svg>
`;

function svgToDataUri(svgStr) {
  try {
    const encoded = encodeURIComponent(svgStr.trim())
      .replace(/'/g, '%27')
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29');
    return `data:image/svg+xml;charset=utf-8,${encoded}`;
  } catch {
    return '';
  }
}

async function hashPassword(plainText) {
  if (!plainText) return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainText + '_PINTAR6_SALT');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return 'hashed_' + btoa(plainText).split('').reverse().join('');
  }
}

const INITIAL_SCHOOLS = [
  { id: 'sch-1', name: 'MI Al Wathaniyah 02 Songgom', npsn: '20365412', address: 'Jl. Pemuda No. 12, Songgom, Brebes' },
  { id: 'sch-2', name: 'SDN Songgom 01', npsn: '20365413', address: 'Jl. Raya Songgom Lor' }
];

const INITIAL_USERS = [
  { id: 'usr-admin', role: 'teacher', name: 'Moh Misbakhul Anam', email: 'misbakhul@pintarkelas6.edu', schoolId: 'sch-1', schoolName: 'MI Al Wathaniyah 02 Songgom', passwordHash: 'default_admin_hash' },
  { id: 'usr-student-1', role: 'student', name: 'Ahmad Fauzi', nis: '12345', nisn: '0123456789', schoolId: 'sch-1', schoolName: 'MI Al Wathaniyah 02 Songgom', class: '6A', passwordHash: 'default_123' },
  { id: 'usr-student-2', role: 'student', name: 'Siti Aminah', nis: '12346', nisn: '0123456790', schoolId: 'sch-1', schoolName: 'MI Al Wathaniyah 02 Songgom', class: '6A', passwordHash: 'default_123' }
];

const INITIAL_CLASSES = ['6A', '6B', '6C'];
const INITIAL_SUBJECTS = ['Matematika', 'Bahasa Indonesia', 'IPAS'];

const INITIAL_MATERIALS = [
  {
    id: 'mat-1',
    subject: 'Matematika',
    class: '6A',
    category: 'LKPD Bergambar',
    status: 'Dipublikasikan',
    title: 'LKPD Bergambar: Bilangan Bulat & Garis Bilangan',
    objective: 'Siswa dapat memahami konsep bilangan bulat positif dan negatif serta melakukan operasi hitung sederhana.',
    explanation: 'Bilangan bulat terdiri dari bilangan bulat positif (1, 2, 3...), nol (0), dan bilangan bulat negatif (-1, -2, -3...). Pada garis bilangan, semakin ke kanan nilai semakin besar, semakin ke kiri nilai semakin kecil.',
    examples: 'Contoh: -2 + 5 = 3. Dari posisi -2, melangkah 5 satuan ke kanan berhenti di angka 3.',
    summary: 'Bilangan negatif ditulis dengan tanda minus (-). Operasi hitung bilangan bulat mengikuti aturan tanda positif dan negatif.',
    videoUrl: '',
    richHtml: '',
    imageUrl: svgToDataUri(LKPD_BILANGAN_BULAT_SVG)
  },
  {
    id: 'mat-2',
    subject: 'Matematika',
    class: '6A',
    category: 'Materi Belajar',
    status: 'Dipublikasikan',
    title: 'Pecahan, Desimal, dan Persen',
    objective: 'Siswa mampu mengubah bentuk pecahan ke desimal, persen, dan sebaliknya serta melakukan operasi hitung.',
    explanation: 'Pecahan adalah bagian dari keseluruhan. Desimal menggunakan tanda koma (,). Persen berarti per seratus (%). Contoh 1/2 sama dengan 0,5 dan sama dengan 50%.',
    examples: 'Mengubah 3/4 ke persen: (3/4) x 100% = 75%.',
    summary: 'Pecahan, desimal, dan persen adalah bentuk lain dari nilai yang sama dan dapat saling dikonversi.',
    videoUrl: '',
    richHtml: '',
    imageUrl: ''
  },
  {
    id: 'ind-1',
    subject: 'Bahasa Indonesia',
    class: '6A',
    category: 'Materi Belajar',
    status: 'Dipublikasikan',
    title: 'Menemukan Ide Pokok dalam Teks',
    objective: 'Siswa dapat mengidentifikasi gagasan utama atau ide pokok pada setiap paragraf dalam teks bacaan.',
    explanation: 'Ide pokok adalah ide atau gagasan yang menjadi pokok pengembangan paragraf. Biasanya terletak di kalimat utama (bisa di awal, akhir, atau campuran).',
    examples: 'Paragraf tentang manfaat olahraga bagi kesehatan jantung. Kalimat utamanya di awal: "Olahraga teratur sangat penting untuk menjaga kesehatan jantung."',
    summary: 'Baca seluruh paragraf dengan teliti, temukan kalimat utama, lalu simpulkan ide pokoknya.',
    videoUrl: '',
    richHtml: '',
    imageUrl: ''
  },
  {
    id: 'ipas-1',
    subject: 'IPAS',
    class: '6A',
    category: 'LKPD Bergambar',
    status: 'Dipublikasikan',
    title: 'LKPD Bergambar: Sistem Tata Surya dan Planet',
    objective: 'Siswa dapat mengenal susunan tata surya, ciri-ciri planet, serta dampak rotasi dan revolusi bumi.',
    explanation: 'Tata surya adalah kumpulan benda langit yang terdiri atas sebuah bintang yang disebut Matahari dan semua objek yang terikat oleh gaya gravitasinya, termasuk 8 planet (Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus).',
    examples: 'Bumi berputar pada porosnya (rotasi) selama 24 jam yang menyebabkan terjadinya siang dan malam.',
    summary: 'Matahari adalah pusat tata surya. Planet dalam berukuran lebih kecil dan berbatu, sedangkan planet luar berukuran raksasa gas.',
    videoUrl: '',
    richHtml: '',
    imageUrl: svgToDataUri(LKPD_TATA_SURYA_SVG)
  }
];

const INITIAL_QUESTIONS = [
  {
    id: 'q-1',
    subject: 'Matematika',
    material: 'Bilangan Bulat',
    class: '6A',
    question: 'Berdasarkan garis bilangan, hasil dari -2 + 5 adalah ...',
    imageUrl: svgToDataUri(LKPD_BILANGAN_BULAT_SVG),
    options: ['3', '-3', '7', '-7'],
    answer: 'A',
    explanation: 'Dari posisi -2, melangkah 5 satuan ke kanan berhenti di angka 3.',
    difficulty: 'Sedang',
    schoolId: 'sch-1'
  },
  {
    id: 'q-2',
    subject: 'Matematika',
    material: 'Pecahan, Desimal, dan Persen',
    class: '6A',
    question: 'Bentuk persen dari 3/5 adalah ...',
    imageUrl: '',
    options: ['30%', '50%', '60%', '75%'],
    answer: 'C',
    explanation: '3/5 x 100% = 3 x 20% = 60%.',
    difficulty: 'Mudah',
    schoolId: 'sch-1'
  },
  {
    id: 'q-3',
    subject: 'Bahasa Indonesia',
    material: 'Menemukan Ide Pokok dalam Teks',
    class: '6A',
    question: 'Ide pokok paragraf biasanya terdapat pada ...',
    imageUrl: '',
    options: ['Kalimat penjelas', 'Kalimat utama', 'Kesimpulan teks', 'Judul bacaan'],
    answer: 'B',
    explanation: 'Ide pokok adalah inti pembahasan yang dikembangkan oleh kalimat utama.',
    difficulty: 'Mudah',
    schoolId: 'sch-1'
  },
  {
    id: 'q-4',
    subject: 'IPAS',
    material: 'Sistem Tata Surya dan Planet',
    class: '6A',
    question: 'Planet yang memiliki cincin paling jelas dan indah pada gambar tata surya adalah ...',
    imageUrl: svgToDataUri(LKPD_TATA_SURYA_SVG),
    options: ['Mars', 'Jupiter', 'Saturnus', 'Uranus'],
    answer: 'C',
    explanation: 'Saturnus terkenal dengan sistem cincinnya yang luas dan terang yang terbuat dari es dan batuan.',
    difficulty: 'Mudah',
    schoolId: 'sch-1'
  }
];

const INITIAL_EXAMS = [
  {
    id: 'ex-1',
    title: 'Ujian Harian Matematika Bilangan Bulat',
    subject: 'Matematika',
    class: '6A',
    duration: 15,
    code: 'MTK6A01',
    questionIds: ['q-1', 'q-2'],
    schoolId: 'sch-1',
    status: 'Aktif'
  }
];

const CHARACTER_ASPECTS = [
  'Kejujuran',
  'Kedisiplinan',
  'Tanggung Jawab',
  'Kemandirian',
  'Gotong Royong',
  'Kepedulian',
  'Sopan Santun',
  'Sikap Religius'
];

const INITIAL_SURVEYS = [
  {
    id: 'srv-1',
    title: 'Survei Refleksi Karakter Siswa Kelas 6 Semester 1',
    description: 'Jawablah dengan jujur sesuai kebiasaan sehari-hari di sekolah dan di rumah. Survei ini bukan nilai ujian.',
    targetClass: 'Semua Kelas',
    status: 'Aktif',
    createdAt: '10 November 2026',
    questions: [
      { id: 'sq-1', aspect: 'Kejujuran', text: 'Saya mengerjakan ulangan atau tugas sendiri tanpa menyontek pekerjaan teman.' },
      { id: 'sq-2', aspect: 'Kedisiplinan', text: 'Saya datang ke sekolah tepat waktu dan mematuhi tata tertib madrasah/sekolah.' },
      { id: 'sq-3', aspect: 'Tanggung Jawab', text: 'Saya menyelesaikan tugas piket kelas dan PR yang diberikan guru tepat waktu.' },
      { id: 'sq-4', aspect: 'Kemandirian', text: 'Saya menyiapkan buku dan peralatan sekolah sendiri sebelum berangkat.' },
      { id: 'sq-5', aspect: 'Gotong Royong', text: 'Saya mau bekerja sama dengan teman kelompok tanpa membeda-bedakan.' },
      { id: 'sq-6', aspect: 'Kepedulian', text: 'Saya membantu teman yang mengalami kesulitan atau meminjamkan alat tulis.' },
      { id: 'sq-7', aspect: 'Sopan Santun', text: 'Saya berbicara dengan bahasa yang sopan kepada guru, orang tua, dan teman.' },
      { id: 'sq-8', aspect: 'Sikap Religius', text: 'Saya melaksanakan ibadah salat lima waktu dan berdoa sebelum memulai pelajaran.' }
    ]
  }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage(STORAGE_KEYS.SESSION, null));
  const [view, setView] = useState(() => {
    const sess = loadFromStorage(STORAGE_KEYS.SESSION, null);
    if (!sess) return 'landing';
    return sess.role === 'teacher' ? 'dashboard-teacher' : 'dashboard-student';
  });

  const [schools] = useState(INITIAL_SCHOOLS);
  const [users, setUsers] = useState(() => loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS));
  const [materials, setMaterials] = useState(() => loadFromStorage(STORAGE_KEYS.MATERIALS, INITIAL_MATERIALS));
  const [questions, setQuestions] = useState(() => loadFromStorage(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS));
  const [exams, setExams] = useState(() => loadFromStorage(STORAGE_KEYS.EXAMS, INITIAL_EXAMS));
  const [examAttempts, setExamAttempts] = useState(() => loadFromStorage(STORAGE_KEYS.ATTEMPTS, []));
  const [classesList, setClassesList] = useState(() => loadFromStorage(STORAGE_KEYS.CLASSES, INITIAL_CLASSES));
  const [subjectsList] = useState(INITIAL_SUBJECTS);

  const [surveys, setSurveys] = useState(() => loadFromStorage(STORAGE_KEYS.SURVEYS, INITIAL_SURVEYS));
  const [surveyResponses, setSurveyResponses] = useState(() => loadFromStorage(STORAGE_KEYS.SURVEY_RESPONSES, []));

  // Konfigurasi & Status Supabase (menggunakan DEFAULT_SUPABASE_CFG sebagai bawaan)
  const [supabaseCfg, setSupabaseCfg] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.SUPABASE_CFG, null);
    if (saved?.url && saved?.anonKey) return saved;
    return DEFAULT_SUPABASE_CFG;
  });
  const [dbStatus, setDbStatus] = useState('Mode Lokal');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadScript = (src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        document.body.appendChild(s);
      }
    };
    loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
    loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => saveToStorage(STORAGE_KEYS.USERS, users), [users]);
  useEffect(() => saveToStorage(STORAGE_KEYS.MATERIALS, materials), [materials]);
  useEffect(() => saveToStorage(STORAGE_KEYS.QUESTIONS, questions), [questions]);
  useEffect(() => saveToStorage(STORAGE_KEYS.EXAMS, exams), [exams]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ATTEMPTS, examAttempts), [examAttempts]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SURVEYS, surveys), [surveys]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SURVEY_RESPONSES, surveyResponses), [surveyResponses]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CLASSES, classesList), [classesList]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SUPABASE_CFG, supabaseCfg), [supabaseCfg]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SESSION, currentUser), [currentUser]);

  const syncFromSupabase = async (cfgToUse) => {
    const cfg = cfgToUse || supabaseCfg;
    if (!cfg?.url || !cfg?.anonKey) {
      setDbStatus('Mode Lokal');
      return false;
    }
    const [remoteUsers, remoteMats, remoteQs, remoteExs, remoteAtts, remoteSurvs] = await Promise.all([
      supabaseFetchTable(cfg, 'users'),
      supabaseFetchTable(cfg, 'materials'),
      supabaseFetchTable(cfg, 'questions'),
      supabaseFetchTable(cfg, 'exams'),
      supabaseFetchTable(cfg, 'exam_attempts'),
      supabaseFetchTable(cfg, 'surveys')
    ]);

    const connected =
      remoteUsers !== null ||
      remoteMats !== null ||
      remoteQs !== null ||
      remoteExs !== null ||
      remoteAtts !== null ||
      remoteSurvs !== null;

    if (!connected) {
      setDbStatus('Mode Lokal (Cek Koneksi)');
      return false;
    }

    setDbStatus('Terhubung Supabase');

    const mergeById = (prev, remote) => {
      if (!remote || remote.length === 0) return prev;
      const map = new Map(prev.map(item => [item.id, item]));
      remote.forEach(row => {
        if (row?.id) map.set(row.id, { ...map.get(row.id), ...row });
      });
      return Array.from(map.values());
    };

    setUsers(prev => {
      const merged = mergeById(prev, remoteUsers);
      setCurrentUser(curr => {
        if (!curr) return curr;
        const found = merged.find(u => u.id === curr.id);
        return found ? { ...curr, ...found } : curr;
      });
      return merged;
    });
    setMaterials(prev => mergeById(prev, remoteMats));
    setQuestions(prev => mergeById(prev, remoteQs));
    setExams(prev => mergeById(prev, remoteExs));
    setExamAttempts(prev => mergeById(prev, remoteAtts));
    setSurveys(prev => mergeById(prev, remoteSurvs));
    return true;
  };

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) {
      syncFromSupabase(supabaseCfg);
    }
  }, []);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'users', users);
  }, [users, supabaseCfg]);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'materials', materials);
  }, [materials, supabaseCfg]);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'questions', questions);
  }, [questions, supabaseCfg]);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'exams', exams);
  }, [exams, supabaseCfg]);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'exam_attempts', examAttempts);
  }, [examAttempts, supabaseCfg]);

  useEffect(() => {
    if (supabaseCfg?.url && supabaseCfg?.anonKey) supabaseUpsertRows(supabaseCfg, 'surveys', surveys);
  }, [surveys, supabaseCfg]);

  return (
    <div className="min-h-screen bg-blue-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-xl flex items-center space-x-3 text-white transition-all transform ${
          toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-rose-600' : 'bg-blue-600'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}

      {view === 'landing' && (
        <LandingPage schools={schools} onNavigate={(v) => setView(v)} />
      )}

      {view === 'login-teacher' && (
        <TeacherLogin
          users={users}
          setUsers={setUsers}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setView('dashboard-teacher');
            showToast(`Selamat datang kembali, Guru ${user.name}!`);
          }}
          onBack={() => setView('landing')}
          showToast={showToast}
        />
      )}

      {view === 'login-student' && (
        <StudentLogin
          schools={schools}
          users={users}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setView('dashboard-student');
            showToast(`Halo ${user.name}, selamat belajar di PINTAR KELAS 6!`);
          }}
          onBack={() => setView('landing')}
          showToast={showToast}
        />
      )}

      {view === 'dashboard-teacher' && currentUser && (
        <TeacherDashboard
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          schools={schools}
          users={users}
          setUsers={setUsers}
          classesList={classesList}
          setClassesList={setClassesList}
          subjectsList={subjectsList}
          materials={materials}
          setMaterials={setMaterials}
          questions={questions}
          setQuestions={setQuestions}
          exams={exams}
          setExams={setExams}
          examAttempts={examAttempts}
          surveys={surveys}
          setSurveys={setSurveys}
          surveyResponses={surveyResponses}
          supabaseCfg={supabaseCfg}
          setSupabaseCfg={setSupabaseCfg}
          syncFromSupabase={syncFromSupabase}
          dbStatus={dbStatus}
          onLogout={() => {
            setCurrentUser(null);
            setView('landing');
            showToast('Berhasil keluar akun.', 'info');
          }}
          showToast={showToast}
        />
      )}

      {view === 'dashboard-student' && currentUser && (
        <StudentDashboard
          currentUser={currentUser}
          subjectsList={subjectsList}
          materials={materials}
          questions={questions}
          exams={exams}
          examAttempts={examAttempts}
          surveys={surveys}
          surveyResponses={surveyResponses}
          setSurveyResponses={setSurveyResponses}
          onStartExam={(exam) => {
            const attempted = examAttempts.find(a => a.examId === exam.id && a.studentId === currentUser.id);
            if (attempted) {
              showToast('Kamu sudah pernah mengerjakan ujian ini!', 'error');
              return;
            }
            setView({ name: 'exam-room', exam });
          }}
          onLogout={() => {
            setCurrentUser(null);
            setView('landing');
            showToast('Berhasil keluar akun.', 'info');
          }}
          showToast={showToast}
        />
      )}

      {typeof view === 'object' && view.name === 'exam-room' && currentUser && (
        <ExamRoom
          currentUser={currentUser}
          exam={view.exam}
          questions={questions}
          onFinishExam={(result) => {
            setExamAttempts(prev => [result, ...prev]);
            setView('dashboard-student');
            showToast(`Ujian selesai! Nilai Anda: ${result.score}`, 'success');
          }}
          onCancel={() => setView('dashboard-student')}
        />
      )}
    </div>
  );
}

// ==========================================
// 1. LANDING PAGE
// ==========================================
function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white">
      <header className="container mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white text-blue-700 p-2.5 rounded-2xl shadow-lg font-black text-2xl flex items-center justify-center">
            🎓
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-wide">PINTAR KELAS 6</h1>
            <p className="text-xs text-blue-200">Belajar, Berlatih, Berprestasi.</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('login-student')}
            className="px-4 sm:px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/30 rounded-xl text-sm font-semibold transition backdrop-blur"
          >
            Login Siswa
          </button>
          <button
            onClick={() => onNavigate('login-teacher')}
            className="px-4 sm:px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-xl text-sm shadow-lg transition"
          >
            Login Guru
          </button>
        </div>
      </header>

      <main className="container mx-auto px-6 flex-1 flex flex-col lg:flex-row items-center justify-center py-12 lg:py-20 gap-12">
        <div className="lg:w-1/2 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center space-x-2 bg-blue-600/60 border border-blue-400/40 px-4 py-1.5 rounded-full text-xs font-semibold text-blue-100">
            <School size={14} />
            <span>Platform Resmi MI Al Wathaniyah 02 Songgom & SD/MI Indonesia</span>
          </div>
          <h2 className="text-4xl lg:text-6xl font-black leading-tight tracking-tight">
            Platform Belajar & Ujian Online <span className="text-amber-400">Kelas 6 SD/MI</span>
          </h2>
          <p className="text-lg text-blue-100 leading-relaxed max-w-xl mx-auto lg:mx-0">
            Dirancang khusus untuk membantu siswa kelas 6 menguasai materi Matematika, Bahasa Indonesia, dan IPAS dengan latihan interaktif, ujian berkode unik, serta refleksi survei karakter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <button
              onClick={() => onNavigate('login-student')}
              className="w-full sm:w-auto px-8 py-4 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-2xl shadow-xl hover:shadow-amber-500/20 transition flex items-center justify-center space-x-3 text-lg"
            >
              <span>Mulai Belajar Sekarang</span>
              <ChevronRight size={20} />
            </button>
            <button
              onClick={() => onNavigate('login-teacher')}
              className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/30 rounded-2xl font-bold transition flex items-center justify-center space-x-3 text-lg"
            >
              <Lock size={18} />
              <span>Portal Guru / Admin</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

// ==========================================
// 2. TEACHER LOGIN
// ==========================================
function TeacherLogin({ users, setUsers, onLoginSuccess, onBack, showToast }) {
  const [email, setEmail] = useState('misbakhul@pintarkelas6.edu');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === 'teacher');
    if (found) {
      const inputHash = await hashPassword(password);
      if (found.passwordHash === inputHash || (found.passwordHash === 'default_admin_hash' && password === 'admin123')) {
        onLoginSuccess(found);
      } else {
        showToast('Password yang Anda masukkan salah!', 'error');
      }
    } else {
      showToast('Email guru tidak terdaftar!', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-600 to-indigo-900">
      <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl relative">
        <button onClick={onBack} className="absolute top-6 left-6 text-slate-400 hover:text-slate-700 flex items-center text-sm font-semibold">
          <ArrowLeft size={16} className="mr-1" /> Kembali
        </button>
        <div className="text-center mt-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Login Portal Guru</h2>
          <p className="text-sm text-slate-500 mt-1">PINTAR KELAS 6</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="email@sekolah.edu" />
          <div className="relative">
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Password" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-3.5 text-slate-400">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm">
            Masuk Dashboard Guru
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 3. STUDENT LOGIN
// ==========================================
function StudentLogin({ schools, users, onLoginSuccess, onBack, showToast }) {
  const [selectedSchool, setSelectedSchool] = useState(schools[0]?.name || 'MI Al Wathaniyah 02 Songgom');
  const [nis, setNis] = useState('12345');
  const [password, setPassword] = useState('123');

  const handleLogin = async (e) => {
    e.preventDefault();
    const found = users.find(u => u.role === 'student' && u.schoolName === selectedSchool && (u.nis === nis || u.nisn === nis));
    if (found) {
      const inputHash = await hashPassword(password);
      if (found.passwordHash === inputHash || (found.passwordHash === 'default_123' && password === '123')) {
        onLoginSuccess(found);
      } else {
        showToast('Password siswa salah!', 'error');
      }
    } else {
      showToast('NIS atau Sekolah tidak ditemukan!', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-700 via-blue-700 to-blue-900">
      <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl relative">
        <button onClick={onBack} className="absolute top-6 left-6 text-slate-400 hover:text-slate-700 flex items-center text-sm font-semibold">
          <ArrowLeft size={16} className="mr-1" /> Kembali
        </button>
        <div className="text-center mt-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Login Siswa Kelas 6</h2>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <select value={selectedSchool} onChange={(e) => setSelectedSchool(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm">
            {schools.map((s, idx) => <option key={idx} value={s.name}>{s.name}</option>)}
          </select>
          <input type="text" value={nis} onChange={(e) => setNis(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="NIS" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Password" />
          <button type="submit" className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold rounded-xl text-sm">
            Masuk ke Dashboard Siswa
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 4. TEACHER DASHBOARD
// ==========================================
function TeacherDashboard({
  currentUser, setCurrentUser, users, setUsers,
  classesList, setClassesList, subjectsList, materials, setMaterials,
  questions, setQuestions, exams, setExams, examAttempts,
  surveys, setSurveys, surveyResponses,
  supabaseCfg, setSupabaseCfg, syncFromSupabase, dbStatus,
  onLogout, showToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [cfgForm, setCfgForm] = useState({ url: supabaseCfg?.url || '', anonKey: supabaseCfg?.anonKey || '' });

  useEffect(() => {
    setCfgForm({ url: supabaseCfg?.url || '', anonKey: supabaseCfg?.anonKey || '' });
  }, [supabaseCfg]);

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside className="w-64 bg-blue-900 text-white flex flex-col p-4 space-y-4">
        <h1 className="font-black text-xl">PINTAR KELAS 6</h1>
        <p className="text-xs text-emerald-300 font-semibold flex items-center space-x-1">
          <Database size={14} /> <span>{dbStatus}</span>
        </p>
        <nav className="flex-1 space-y-1 text-sm">
          <button onClick={() => setActiveTab('overview')} className={`w-full text-left px-3 py-2 rounded-xl ${activeTab === 'overview' ? 'bg-amber-500 text-slate-900 font-bold' : 'hover:bg-blue-800'}`}>Dashboard</button>
          <button onClick={() => setActiveTab('materials')} className={`w-full text-left px-3 py-2 rounded-xl ${activeTab === 'materials' ? 'bg-amber-500 text-slate-900 font-bold' : 'hover:bg-blue-800'}`}>Materi ({materials.length})</button>
          <button onClick={() => setActiveTab('settings')} className={`w-full text-left px-3 py-2 rounded-xl ${activeTab === 'settings' ? 'bg-amber-500 text-slate-900 font-bold' : 'hover:bg-blue-800'}`}>Pengaturan Supabase</button>
        </nav>
        <button onClick={onLogout} className="w-full py-2 bg-rose-600 rounded-xl text-sm font-bold">Logout</button>
      </aside>
      <main className="flex-1 p-8">
        {activeTab === 'overview' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm space-y-2">
            <h2 className="text-2xl font-bold">Selamat Datang, {currentUser.name}</h2>
            <p className="text-sm text-slate-500">Status Database: <strong>{dbStatus}</strong></p>
          </div>
        )}
        {activeTab === 'materials' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map(m => (
              <div key={m.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-lg">{m.subject}</span>
                <h3 className="font-bold mt-2">{m.title}</h3>
                {m.imageUrl && <img src={m.imageUrl} alt={m.title} className="mt-3 max-h-40 rounded-xl object-contain" />}
              </div>
            ))}
          </div>
        )}
        {activeTab === 'settings' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm max-w-lg space-y-4">
            <h3 className="font-bold text-lg">Koneksi Database Supabase</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const cleaned = { url: cfgForm.url.trim(), anonKey: cfgForm.anonKey.trim() };
              setSupabaseCfg(cleaned);
              const ok = await syncFromSupabase(cleaned);
              showToast(ok ? 'Koneksi Supabase aktif & data tersinkronkan!' : 'Konfigurasi disimpan (periksa URL/Key/tabel Supabase).', ok ? 'success' : 'info');
            }} className="space-y-4">
              <input type="url" value={cfgForm.url} onChange={e => setCfgForm({...cfgForm, url: e.target.value})} placeholder="https://xxxx.supabase.co" className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm" />
              <input type="text" value={cfgForm.anonKey} onChange={e => setCfgForm({...cfgForm, anonKey: e.target.value})} placeholder="Anon Key" className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm" />
              <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm">Simpan &amp; Sinkronkan</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

// ==========================================
// 5. STUDENT DASHBOARD
// ==========================================
function StudentDashboard({ currentUser, materials, onLogout }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <h1 className="font-black text-lg">PINTAR KELAS 6 — {currentUser.name}</h1>
        <button onClick={onLogout} className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold">Keluar</button>
      </header>
      <main className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
        {materials.map(m => (
          <div key={m.id} className="bg-white p-5 rounded-3xl border shadow-sm">
            <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-lg">{m.subject}</span>
            <h3 className="font-bold mt-2">{m.title}</h3>
            {m.imageUrl && <img src={m.imageUrl} alt={m.title} className="mt-3 max-h-40 rounded-xl object-contain" />}
            <p className="text-xs text-slate-600 mt-2">{m.explanation}</p>
          </div>
        ))}
      </main>
    </div>
  );
}

// ==========================================
// 6. EXAM ROOM
// ==========================================
function ExamRoom({ exam, onCancel }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-100">
      <div className="bg-white p-8 rounded-3xl shadow-sm text-center space-y-4">
        <h2 className="font-bold text-xl">{exam.title}</h2>
        <button onClick={onCancel} className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold">Kembali</button>
      </div>
    </div>
  );
}