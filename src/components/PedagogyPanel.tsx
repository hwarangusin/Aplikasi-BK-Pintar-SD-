import React from 'react';
import { MessageSquare } from 'lucide-react';
import { DESTINY_MATRIX_22_SD, PROFIL_ARKETIPE_SD } from '../data/bkKnowledge';
import type { StudentProfile } from '../types/bk';

interface PedagogyPanelProps {
  siswa: StudentProfile;
  onCopyParentMessage: () => void;
}

export const PedagogyPanel: React.FC<PedagogyPanelProps> = ({
  siswa,
  onCopyParentMessage,
}) => {
  const arketipeHD =
    PROFIL_ARKETIPE_SD[siswa.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
  const m = siswa.matrix;
  const ePribadi = DESTINY_MATRIX_22_SD[m.titikA];
  const eBakat = DESTINY_MATRIX_22_SD[m.titikB];
  const eTujuan = DESTINY_MATRIX_22_SD[m.titikC];
  const eInti = DESTINY_MATRIX_22_SD[m.titikTengah];
  const eRelasi = DESTINY_MATRIX_22_SD[m.titikRelasi];

  const intiLabel = eInti.nama.includes('·')
    ? eInti.nama.split('·')[1].trim()
    : eInti.nama;

  const kekuatanGabungan = [
    ...arketipeHD.kekuatan,
    `Bakat Alami Matrix (#${m.titikB}): ${eBakat.cahaya}`,
    `Gaya Belajar Potensial: ${eBakat.gayaBelajar}`,
  ];

  const tantanganGabungan = [
    ...arketipeHD.tantangan,
    `Area Bimbingan Pribadi (#${m.titikA}): ${ePribadi.bayangan}`,
    `Tantangan Perkembangan (#${m.titikC}): ${eTujuan.bayangan}`,
  ];

  const pendekatanGuruGabungan = [
    ...arketipeHD.pendekatanGuru,
    `Dukung Zona Nyaman Hati (#${m.titikTengah}): Berikan ruang aman sesuai karakter ${intiLabel} agar anak percaya diri.`,
    `Bimbingan Pertemanan (#${m.titikRelasi}): Arahkan dinamika sosial kelas selaras dengan ${eRelasi.nama}.`,
  ];

  const saranOrtuGabungan = [
    ...arketipeHD.saranOrtu,
    `Kenali Kebutuhan Inti Hati Ananda (#${m.titikTengah}): ${eInti.cahaya}`,
  ];

  return (
    <div className="tab-panel-print-show space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="hud-panel rounded-xl p-5 print-break-inside-avoid">
          <div className="pb-3 mb-3 border-b border-slate-800 print:border-slate-200">
            <p className="text-xs font-mono font-semibold text-emerald-300 print:text-emerald-700">
              ASPEK POSITIF
            </p>
            <h3 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-0.5">
              Kekuatan &amp; Potensi Alami Siswa
            </h3>
            <p className="text-xs text-slate-400 print:text-slate-500 mt-1">
              Bakat akademik, sosial, dan emosional yang menonjol saat anak merasa didukung:
            </p>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-300 print:text-slate-700">
            {kekuatanGabungan.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono text-xs font-bold text-emerald-400 print:text-emerald-700 mt-0.5 shrink-0">
                  +
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="hud-panel rounded-xl p-5 print-break-inside-avoid">
          <div className="pb-3 mb-3 border-b border-slate-800 print:border-slate-200">
            <p className="text-xs font-mono font-semibold text-rose-300 print:text-rose-700">
              PERLU PENDAMPINGAN
            </p>
            <h3 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-0.5">
              Tantangan Perilaku &amp; Hambatan Belajar
            </h3>
            <p className="text-xs text-slate-400 print:text-slate-500 mt-1">
              Pemicu anak mudah rewel, bosan, menarik diri, atau sulit mempertahankan fokus:
            </p>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-300 print:text-slate-700">
            {tantanganGabungan.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono text-xs font-bold text-rose-400 print:text-rose-700 mt-0.5 shrink-0">
                  !
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="hud-panel rounded-xl p-6 print-break-inside-avoid">
        <div className="pb-3 mb-4 border-b border-slate-800 print:border-slate-200">
          <p className="text-xs font-mono font-semibold text-cyan-400 print:text-teal-700">
            REKOMENDASI KELAS
          </p>
          <h3 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-0.5">
            Strategi Pendekatan Guru di Kelas
          </h3>
          <p className="text-xs text-slate-400 print:text-slate-500 mt-1">
            Langkah konkret pengelolaan kelas, metode pujian, dan pemberian tugas belajar
          </p>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-300 print:text-slate-700">
          {pendekatanGuruGabungan.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <span className="font-mono tabular-nums text-xs font-bold text-cyan-400 print:text-teal-700 mt-0.5 shrink-0">
                0{idx + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="hud-panel rounded-xl p-6 print-break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-800 print:border-slate-200">
          <div>
            <p className="text-xs font-mono font-semibold text-amber-300 print:text-amber-800">
              SINERGI RUMAH &amp; SEKOLAH
            </p>
            <h3 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-0.5">
              Saran Pola Asuh untuk Orang Tua
            </h3>
            <p className="text-xs text-slate-400 print:text-slate-500 mt-1">
              Panduan praktis pendampingan di rumah yang hangat &amp; siap dikirim via WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyParentMessage}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 no-print focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Salin Pesan untuk Orang Tua</span>
          </button>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-300 print:text-slate-700">
          {saranOrtuGabungan.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <span className="font-mono tabular-nums text-xs font-bold text-amber-400 print:text-amber-700 mt-0.5 shrink-0">
                0{idx + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
