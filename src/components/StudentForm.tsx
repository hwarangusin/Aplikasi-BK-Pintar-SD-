import React from 'react';
import { Lightbulb } from 'lucide-react';
import { KELAS_SD_OPTIONS, NAMA_BULAN } from '../data/bkKnowledge';
import type { StudentFormValues } from '../types/bk';

interface StudentFormProps {
  values: StudentFormValues;
  errorMessage: string;
  onChange: (field: keyof StudentFormValues, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  values,
  errorMessage,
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

  return (
    <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 no-print">
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-200/80">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Data &amp; Kelahiran Siswa
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Lengkapi identitas siswa untuk menghitung Human Design &amp; Destiny Matrix
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadSample}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          Contoh Data Siswa
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="nama-siswa"
            className="block text-sm font-semibold text-slate-700 mb-1.5"
          >
            Nama Lengkap Siswa <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            id="nama-siswa"
            required
            value={values.nama}
            onChange={(e) => onChange('nama', e.target.value)}
            placeholder="Contoh: Aisyah Putri Maharani"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="kelas-siswa"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Kelas SD <span className="text-rose-600">*</span>
            </label>
            <select
              id="kelas-siswa"
              required
              value={values.kelas}
              onChange={(e) => onChange('kelas', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 bg-white transition-colors"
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
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Jenis Kelamin <span className="text-rose-600">*</span>
            </label>
            <select
              id="gender-siswa"
              required
              value={values.gender}
              onChange={(e) =>
                onChange('gender', e.target.value as 'Perempuan' | 'Laki-laki')
              }
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 bg-white transition-colors"
            >
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-700 mb-1.5">
            Tanggal, Bulan &amp; Tahun Lahir <span className="text-rose-600">*</span>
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
                className="w-full px-2.5 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 bg-white font-mono tabular-nums transition-colors"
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
                className="w-full px-2.5 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 bg-white transition-colors"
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
                className="w-full px-2.5 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 bg-white font-mono tabular-nums transition-colors"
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
              className="block text-sm font-semibold text-slate-700"
            >
              Jam Lahir <span className="text-xs font-normal text-slate-500">(Opsional)</span>
            </label>
            <span className="text-xs font-mono tabular-nums text-teal-800 font-medium">
              Default: 12:00
            </span>
          </div>
          <input
            type="time"
            id="jam-lahir"
            value={values.jamLahir}
            onChange={(e) => onChange('jamLahir', e.target.value || '12:00')}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 font-mono tabular-nums transition-colors"
          />
          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
            Mengisi jam lahir yang akurat membantu ketajaman profil Human Design; jika belum diketahui, nilai bawaan{' '}
            <strong className="font-mono text-slate-700">12:00</strong> tetap memetakan Destiny Matrix &amp; karakter inti anak dengan konsisten.
          </p>
        </div>

        <div>
          <label
            htmlFor="observasi-awal"
            className="block text-sm font-semibold text-slate-700 mb-1.5"
          >
            Catatan Observasi Awal Guru{' '}
            <span className="text-xs font-normal text-slate-500">(Opsional)</span>
          </label>
          <textarea
            id="observasi-awal"
            rows={2}
            value={values.observasiAwal}
            onChange={(e) => onChange('observasiAwal', e.target.value)}
            placeholder="Contoh: Anak tampak pendiam saat pelajaran berhitung, namun sangat aktif bercerita saat menggambar..."
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
          >
            {errorMessage}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          >
            <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEditing ? 'Perbarui Profil & Matriks' : 'Analisis Karakter & Matriks'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            Bersihkan
          </button>
        </div>
      </form>
    </section>
  );
};
