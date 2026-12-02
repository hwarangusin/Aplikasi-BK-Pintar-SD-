import React from 'react';
import { PROFIL_ARKETIPE_SD } from '../data/bkKnowledge';
import type { HumanDesignData } from '../types/bk';

interface HumanDesignPanelProps {
  hd: HumanDesignData;
}

export const HumanDesignPanel: React.FC<HumanDesignPanelProps> = ({ hd }) => {
  const arketipe = PROFIL_ARKETIPE_SD[hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;

  return (
    <section className="tab-panel-print-show hud-panel rounded-xl p-6 print-break-inside-avoid space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-cyan-500/15 print:border-slate-200">
        <div>
          <p className="text-xs font-mono font-semibold text-cyan-400 print:text-teal-700">
            PILAR 1 · PETA RITME ENERGI
          </p>
          <h3 className="font-display text-lg font-bold text-slate-100 print:text-slate-900 mt-0.5">
            Profil Human Design Anak SD
          </h3>
        </div>
        <span className="text-xs font-mono font-semibold text-amber-400 print:text-teal-800">
          Profil {hd.profilPeran.kode}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg hud-subpanel border-cyan-500/25">
          <p className="text-xs font-semibold text-cyan-300 print:text-teal-800">
            Tipe Energi Utama
          </p>
          <h4 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-1">
            {arketipe.judulTipe}
          </h4>
          <p className="text-xs text-slate-300 print:text-slate-600 mt-1.5 leading-relaxed">
            {arketipe.deskripsiTipe}
          </p>
        </div>

        <div className="p-4 rounded-lg hud-subpanel border-sky-500/25">
          <p className="text-xs font-semibold text-sky-300 print:text-sky-800">
            Strategi Belajar &amp; Bersosialisasi
          </p>
          <h4 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-1">
            {arketipe.strategiJudul}
          </h4>
          <p className="text-xs text-slate-300 print:text-slate-600 mt-1.5 leading-relaxed">
            {arketipe.strategiIsi}
          </p>
        </div>

        <div className="p-4 rounded-lg hud-subpanel border-amber-500/25">
          <p className="text-xs font-semibold text-amber-300 print:text-amber-800">
            Otoritas Batin (Cara Mengambil Keputusan)
          </p>
          <h4 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-1">
            {hd.otoritas.nama}
          </h4>
          <p className="text-xs text-slate-300 print:text-slate-600 mt-1.5 leading-relaxed">
            {hd.otoritas.isi}
          </p>
        </div>

        <div className="p-4 rounded-lg hud-subpanel border-indigo-500/25">
          <p className="text-xs font-semibold text-indigo-300 print:text-indigo-800">
            Profil Peran Belajar di Kelas
          </p>
          <h4 className="font-display text-base font-bold text-slate-100 print:text-slate-900 mt-1">
            {hd.profilPeran.nama}
          </h4>
          <p className="text-xs text-slate-300 print:text-slate-600 mt-1.5 leading-relaxed">
            {hd.profilPeran.isi}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-800 print:border-slate-200">
        <p className="text-xs font-semibold text-slate-300 print:text-slate-700 mb-3">
          Status 5 Pusat Energi Utama (Terdefinisi = Stabil Alami · Terbuka = Peka &amp; Fleksibel)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {hd.pusatEnergi.map((pusat) => {
            const isDef = pusat.status === 'Terdefinisi';
            return (
              <div
                key={pusat.nama}
                className={`p-3 rounded-lg border text-xs print:bg-slate-50 print:border-slate-200 ${
                  isDef
                    ? 'bg-cyan-950/35 border-cyan-500/35'
                    : 'bg-[#09111f] border-slate-700/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-bold text-slate-100 print:text-slate-800 truncate">
                    {pusat.nama.split(' ')[0]}
                  </span>
                </div>
                <p
                  className={`text-[11px] font-mono font-semibold mb-1 ${
                    isDef
                      ? 'text-cyan-300 print:text-teal-800'
                      : 'text-slate-400 print:text-slate-600'
                  }`}
                >
                  {isDef ? '■ Terdefinisi' : '□ Terbuka'}
                </p>
                <p className="text-[11px] text-slate-400 print:text-slate-600 leading-snug">
                  {pusat.ket}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
