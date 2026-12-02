import React, { useState } from 'react';
import { Box, Grid2x2 } from 'lucide-react';
import { DESTINY_MATRIX_22_SD } from '../data/bkKnowledge';
import type { DestinyMatrixData, MatrixNodeKey } from '../types/bk';
import { JarvisMatrix3D } from './JarvisMatrix3D';

interface DestinyMatrixPanelProps {
  matrix: DestinyMatrixData;
  selectedNode: MatrixNodeKey;
  onSelectNode: (node: MatrixNodeKey) => void;
}

export const DestinyMatrixPanel: React.FC<DestinyMatrixPanelProps> = ({
  matrix,
  selectedNode,
  onSelectNode,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const petaSimpul: Record<
    MatrixNodeKey,
    { label: string; accentClass: string; angka: number; peran: string }
  > = {
    kepribadian: {
      label: 'Titik A (Kiri) · Kepribadian Utama',
      accentClass: 'text-teal-300',
      angka: matrix.titikA,
      peran:
        'Menggambarkan watak dasar dan cara anak mengekspresikan dirinya sehari-hari di kelas.',
    },
    bakat: {
      label: 'Titik B (Atas) · Bakat & Kecerdasan Alami',
      accentClass: 'text-sky-300',
      angka: matrix.titikB,
      peran:
        'Menunjukkan gaya belajar alami, kreativitas, dan talenta bawaan anak sejak lahir.',
    },
    tujuan: {
      label: 'Titik C (Kanan) · Tujuan & Tugas Belajar',
      accentClass: 'text-indigo-300',
      angka: matrix.titikC,
      peran:
        'Menunjukkan keterampilan karakter dan misi sosial yang sedang dilatih anak selama masa SD.',
    },
    inti: {
      label: 'Titik Tengah · Zona Nyaman & Inti Hati',
      accentClass: 'text-amber-300',
      angka: matrix.titikTengah,
      peran:
        'Menunjukkan kondisi emosional yang membuat anak merasa aman, diterima, dan percaya diri.',
    },
    relasi: {
      label: 'Garis Relasi · Harmoni Sosial & Pertemanan',
      accentClass: 'text-emerald-300',
      angka: matrix.titikRelasi,
      peran:
        'Menggambarkan cara anak bergaul dengan teman sebaya serta menyikapi perbedaan di kelas.',
    },
  };

  const infoAktif = petaSimpul[selectedNode] || petaSimpul.inti;
  const energiAktif =
    DESTINY_MATRIX_22_SD[infoAktif.angka] || DESTINY_MATRIX_22_SD[1];

  const daftarKartu: Array<{
    kunci: MatrixNodeKey;
    label: string;
    angka: number;
    surfaceClass: string;
    numClass: string;
    spanTwo?: boolean;
  }> = [
    {
      kunci: 'kepribadian',
      label: '1. Energi Kepribadian Utama (Titik A)',
      angka: matrix.titikA,
      surfaceClass: 'border-teal-500/25 bg-[#0f192d] hover:border-teal-400/50',
      numClass: 'text-teal-300',
    },
    {
      kunci: 'bakat',
      label: '2. Energi Bakat & Kecerdasan Alami (Titik B)',
      angka: matrix.titikB,
      surfaceClass: 'border-sky-500/25 bg-[#0f192d] hover:border-sky-400/50',
      numClass: 'text-sky-300',
    },
    {
      kunci: 'tujuan',
      label: '3. Energi Tujuan & Tugas Belajar (Titik C)',
      angka: matrix.titikC,
      surfaceClass: 'border-indigo-500/25 bg-[#0f192d] hover:border-indigo-400/50',
      numClass: 'text-indigo-300',
    },
    {
      kunci: 'inti',
      label: '4. Energi Zona Nyaman & Inti Hati (Center)',
      angka: matrix.titikTengah,
      surfaceClass: 'border-amber-500/25 bg-[#0f192d] hover:border-amber-400/50',
      numClass: 'text-amber-300',
    },
    {
      kunci: 'relasi',
      label: '5. Energi Harmoni Sosial & Pertemanan',
      angka: matrix.titikRelasi,
      surfaceClass: 'border-emerald-500/25 bg-[#0f192d] hover:border-emerald-400/50',
      numClass: 'text-emerald-300',
      spanTwo: true,
    },
  ];

  const renderOktagramSvg = (forPrintOnly = false) => (
    <div
      className={
        forPrintOnly
          ? 'hidden print:flex flex-col items-center'
          : 'flex flex-col items-center w-full'
      }
    >
      <svg
        viewBox="0 0 340 340"
        className="w-full max-w-[320px] h-auto select-none"
        role="img"
        aria-label="Diagram Oktagram Destiny Matrix Siswa"
      >
        <defs>
          <linearGradient id="grad-square-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="grad-diamond-indigo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        <circle
          cx="170"
          cy="170"
          r="132"
          fill="none"
          stroke={forPrintOnly ? '#94a3b8' : '#334155'}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        <polygon
          points="170,38 302,170 170,302 38,170"
          fill="url(#grad-diamond-indigo)"
          stroke="#6366f1"
          strokeWidth="2"
        />

        <polygon
          points="77,77 263,77 263,263 77,263"
          fill="url(#grad-square-cyan)"
          stroke="#22d3ee"
          strokeWidth="2"
        />

        <line
          x1="38"
          y1="170"
          x2="302"
          y2="170"
          stroke={forPrintOnly ? '#94a3b8' : '#475569'}
          strokeWidth="1.4"
        />
        <line
          x1="170"
          y1="38"
          x2="170"
          y2="302"
          stroke={forPrintOnly ? '#94a3b8' : '#475569'}
          strokeWidth="1.4"
        />
        <line
          x1="77"
          y1="77"
          x2="263"
          y2="263"
          stroke={forPrintOnly ? '#cbd5e1' : '#334155'}
          strokeWidth="1.2"
        />
        <line
          x1="263"
          y1="77"
          x2="77"
          y2="263"
          stroke={forPrintOnly ? '#cbd5e1' : '#334155'}
          strokeWidth="1.2"
        />

        <text
          x="170"
          y="15"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill={forPrintOnly ? '#0369a1' : '#38bdf8'}
        >
          B · BAKAT ALAMI
        </text>
        <text
          x="170"
          y="332"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill={forPrintOnly ? '#b45309' : '#fbbf24'}
        >
          D · FONDASI DIRI
        </text>
        <text
          x="14"
          y="148"
          textAnchor="start"
          fontSize="9"
          fontWeight="700"
          fill={forPrintOnly ? '#0f766e' : '#2dd4bf'}
        >
          A · PRIBADI
        </text>
        <text
          x="326"
          y="148"
          textAnchor="end"
          fontSize="9"
          fontWeight="700"
          fill={forPrintOnly ? '#4338ca' : '#818cf8'}
        >
          C · TUGAS
        </text>

        {/* Simpul Sudut Sekunder */}
        {[
          { x: 77, y: 77, val: matrix.sudutTL, key: 'TL' },
          { x: 263, y: 77, val: matrix.sudutTR, key: 'TR' },
          { x: 263, y: 263, val: matrix.sudutBR, key: 'BR' },
          { x: 77, y: 263, val: matrix.sudutBL, key: 'BL' },
        ].map((node) => (
          <g
            key={node.key}
            className="matrix-node"
            onClick={() => onSelectNode('relasi')}
            role="button"
            tabIndex={0}
            aria-label={`Simpul harmoni ${node.val}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectNode('relasi');
              }
            }}
          >
            <circle
              cx={node.x}
              cy={node.y}
              r="15"
              fill={forPrintOnly ? '#ffffff' : '#0b1322'}
              stroke="#22d3ee"
              strokeWidth="2"
            />
            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={forPrintOnly ? '#0f766e' : '#67e8f9'}
            >
              {node.val}
            </text>
          </g>
        ))}

        {/* Simpul Penghubung Dalam */}
        <g
          className="matrix-node"
          onClick={() => onSelectNode('relasi')}
          role="button"
          tabIndex={0}
          aria-label={`Simpul dalam kiri ${matrix.dalamKiri}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('relasi');
            }
          }}
        >
          <circle
            cx="104"
            cy="170"
            r="14"
            fill={forPrintOnly ? '#ecfdf5' : '#052e2b'}
            stroke="#10b981"
            strokeWidth="1.8"
          />
          <text
            x="104"
            y="174"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={forPrintOnly ? '#065f46' : '#6ee7b7'}
          >
            {matrix.dalamKiri}
          </text>
        </g>

        <g
          className={`matrix-node ${selectedNode === 'relasi' ? 'matrix-node-active' : ''}`}
          onClick={() => onSelectNode('relasi')}
          role="button"
          tabIndex={0}
          aria-label={`Simpul harmoni sosial ${matrix.titikRelasi}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('relasi');
            }
          }}
        >
          <circle
            cx="236"
            cy="170"
            r="14"
            fill={forPrintOnly ? '#ecfdf5' : '#052e2b'}
            stroke="#10b981"
            strokeWidth={selectedNode === 'relasi' ? '3' : '1.8'}
          />
          <text
            x="236"
            y="174"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={forPrintOnly ? '#065f46' : '#6ee7b7'}
          >
            {matrix.titikRelasi}
          </text>
        </g>

        {/* Titik A: Kiri */}
        <g
          className={`matrix-node ${selectedNode === 'kepribadian' ? 'matrix-node-active' : ''}`}
          onClick={() => onSelectNode('kepribadian')}
          role="button"
          tabIndex={0}
          aria-label={`Titik A Kepribadian Utama: ${matrix.titikA}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('kepribadian');
            }
          }}
        >
          <circle
            cx="38"
            cy="170"
            r="21"
            fill="#0d9488"
            stroke={selectedNode === 'kepribadian' ? '#fde68a' : '#e2e8f0'}
            strokeWidth={selectedNode === 'kepribadian' ? '3.5' : '2'}
          />
          <text x="38" y="175" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
            {matrix.titikA}
          </text>
        </g>

        {/* Titik B: Atas */}
        <g
          className={`matrix-node ${selectedNode === 'bakat' ? 'matrix-node-active' : ''}`}
          onClick={() => onSelectNode('bakat')}
          role="button"
          tabIndex={0}
          aria-label={`Titik B Bakat Alami: ${matrix.titikB}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('bakat');
            }
          }}
        >
          <circle
            cx="170"
            cy="38"
            r="21"
            fill="#0284c7"
            stroke={selectedNode === 'bakat' ? '#fde68a' : '#e2e8f0'}
            strokeWidth={selectedNode === 'bakat' ? '3.5' : '2'}
          />
          <text x="170" y="43" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
            {matrix.titikB}
          </text>
        </g>

        {/* Titik C: Kanan */}
        <g
          className={`matrix-node ${selectedNode === 'tujuan' ? 'matrix-node-active' : ''}`}
          onClick={() => onSelectNode('tujuan')}
          role="button"
          tabIndex={0}
          aria-label={`Titik C Tugas Belajar: ${matrix.titikC}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('tujuan');
            }
          }}
        >
          <circle
            cx="302"
            cy="170"
            r="21"
            fill="#4f46e5"
            stroke={selectedNode === 'tujuan' ? '#fde68a' : '#e2e8f0'}
            strokeWidth={selectedNode === 'tujuan' ? '3.5' : '2'}
          />
          <text x="302" y="175" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">
            {matrix.titikC}
          </text>
        </g>

        {/* Titik D: Bawah */}
        <g
          className="matrix-node"
          onClick={() => onSelectNode('relasi')}
          role="button"
          tabIndex={0}
          aria-label={`Titik D Fondasi Diri: ${matrix.titikD}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('relasi');
            }
          }}
        >
          <circle cx="170" cy="302" r="20" fill="#d97706" stroke="#e2e8f0" strokeWidth="2" />
          <text x="170" y="307" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
            {matrix.titikD}
          </text>
        </g>

        {/* Titik Tengah / Inti Hati */}
        <g
          className={`matrix-node ${selectedNode === 'inti' ? 'matrix-node-active' : ''}`}
          onClick={() => onSelectNode('inti')}
          role="button"
          tabIndex={0}
          aria-label={`Titik Tengah Inti Hati: ${matrix.titikTengah}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode('inti');
            }
          }}
        >
          <circle
            cx="170"
            cy="170"
            r="26"
            fill="#f59e0b"
            stroke={selectedNode === 'inti' ? '#ffffff' : '#0f172a'}
            strokeWidth="3"
          />
          <text x="170" y="176" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
            {matrix.titikTengah}
          </text>
        </g>
      </svg>

      <div className="mt-2.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-400 print:text-slate-600">
        <span>
          <strong className="text-teal-300 print:text-teal-700">A</strong> Pribadi
        </span>
        <span>·</span>
        <span>
          <strong className="text-sky-300 print:text-sky-700">B</strong> Bakat
        </span>
        <span>·</span>
        <span>
          <strong className="text-indigo-300 print:text-indigo-700">C</strong> Tugas Belajar
        </span>
        <span>·</span>
        <span>
          <strong className="text-amber-300 print:text-amber-700">Tengah</strong> Inti Hati
        </span>
        <span>·</span>
        <span>
          <strong className="text-emerald-300 print:text-emerald-700">Hijau</strong> Harmoni Sosial
        </span>
      </div>
    </div>
  );

  return (
    <section className="tab-panel-print-show hud-panel rounded-xl p-6 print-break-inside-avoid space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-cyan-500/15 print:border-slate-200">
        <div>
          <p className="text-xs font-mono font-semibold text-cyan-400 print:text-indigo-700">
            PILAR 2 · PETA POTENSI 22 ENERGI UTAMA
          </p>
          <h3 className="font-display text-lg font-bold text-slate-100 print:text-slate-900 mt-0.5">
            Destiny Matrix Holografis (Matriks Potensi Anak SD)
          </h3>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#060b14] border border-cyan-500/20 no-print self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              viewMode === '3d'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hologram 3D</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('2d')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              viewMode === '2d'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Diagram 2D</span>
          </button>
        </div>
      </div>

      {/* Viewport 3D / Diagram 2D + Kartu Sorotan Interaktif */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 flex flex-col">
          <div className="no-print w-full">
            {viewMode === '3d' ? (
              <JarvisMatrix3D
                matrix={matrix}
                selectedNode={selectedNode}
                onSelectNode={onSelectNode}
                onSwitchTo2D={() => setViewMode('2d')}
              />
            ) : (
              <div className="hud-subpanel rounded-xl p-4 flex flex-col items-center justify-center min-h-[380px] sm:min-h-[420px]">
                {renderOktagramSvg(false)}
              </div>
            )}
          </div>
          {/* Versi Cetak 2D selalu tampil saat mencetak laporan */}
          {renderOktagramSvg(true)}
        </div>

        {/* Panel Sorotan Simpul Terpilih */}
        <div className="xl:col-span-5 hud-subpanel rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-slate-700/70 print:border-slate-200">
              <span className={`text-xs font-bold ${infoAktif.accentClass} print:text-indigo-800`}>
                {infoAktif.label}
              </span>
              <span className="font-mono tabular-nums text-base font-bold text-amber-400 print:text-indigo-700 shrink-0">
                Energi #{infoAktif.angka}
              </span>
            </div>

            <div>
              <h4 className="font-display text-base font-bold text-slate-100 print:text-slate-900">
                {energiAktif.nama}
              </h4>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-1.5 leading-relaxed">
                {infoAktif.peran}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-lg bg-emerald-950/35 border border-emerald-500/30 print:bg-emerald-50 print:border-emerald-200 text-xs text-emerald-100 print:text-emerald-950 leading-relaxed">
              <strong className="text-emerald-300 print:text-emerald-900 block mb-0.5">
                Potensi Positif (Cahaya)
              </strong>
              {energiAktif.cahaya}
            </div>

            <div className="p-3.5 rounded-lg bg-rose-950/35 border border-rose-500/30 print:bg-rose-50 print:border-rose-200 text-xs text-rose-100 print:text-rose-950 leading-relaxed">
              <strong className="text-rose-300 print:text-rose-900 block mb-0.5">
                Area Bimbingan (Bayangan)
              </strong>
              {energiAktif.bayangan}
            </div>
          </div>
        </div>
      </div>

      {/* 5 Kartu Rincian Energi Destiny Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {daftarKartu.map((item) => {
          const energi = DESTINY_MATRIX_22_SD[item.angka] || DESTINY_MATRIX_22_SD[1];
          const isSelected = selectedNode === item.kunci;
          return (
            <button
              key={item.kunci}
              type="button"
              onClick={() => onSelectNode(item.kunci)}
              className={`text-left p-4 rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 print:bg-white print:border-slate-200 ${
                item.surfaceClass
              } ${item.spanTwo ? 'md:col-span-2' : ''} ${
                isSelected ? 'ring-1 ring-amber-400 border-amber-400/70' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-300 print:text-slate-600">
                  {item.label}
                </span>
                <span
                  className={`font-mono tabular-nums text-xs font-bold ${item.numClass} print:text-indigo-800`}
                >
                  #{item.angka}
                </span>
              </div>
              <h4 className="font-display text-sm font-bold text-slate-100 print:text-slate-900">
                {energi.nama}
              </h4>
              <p className="text-xs text-slate-300 print:text-slate-700 mt-1.5 leading-relaxed">
                <strong className="text-emerald-300 print:text-emerald-800">Potensi:</strong>{' '}
                {energi.cahaya}
              </p>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-1 leading-relaxed">
                <strong className="text-rose-300 print:text-rose-800">Perlu Bimbingan:</strong>{' '}
                {energi.bayangan}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
