import React, { useMemo } from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import {
  KELAS_SD_OPTIONS,
  NAMA_BULAN,
  PROFIL_ARKETIPE_SD,
} from '../data/bkKnowledge';
import type { StudentFormValues } from '../types/bk';
import {
  hitungAnalisisLengkapSD,
  isTanggalValid,
} from '../utils/analysisEngine';

interface StudentFormProps {
  values: StudentFormValues;
  errorMessage: string;
  autoLivePreview: boolean;
  onToggleAutoLivePreview: () => void;
  onChange: (field: keyof StudentFormValues, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  values,
  errorMessage,
  autoLivePreview,
  onToggleAutoLivePreview,
  onChange,
  onSubmit,
  onLoadSample,
  onReset,
}) => {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear - 5; y >= currentYear - 14; y--) {
    years.push(y);
  }

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const isEditing = Boolean(values.editId);

  const liveTelemetry = useMemo(() => {
    const tgl = Number(values.tgl);
    const bln = Number(values.bln);
    const thn = Number(values.thn);
    if (!tgl || !bln || !thn || !isTanggalValid(tgl, bln, thn)) {
      return null;
    }
    const analysis = hitungAnalisisLengkapSD(
      tgl,
      bln,
      thn,
      values.jamLahir || '12:00',
    );
    const arketipe =
      PROFIL_ARKETIPE_SD[analysis.hd.tipeKey] || PROFIL_ARKETIPE_SD.Generator;
    return {
      tipeLabel: arketipe.labelPendek,
      profilKode: analysis.hd.profilPeran.kode,
      matrix: analysis.matrix,
    };
  }, [values.tgl, values.bln, values.thn, values.jamLahir]);

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-[#060b14] text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none text-sm transition-colors';

  const selectClass =
    'w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#060b14] text-slate-100 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none text-sm transition-colors';

  return (
    <section className="lg:col-span-5 hud-panel rounded-xl p-6 no-print">
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-cyan-500/15">
        <div>
          <p className="text-xs font-mono font-semibold text-cyan-400">
            MODUL INPUT &amp; KALKULASI OTOMATIS
          </p>
          <h2 className="font-display text-lg font-bold text-slate-100 mt-0.5">
            Data &amp; Kelahiran Siswa
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Pemetaan Human Design &amp; Destiny Matrix dihitung otomatis secara real-time
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadSample}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/35 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          <span>Contoh Data Siswa</span>
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="nama-siswa"
            className="block text-sm font-semibold text-slate-200 mb-1.5"
          >
            Nama Lengkap Siswa <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            id="nama-siswa"
            required
            value={values.nama}
            onChange={(e) => onChange('nama', e.target.value)}
            placeholder="Contoh: Aisyah Putri Maharani"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="kelas-siswa"
              className="block text-sm font-semibold text-slate-200 mb-1.5"
            >
              Kelas SD <span className="text-rose-400">*</span>
            </label>
            <select
              id="kelas-siswa"
              required
              value={values.kelas}
              onChange={(e) => onChange('kelas', e.target.value)}
              className={selectClass}
            >
              <option value="" disabled>
                Pilih kelas...
              </option>
              {KELAS_SD_OPTIONS.map((kelas) => (
                <option key={kelas} value={kelas}>
                  {kelas}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="gender-siswa"
              className="block text-sm font-semibold text-slate-200 mb-1.5"
            >
              Jenis Kelamin <span className="text-rose-400">*</span>
            </label>
            <select
              id="gender-siswa"
              required
              value={values.gender}
              onChange={(e) =>
                onChange('gender', e.target.value as 'Perempuan' | 'Laki-laki')
              }
              className={selectClass}
            >
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-200 mb-1.5">
            Tanggal, Bulan &amp; Tahun Lahir <span className="text-rose-400">*</span>
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="tgl-lahir" className="sr-only">
                Tanggal Lahir
              </label>
              <select
                id="tgl-lahir"
                required
                value={values.tgl}
                onChange={(e) => onChange('tgl', e.target.value)}
                className={`${selectClass} font-mono tabular-nums`}
              >
                <option value="" disabled>
                  Tgl
                </option>
                {days.map((d) => (
                  <option key={d} value={String(d)}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bln-lahir" className="sr-only">
                Bulan Lahir
              </label>
              <select
                id="bln-lahir"
                required
                value={values.bln}
                onChange={(e) => onChange('bln', e.target.value)}
                className={selectClass}
              >
                <option value="" disabled>
                  Bulan
                </option>
                {NAMA_BULAN.slice(1).map((bulan, idx) => (
                  <option key={bulan} value={String(idx + 1)}>
                    {bulan}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="thn-lahir" className="sr-only">
                Tahun Lahir
              </label>
              <select
                id="thn-lahir"
                required
                value={values.thn}
                onChange={(e) => onChange('thn', e.target.value)}
                className={`${selectClass} font-mono tabular-nums`}
              >
                <option value="" disabled>
                  Tahun
                </option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="jam-lahir"
              className="block text-sm font-semibold text-slate-200"
            >
              Jam Lahir <span className="text-xs font-normal text-slate-400">(Opsional)</span>
            </label>
            <span className="text-xs font-mono tabular-nums text-cyan-300 font-medium">
              Default: 12:00
            </span>
          </div>
          <input
            type="time"
            id="jam-lahir"
            value={values.jamLahir}
            onChange={(e) => onChange('jamLahir', e.target.value || '12:00')}
            className={`${inputClass} font-mono tabular-nums`}
          />
          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Mengisi jam lahir yang akurat membantu ketajaman profil Human Design; nilai bawaan{' '}
            <strong className="font-mono text-slate-200">12:00</strong> tetap memetakan Destiny Matrix &amp; karakter inti anak dengan konsisten.
          </p>
        </div>

        <div>
          <label
            htmlFor="observasi-awal"
            className="block text-sm font-semibold text-slate-200 mb-1.5"
          >
            Catatan Observasi Awal Guru{' '}
            <span className="text-xs font-normal text-slate-400">(Opsional)</span>
          </label>
          <textarea
            id="observasi-awal"
            rows={2}
            value={values.observasiAwal}
            onChange={(e) => onChange('observasiAwal', e.target.value)}
            placeholder="Contoh: Anak tampak pendiam saat pelajaran berhitung, namun sangat aktif bercerita saat menggambar..."
            className={inputClass}
          />
        </div>

        {/* Panel Kalkulasi Otomatis Real-Time */}
        {liveTelemetry && (
          <div className="p-3.5 rounded-xl bg-[#091526] border border-cyan-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-cyan-300">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>KALKULASI OTOMATIS REAL-TIME</span>
              </div>
              <button
                type="button"
                onClick={onToggleAutoLivePreview}
                className={`text-[11px] font-semibold px-2 py-0.5 rounded border transition-colors ${
                  autoLivePreview
                    ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {autoLivePreview ? 'Pratinjau 3D Langsung: Aktif' : 'Aktifkan Pratinjau 3D'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-200">
              <span>
                Tipe: <strong className="text-cyan-300">{liveTelemetry.tipeLabel}</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span>
                Profil: <strong className="text-indigo-300">{liveTelemetry.profilKode}</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span>
                Matrix:{' '}
                <strong className="text-amber-300">
                  {liveTelemetry.matrix.titikA}-{liveTelemetry.matrix.titikB}-{liveTelemetry.matrix.titikC} (Inti #{liveTelemetry.matrix.titikTengah})
                </strong>
              </span>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs font-medium"
          >
            {errorMessage}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEditing ? 'Perbarui Profil & Simpan' : 'Simpan Profil & Matriks'}
            </span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            Bersihkan
          </button>
        </div>
      </form>
    </section>
  );
};
