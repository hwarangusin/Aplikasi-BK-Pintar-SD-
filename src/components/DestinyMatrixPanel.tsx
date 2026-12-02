import React from 'react';
import { DESTINY_MATRIX_22_SD } from '../data/bkKnowledge';
import type { DestinyMatrixData, MatrixNodeKey } from '../types/bk';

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
  const petaSimpul: Record<
    MatrixNodeKey,
    { label: string; accentClass: string; angka: number; peran: string }
  > = {
    kepribadian: {
      label: 'Titik A (Kiri) · Kepribadian Utama',
      accentClass: 'text-teal-800',
      angka: matrix.titikA,
      peran:
        'Menggambarkan watak dasar dan cara anak mengekspresikan dirinya sehari-hari di kelas.',
    },
    bakat: {
      label: 'Titik B (Atas) · Bakat & Kecerdasan Alami',
      accentClass: 'text-sky-800',
      angka: matrix.titikB,
      peran:
        'Menunjukkan gaya belajar alami, kreativitas, dan talenta bawaan anak sejak lahir.',
    },
    tujuan: {
      label: 'Titik C (Kanan) · Tujuan & Tugas Belajar',
      accentClass: 'text-indigo-800',
      angka: matrix.titikC,
      peran:
        'Menunjukkan keterampilan karakter dan misi sosial yang sedang dilatih anak selama masa SD.',
    },
    inti: {
      label: 'Titik Tengah · Zona Nyaman & Inti Hati',
      accentClass: 'text-amber-800',
      angka: matrix.titikTengah,
      peran:
        'Menunjukkan kondisi emosional yang membuat anak merasa aman, diterima, dan percaya diri.',
    },
    relasi: {
      label: 'Garis Relasi · Harmoni Sosial & Pertemanan',
      accentClass: 'text-emerald-800',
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
      surfaceClass: 'border-teal-200 bg-teal-50/40',
      numClass: 'text-teal-800',
    },
    {
      kunci: 'bakat',
      label: '2. Energi Bakat & Kecerdasan Alami (Titik B)',
      angka: matrix.titikB,
      surfaceClass: 'border-sky-200 bg-sky-50/40',
      numClass: 'text-sky-800',
    },
    {
      kunci: 'tujuan',
      label: '3. Energi Tujuan & Tugas Belajar (Titik C)',
      angka: matrix.titikC,
      surfaceClass: 'border-indigo-200 bg-indigo-50/40',
      numClass: 'text-indigo-800',
    },
    {
      kunci: 'inti',
      label: '4. Energi Zona Nyaman & Inti Hati (Center)',
      angka: matrix.titikTengah,
      surfaceClass: 'border-amber-200 bg-amber-50/40',
      numClass: 'text-amber-800',
    },
    {
      kunci: 'relasi',
      label: '5. Energi Harmoni Sosial & Pertemanan',
      angka: matrix.titikRelasi,
      surfaceClass: 'border-emerald-200 bg-emerald-50/40',
      numClass: 'text-emerald-800',
      spanTwo: true,
    },
  ];

  return (
    <section className="tab-panel-print-show bg-white rounded-xl border border-slate-200 p-6 print-break-inside-avoid space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            Pilar 2 · Peta Potensi 22 Energi Utama
          </p>
          <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Destiny Matrix (Matriks Potensi Anak SD)
          </h3>
        </div>
        <span className="text-xs text-slate-500">
          Klik simpul angka pada diagram untuk menyorot maknanya
        </span>
      </div>

      {/* Diagram Oktagram SVG + Kartu Sorotan Interaktif */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-slate-50 rounded-xl p-4 border border-slate-200">
        <div className="md:col-span-6 flex flex-col items-center">
          <svg
            viewBox="0 0 340 340"
            className="w-full max-w-[310px] h-auto select-none"
            role="img"
            aria-label="Diagram Oktagram Destiny Matrix Siswa"
          >
            <defs>
              <linearGradient id="grad-square-teal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0F766E" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.12" />
              </linearGradient>
              <linearGradient id="grad-diamond-indigo" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4338CA" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="0.12" />
              </linearGradient>
            </defs>

            <circle
              cx="170"
              cy="170"
              r="132"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            <polygon
              points="170,38 302,170 170,302 38,170"
              fill="url(#grad-diamond-indigo)"
              stroke="#4338CA"
              strokeWidth="2"
            />

            <polygon
              points="77,77 263,77 263,263 77,263"
              fill="url(#grad-square-teal)"
              stroke="#0F766E"
              strokeWidth="2"
            />

            <line x1="38" y1="170" x2="302" y2="170" stroke="#94A3B8" strokeWidth="1.4" />
            <line x1="170" y1="38" x2="170" y2="302" stroke="#94A3B8" strokeWidth="1.4" />
            <line x1="77" y1="77" x2="263" y2="263" stroke="#CBD5E1" strokeWidth="1.2" />
            <line x1="263" y1="77" x2="77" y2="263" stroke="#CBD5E1" strokeWidth="1.2" />

            <text x="170" y="15" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
              B · BAKAT ALAMI
            </text>
            <text x="170" y="332" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">
              D · FONDASI DIRI
            </text>
            <text x="14" y="148" textAnchor="start" fontSize="9" fontWeight="700" fill="#0F766E">
              A · PRIBADI
            </text>
            <text x="326" y="148" textAnchor="end" fontSize="9" fontWeight="700" fill="#4338CA">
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
                  fill="#FFFFFF"
                  stroke="#0F766E"
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0F766E"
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
              <circle cx="104" cy="170" r="14" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
              <text x="104" y="174" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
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
                fill="#ECFDF5"
                stroke="#059669"
                strokeWidth={selectedNode === 'relasi' ? '3' : '1.8'}
              />
              <text x="236" y="174" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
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
                fill="#0F766E"
                stroke={selectedNode === 'kepribadian' ? '#FDE68A' : '#FFFFFF'}
                strokeWidth={selectedNode === 'kepribadian' ? '3.5' : '2.5'}
              />
              <text x="38" y="175" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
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
                fill="#0284C7"
                stroke={selectedNode === 'bakat' ? '#FDE68A' : '#FFFFFF'}
                strokeWidth={selectedNode === 'bakat' ? '3.5' : '2.5'}
              />
              <text x="170" y="43" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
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
                fill="#4338CA"
                stroke={selectedNode === 'tujuan' ? '#FDE68A' : '#FFFFFF'}
                strokeWidth={selectedNode === 'tujuan' ? '3.5' : '2.5'}
              />
              <text x="302" y="175" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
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
              <circle cx="170" cy="302" r="20" fill="#D97706" stroke="#FFFFFF" strokeWidth="2.5" />
              <text x="170" y="307" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#FFFFFF">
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
                fill="#F59E0B"
                stroke={selectedNode === 'inti' ? '#1E293B' : '#FFFFFF'}
                strokeWidth="3"
              />
              <text x="170" y="176" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">
                {matrix.titikTengah}
              </text>
            </g>
          </svg>

          <div className="mt-2.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
            <span>
              <strong className="text-teal-700">A</strong> Pribadi
            </span>
            <span>·</span>
            <span>
              <strong className="text-sky-700">B</strong> Bakat
            </span>
            <span>·</span>
            <span>
              <strong className="text-indigo-700">C</strong> Tugas Belajar
            </span>
            <span>·</span>
            <span>
              <strong className="text-amber-700">Tengah</strong> Inti Hati
            </span>
            <span>·</span>
            <span>
              <strong className="text-emerald-700">Hijau</strong> Harmoni Sosial
            </span>
          </div>
        </div>

        {/* Panel Sorotan Simpul Terpilih */}
        <div className="md:col-span-6 bg-white rounded-xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100">
            <span className={`text-xs font-bold ${infoAktif.accentClass}`}>
              {infoAktif.label}
            </span>
            <span className="font-mono tabular-nums text-base font-bold text-indigo-700 shrink-0">
              Energi #{infoAktif.angka}
            </span>
          </div>

          <div>
            <h4 className="font-display text-base font-bold text-slate-900">
              {energiAktif.nama}
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{infoAktif.peran}</p>
          </div>

          <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 leading-relaxed">
            <strong className="text-emerald-900">Potensi Positif (Cahaya): </strong>
            {energiAktif.cahaya}
          </div>

          <div className="p-3 rounded-lg bg-rose-50/70 border border-rose-200/80 text-xs text-rose-950 leading-relaxed">
            <strong className="text-rose-900">Area Bimbingan (Bayangan): </strong>
            {energiAktif.bayangan}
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
              className={`text-left p-4 rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                item.surfaceClass
              } ${item.spanTwo ? 'md:col-span-2' : ''} ${
                isSelected ? 'ring-2 ring-indigo-600/40' : 'hover:border-slate-300'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                <span className={`font-mono tabular-nums text-xs font-bold ${item.numClass}`}>
                  #{item.angka}
                </span>
              </div>
              <h4 className="font-display text-sm font-bold text-slate-900">{energi.nama}</h4>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                <strong className="text-emerald-800">Potensi:</strong> {energi.cahaya}
              </p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                <strong className="text-rose-800">Perlu Bimbingan:</strong> {energi.bayangan}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
