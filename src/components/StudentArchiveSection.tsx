import React from 'react';
import {
  HD_TYPE_OPTIONS,
  KELAS_SD_OPTIONS,
  NAMA_BULAN,
  PROFIL_ARKETIPE_SD,
} from '../data/bkKnowledge';
import type { StudentProfile } from '../types/bk';

interface StudentArchiveSectionProps {
  students: StudentProfile[];
  activeStudentId: string | null;
  isCloudMode?: boolean;
  activeJournalsCount?: number;
  searchQuery: string;
  filterClass: string;
  filterType: string;
  onSearchChange: (val: string) => void;
  onFilterClassChange: (val: string) => void;
  onFilterTypeChange: (val: string) => void;
  onSelectStudent: (id: string) => void;
  onEditStudent: (id: string) => void;
  onDeleteStudent: (id: string) => void;
}

export const StudentArchiveSection: React.FC<StudentArchiveSectionProps> = ({
  students,
  activeStudentId,
  isCloudMode = false,
  activeJournalsCount = 0,
  searchQuery,
  filterClass,
  filterType,
  onSearchChange,
  onFilterClassChange,
  onFilterTypeChange,
  onSelectStudent,
  onEditStudent,
  onDeleteStudent,
}) => {
  const query = searchQuery.trim().toLowerCase();
  const filtered = students.filter((siswa) => {
    const tipeKey = siswa.hd?.tipeKey || '';
    const matchName = !query || siswa.nama.toLowerCase().includes(query);
    const matchClass = filterClass === 'ALL' || siswa.kelas === filterClass;
    const matchType = filterType === 'ALL' || tipeKey === filterType;
    return matchName && matchClass && matchType;
  });

  return (
    <section id="daftar-siswa-section" className="hud-panel rounded-xl p-6 no-print">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-cyan-500/15">
        <div>
          <p className="text-xs font-mono font-semibold text-cyan-400">
            BASIS DATA PROFIL SISWA
          </p>
          <h2 className="font-display text-lg font-bold text-slate-100 mt-0.5">
            Arsip Profil Siswa &amp; Filter Kelas
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Cari nama siswa, saring berdasarkan Kelas 1–6 atau Tipe Human Design, buka profil lengkap, atau kelola jurnal BK
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full md:w-auto">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama siswa..."
            aria-label="Cari nama siswa"
            className="px-3.5 py-2 rounded-lg border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none text-sm text-slate-100 bg-[#060b14] placeholder:text-slate-500"
          />

          <select
            value={filterClass}
            onChange={(e) => onFilterClassChange(e.target.value)}
            aria-label="Filter berdasarkan kelas SD"
            className="px-3 py-2 rounded-lg border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none text-sm text-slate-100 bg-[#060b14]"
          >
            <option value="ALL">Semua Kelas SD (1–6)</option>
            {KELAS_SD_OPTIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => onFilterTypeChange(e.target.value)}
            aria-label="Filter berdasarkan tipe Human Design"
            className="px-3 py-2 rounded-lg border border-slate-700 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none text-sm text-slate-100 bg-[#060b14]"
          >
            <option value="ALL">Semua Tipe Human Design</option>
            {HD_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-xl bg-[#09111f] border border-dashed border-slate-700">
          <p className="text-sm font-semibold text-slate-200">
            {students.length === 0
              ? 'Belum ada profil siswa yang tersimpan di arsip.'
              : 'Tidak ada siswa yang sesuai dengan kriteria pencarian atau filter.'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {students.length === 0
              ? 'Gunakan formulir di atas untuk memetakan profil Human Design & Destiny Matrix siswa.'
              : 'Ubah kata kunci pencarian atau pilih "Semua Kelas SD" / "Semua Tipe Human Design".'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((siswa) => {
            const arketipe =
              PROFIL_ARKETIPE_SD[siswa.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
            const isAktif = siswa.id === activeStudentId;
            const namaBln = NAMA_BULAN[siswa.bln] || '';
            const jumlahJurnal = isCloudMode
              ? isAktif
                ? activeJournalsCount
                : null
              : Array.isArray(siswa.jurnalList)
                ? siswa.jurnalList.length
                : 0;

            return (
              <article
                key={siswa.id}
                className={`rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                  isAktif
                    ? 'bg-cyan-950/25 border-cyan-400/70 ring-1 ring-cyan-400/40'
                    : 'bg-[#0f192d] border-slate-700/70 hover:border-cyan-500/40'
                }`}
              >
                <div>
                  <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-400 mb-1.5">
                    <span className="font-semibold text-slate-200">{siswa.kelas}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-cyan-300">{arketipe.labelPendek}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-semibold text-amber-400">
                      Inti #{siswa.matrix.titikTengah}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-slate-100">
                    {siswa.nama}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                    {siswa.tgl} {namaBln} {siswa.thn} · {siswa.kodeProfil}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    Jurnal Konseling BK:{' '}
                    {jumlahJurnal === null ? (
                      <span className="text-slate-500">Buka dasbor untuk lihat</span>
                    ) : (
                      <strong className="font-mono tabular-nums text-slate-200">
                        {jumlahJurnal} catatan
                      </strong>
                    )}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => onSelectStudent(siswa.id)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Buka Dasbor
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditStudent(siswa.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStudent(siswa.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-500/25 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
