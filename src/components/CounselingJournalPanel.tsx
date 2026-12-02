import React, { useState } from 'react';
import type { JournalEntry } from '../types/bk';

interface CounselingJournalPanelProps {
  studentName: string;
  entries: JournalEntry[];
  onAddEntry: (tanggal: string, topik: string, isi: string) => void;
  onDeleteEntry: (entryId: string) => void;
}

export const CounselingJournalPanel: React.FC<CounselingJournalPanelProps> = ({
  studentName,
  entries,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [tanggal, setTanggal] = useState<string>(
    () => new Date().toISOString().split('T')[0],
  );
  const [topik, setTopik] = useState<string>('');
  const [isi, setIsi] = useState<string>('');
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(
    null,
  );

  const handleAdd = () => {
    if (!topik.trim() && !isi.trim()) {
      setFeedback({
        text: 'Mohon isi topik atau catatan observasi terlebih dahulu.',
        isError: true,
      });
      return;
    }

    onAddEntry(
      tanggal || new Date().toISOString().split('T')[0],
      topik.trim() || 'Observasi Perkembangan Siswa',
      isi.trim() || '(Tidak ada detail tambahan)',
    );
    setTopik('');
    setIsi('');
    setFeedback({ text: 'Catatan jurnal BK berhasil ditambahkan.' });
  };

  return (
    <section className="tab-panel-print-show bg-white rounded-xl border border-slate-200 p-6 print-break-inside-avoid space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Jurnal Observasi &amp; Konseling BK Siswa
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Rekam jejak sesi konseling singkat, dinamika perilaku, dan tindak lanjut pendampingan
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums font-semibold text-teal-800">
          {entries.length} Catatan
        </span>
      </div>

      {/* Form Tambah Entri Jurnal Baru */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="jurnal-tanggal"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Tanggal Sesi / Observasi
            </label>
            <input
              type="date"
              id="jurnal-tanggal"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-xs sm:text-sm bg-white font-mono tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="jurnal-topik"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Topik Konseling / Perilaku
            </label>
            <input
              type="text"
              id="jurnal-topik"
              value={topik}
              onChange={(e) => setTopik(e.target.value)}
              placeholder="Contoh: Penyesuaian teman sebaya / Fokus belajar"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-xs sm:text-sm bg-white"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="jurnal-isi"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Catatan Observasi &amp; Tindak Lanjut
          </label>
          <textarea
            id="jurnal-isi"
            rows={2}
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            placeholder="Tuliskan hasil pengamatan perilaku anak serta kesepakatan tindak lanjut bersama wali kelas/orang tua..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 outline-none text-xs sm:text-sm bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-xs font-medium ${
              feedback?.isError ? 'text-rose-700' : 'text-teal-800'
            }`}
          >
            {feedback?.text || ''}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            + Tambah Catatan Jurnal
          </button>
        </div>
      </div>

      {/* Daftar Riwayat Entri Jurnal Siswa */}
      <div className="space-y-2.5">
        {entries.length === 0 ? (
          <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada riwayat catatan jurnal konseling untuk {studentName}.
          </div>
        ) : (
          entries.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-mono tabular-nums font-semibold text-teal-800">
                    {item.tanggal}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-bold text-slate-900">{item.topik}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.isi}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteEntry(item.id)}
                className="text-xs text-rose-700 hover:text-rose-900 font-semibold shrink-0 no-print focus-visible:outline-none focus-visible:underline"
                title="Hapus catatan"
              >
                Hapus
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
