import {
  DAFTAR_OTORITAS_SD,
  DAFTAR_PROFIL_PERAN_SD,
  DESTINY_MATRIX_22_SD,
  NAMA_BULAN,
  PROFIL_ARKETIPE_SD,
} from '../data/bkKnowledge';
import type {
  DestinyMatrixData,
  EnergyCenter,
  HdTypeKey,
  HumanDesignData,
  StudentProfile,
} from '../types/bk';

export function reduksiKe22(angka: number): number {
  let n = Math.abs(Math.floor(Number(angka) || 0));
  if (n === 0) return 22;
  while (n > 22) {
    n = String(n)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return n === 0 ? 22 : n;
}

export function reduksiSatuDigit(angka: number): number {
  let total = Math.abs(Number(angka) || 0);
  while (total > 9) {
    total = String(total)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return total === 0 ? 9 : total;
}

export function isTanggalValid(tgl: number, bln: number, thn: number): boolean {
  const dateObj = new Date(thn, bln - 1, tgl);
  return (
    dateObj.getFullYear() === thn &&
    dateObj.getMonth() === bln - 1 &&
    dateObj.getDate() === tgl
  );
}

export function hitungUsiaTahun(tgl: number, bln: number, thn: number): number {
  const hariIni = new Date();
  let usia = hariIni.getFullYear() - thn;
  const belumUltah =
    hariIni.getMonth() + 1 < bln ||
    (hariIni.getMonth() + 1 === bln && hariIni.getDate() < tgl);
  if (belumUltah) usia -= 1;
  return Math.max(4, usia);
}

export interface AnalysisResult {
  jamDigunakan: string;
  isJamDefault: boolean;
  kodeProfil: string;
  hd: HumanDesignData;
  matrix: DestinyMatrixData;
}

export function hitungAnalisisLengkapSD(
  tgl: number,
  bln: number,
  thn: number,
  jamLahirStr: string,
): AnalysisResult {
  const jamAman =
    jamLahirStr && /^\d{2}:\d{2}$/.test(jamLahirStr) ? jamLahirStr : '12:00';
  const [jamBagian, menitBagian] = jamAman.split(':').map(Number);

  // BAGIAN A: DESTINY MATRIX (SISTEM KLASIK 1-22)
  const titikA = reduksiKe22(tgl);
  const titikB = reduksiKe22(bln);
  const jumlahDigitTahun = String(thn)
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
  const titikC = reduksiKe22(jumlahDigitTahun);
  const titikD = reduksiKe22(titikA + titikB + titikC);
  const titikTengah = reduksiKe22(titikA + titikB + titikC + titikD);

  const sudutTL = reduksiKe22(titikA + titikB);
  const sudutTR = reduksiKe22(titikB + titikC);
  const sudutBR = reduksiKe22(titikC + titikD);
  const sudutBL = reduksiKe22(titikD + titikA);
  const dalamKiri = reduksiKe22(titikA + titikTengah);
  const titikRelasi = reduksiKe22(titikC + titikD + titikTengah);

  const matrix: DestinyMatrixData = {
    titikA,
    titikB,
    titikC,
    titikD,
    titikTengah,
    titikRelasi,
    sudutTL,
    sudutTR,
    sudutBR,
    sudutBL,
    dalamKiri,
  };

  // BAGIAN B: HUMAN DESIGN GENERATOR DETERMINISTIK
  const yDigit = reduksiSatuDigit(thn);
  const bobotJam = reduksiSatuDigit(
    (jamBagian || 12) + Math.floor((menitBagian || 0) / 15),
  );

  const urutanTipe: HdTypeKey[] = [
    'Generator',
    'Manifesting Generator',
    'Projector',
    'Manifestor',
    'Reflector',
  ];
  const indeksTipe = (tgl * 3 + bln * 5 + yDigit * 7 + bobotJam) % 5;
  const tipeKey = urutanTipe[indeksTipe];

  let indeksOtoritas = (tgl + bln * 2 + bobotJam) % DAFTAR_OTORITAS_SD.length;
  if (tipeKey === 'Reflector') {
    indeksOtoritas = 6;
  } else if (tipeKey === 'Generator' || tipeKey === 'Manifesting Generator') {
    indeksOtoritas = (tgl + bobotJam) % 2 === 0 ? 1 : 0;
  }
  const otoritas = DAFTAR_OTORITAS_SD[indeksOtoritas];

  const indeksProfilPeran =
    (titikA + titikB + bobotJam) % DAFTAR_PROFIL_PERAN_SD.length;
  const profilPeran = DAFTAR_PROFIL_PERAN_SD[indeksProfilPeran];

  const isSakralAktif =
    tipeKey === 'Generator' || tipeKey === 'Manifesting Generator';
  const pusatEnergi: EnergyCenter[] = [
    {
      nama: 'Sakral (Vitalitas)',
      status: isSakralAktif ? 'Terdefinisi' : 'Terbuka',
      ket: isSakralAktif
        ? 'Energi kerja stabil saat antusias'
        : 'Perlu jeda istirahat terukur',
    },
    {
      nama: 'Emosi (Perasaan)',
      status: (titikTengah + bln) % 2 === 0 ? 'Terdefinisi' : 'Terbuka',
      ket:
        (titikTengah + bln) % 2 === 0
          ? 'Punya gelombang rasa khas'
          : 'Sangat peka emosi sekitar',
    },
    {
      nama: 'Kepala (Pikiran)',
      status: (titikB + tgl) % 2 === 0 ? 'Terdefinisi' : 'Terbuka',
      ket:
        (titikB + tgl) % 2 === 0
          ? 'Fokus pada pertanyaan inti'
          : 'Kaya rasa ingin tahu luas',
    },
    {
      nama: 'Tenggorokan (Ekspresi)',
      status: (titikA + bobotJam) % 2 === 0 ? 'Terdefinisi' : 'Terbuka',
      ket:
        (titikA + bobotJam) % 2 === 0
          ? 'Gaya bicara konsisten'
          : 'Luwes menyesuaikan lawan bicara',
    },
    {
      nama: 'Pusat Diri (G-Center)',
      status: (titikC + titikD) % 2 === 0 ? 'Terdefinisi' : 'Terbuka',
      ket:
        (titikC + titikD) % 2 === 0
          ? 'Punya arah minat kuat'
          : 'Sangat dipengaruhi suasana kelas',
    },
  ];

  return {
    jamDigunakan: jamAman,
    isJamDefault: jamAman === '12:00',
    kodeProfil: `HD ${profilPeran.kode} · Matrix ${titikA}-${titikB}-${titikC} (Inti #${titikTengah})`,
    hd: {
      tipeKey,
      otoritas,
      profilPeran,
      pusatEnergi,
    },
    matrix,
  };
}

export function buildRingkasanEksekutif(siswa: StudentProfile): string {
  const arketipeHD =
    PROFIL_ARKETIPE_SD[siswa.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
  const m = siswa.matrix;
  const ePribadi = DESTINY_MATRIX_22_SD[m.titikA];
  const eBakat = DESTINY_MATRIX_22_SD[m.titikB];
  const eInti = DESTINY_MATRIX_22_SD[m.titikTengah];

  return (
    `${siswa.nama} (${siswa.kelas}) memiliki karakter dasar tipe ${arketipeHD.judulTipe} dengan peran belajar ${siswa.hd.profilPeran.nama}. ` +
    `Dalam peta Destiny Matrix, kepribadian utamanya dipengaruhi ${ePribadi.nama} dan bakat alaminya diperkuat oleh ${eBakat.nama}, ` +
    `dengan zona nyaman emosional pada ${eInti.nama}. Secara keseluruhan, ananda akan berkembang optimal ketika guru menggunakan strategi ` +
    `"${arketipeHD.strategiJudul.toLowerCase()}" serta memberi ruang aman sesuai pola belajarnya.`
  );
}

export function buildPesanOrangTuaWA(siswa: StudentProfile): string {
  const arketipeHD =
    PROFIL_ARKETIPE_SD[siswa.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
  const eInti = DESTINY_MATRIX_22_SD[siswa.matrix.titikTengah];
  const eBakat = DESTINY_MATRIX_22_SD[siswa.matrix.titikB];
  const bakatLabel = eBakat.nama.includes('·')
    ? eBakat.nama.split('·')[1].trim()
    : eBakat.nama;

  return [
    `Assalamu'alaikum / Salam hangat Ayah & Bunda dari ananda *${siswa.nama}* (${siswa.kelas}).`,
    '',
    `Melalui pemetaan gaya belajar & potensi karakter di layanan Bimbingan Konseling sekolah, ananda memiliki kecenderungan karakter *${arketipeHD.judulTipe}* dengan kekuatan alami di bidang *${bakatLabel}*.`,
    '',
    `*Tips Pendampingan Hangat di Rumah:*`,
    ...arketipeHD.saranOrtu.map((s) => `• ${s}`),
    `• Kebutuhan Inti Hati Ananda: ${eInti.cahaya}`,
    '',
    `Semoga catatan kecil ini bermanfaat untuk mendampingi ananda belajar dengan gembira di rumah. Terima kasih atas kerja sama Ayah & Bunda.`,
  ].join('\n');
}

export function buildLaporanLengkapText(siswa: StudentProfile): string {
  const arketipeHD =
    PROFIL_ARKETIPE_SD[siswa.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
  const m = siswa.matrix;
  const namaBln = NAMA_BULAN[siswa.bln] || '';

  return [
    `LAPORAN PROFIL KARAKTER SISWA — BK PINTAR SD`,
    `=======================================================`,
    `Nama Siswa : ${siswa.nama} (${siswa.gender})`,
    `Kelas      : ${siswa.kelas} (~${siswa.usia} Tahun)`,
    `Tgl Lahir  : ${siswa.tgl} ${namaBln} ${siswa.thn} | Jam: ${siswa.jamLahir}`,
    `Kode Peta  : ${siswa.kodeProfil}`,
    '',
    `[1] RINGKASAN EKSEKUTIF`,
    buildRingkasanEksekutif(siswa),
    '',
    `[2] HUMAN DESIGN ANAK`,
    `- Tipe Energi  : ${arketipeHD.judulTipe}`,
    `- Strategi     : ${arketipeHD.strategiJudul} — ${arketipeHD.strategiIsi}`,
    `- Otoritas     : ${siswa.hd.otoritas.nama}`,
    `- Profil Peran : ${siswa.hd.profilPeran.nama}`,
    '',
    `[3] DESTINY MATRIX (MATRIKS POTENSI 22 ENERGI)`,
    `- Kepribadian Utama (A) : #${m.titikA} (${DESTINY_MATRIX_22_SD[m.titikA].nama})`,
    `- Bakat Alami (B)       : #${m.titikB} (${DESTINY_MATRIX_22_SD[m.titikB].nama})`,
    `- Tugas Belajar (C)     : #${m.titikC} (${DESTINY_MATRIX_22_SD[m.titikC].nama})`,
    `- Inti Hati (Tengah)    : #${m.titikTengah} (${DESTINY_MATRIX_22_SD[m.titikTengah].nama})`,
    `- Harmoni Sosial        : #${m.titikRelasi} (${DESTINY_MATRIX_22_SD[m.titikRelasi].nama})`,
    '',
    `[4] STRATEGI PENDEKATAN GURU DI KELAS`,
    ...arketipeHD.pendekatanGuru.map((p) => `- ${p}`),
    '',
    `Catatan Etika: Kompas reflektif & empati pedagogis guru, bukan diagnosis medis/psikologis.`,
  ].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback to execCommand below
    }
  }

  const textareaTmp = document.createElement('textarea');
  textareaTmp.value = text;
  textareaTmp.setAttribute('readonly', '');
  textareaTmp.style.position = 'fixed';
  textareaTmp.style.left = '-9999px';
  document.body.appendChild(textareaTmp);
  textareaTmp.select();

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textareaTmp);
  }
  return ok;
}
