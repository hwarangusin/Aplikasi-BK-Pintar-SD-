import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquareText,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { DESTINY_MATRIX_22_SD, PROFIL_ARKETIPE_SD } from '../data/bkKnowledge';
import type { MatrixNodeKey, StudentProfile } from '../types/bk';
import { buildRingkasanEksekutif } from '../utils/analysisEngine';

interface IronManAssistantProps {
  activeStudent: StudentProfile | null;
  selectedMatrixNode: MatrixNodeKey;
}

type TtsEngine = 'google' | 'local';

function cleanForSpeech(raw: string): string {
  return raw
    .replace(/[*_`#]/g, '')
    .replace(/·/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

const IronManHelmetIcon: React.FC<{ isSpeaking: boolean }> = ({ isSpeaking }) => (
  <svg
    viewBox="0 0 64 64"
    className="w-9 h-9 sm:w-10 sm:h-10"
    aria-hidden="true"
  >
    {/* Outer arc ring */}
    <circle
      cx="32"
      cy="32"
      r="30"
      fill="#091322"
      stroke={isSpeaking ? '#f59e0b' : '#22d3ee'}
      strokeWidth="2"
    />
    {/* Crimson armor helmet shell */}
    <path
      d="M17 24 C17 13, 24 9, 32 9 C40 9, 47 13, 47 24 L49 38 C49 46, 41 55, 32 55 C23 55, 15 46, 15 38 Z"
      fill="#b91c1c"
      stroke="#fbbf24"
      strokeWidth="1.5"
    />
    {/* Gold faceplate */}
    <path
      d="M22 19 L27 14 L37 14 L42 19 L43 32 L39 48 L35 51 L29 51 L25 48 L21 32 Z"
      fill="#f59e0b"
      stroke="#fde68a"
      strokeWidth="1"
    />
    {/* Forehead panel line */}
    <path
      d="M27 14 L29 24 L35 24 L37 14"
      fill="#b91c1c"
      stroke="#fde68a"
      strokeWidth="0.9"
    />
    {/* Glowing cyan eyes */}
    <polygon
      points="22,28 30,30 29,33 23,32"
      fill={isSpeaking ? '#67e8f9' : '#22d3ee'}
    />
    <polygon
      points="42,28 34,30 35,33 41,32"
      fill={isSpeaking ? '#67e8f9' : '#22d3ee'}
    />
    {/* Chin / mouth grille */}
    <path
      d="M27 42 L37 42 L35 46 L29 46 Z"
      fill="#7f1d1d"
      stroke="#fde68a"
      strokeWidth="0.9"
    />
    <line x1="29" y1="44" x2="35" y2="44" stroke="#22d3ee" strokeWidth="1.2" />
  </svg>
);

export const IronManAssistant: React.FC<IronManAssistantProps> = ({
  activeStudent,
  selectedMatrixNode,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [engine, setEngine] = useState<TtsEngine>('google');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>('');
  const [customInput, setCustomInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [lastPendingText, setLastPendingText] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stopSpeaking = () => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsLoading(false);
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const speakWithLocalBrowser = (text: string) => {
    stopSpeaking();
    const cleaned = cleanForSpeech(text);
    if (!cleaned) return;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorMsg('Browser ini tidak mendukung sintesis suara lokal.');
      return;
    }

    setErrorMsg('');
    setSpokenText(cleaned);
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(cleaned);
    const voices = window.speechSynthesis.getVoices();
    const idVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) || null;
    if (idVoice) {
      utterance.voice = idVoice;
    }
    utterance.lang = 'id-ID';
    utterance.rate = 1.0;
    utterance.pitch = 0.94;

    utterance.onend = () => {
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setErrorMsg('Gagal memutar suara lokal di browser.');
    };

    window.speechSynthesis.speak(utterance);
  };

  const speakText = async (text: string, overrideEngine?: TtsEngine) => {
    const chosenEngine = overrideEngine || engine;
    const cleaned = cleanForSpeech(text);
    if (!cleaned) return;

    setLastPendingText(cleaned);

    if (chosenEngine === 'local') {
      speakWithLocalBrowser(cleaned);
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    setSpokenText(cleaned);
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, voice: 'Charon' }),
        signal: controller.signal,
      });

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.audioBase64) {
        throw new Error(
          data.error || 'Gagal menghasilkan suara dari layanan Google TTS.',
        );
      }

      if (controller.signal.aborted) return;

      const wavBlob = base64ToBlob(
        data.audioBase64,
        data.mimeType || 'audio/wav',
      );
      const url = URL.createObjectURL(wavBlob);
      audioUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setIsSpeaking(false);
        if (audioUrlRef.current === url) {
          URL.revokeObjectURL(url);
          audioUrlRef.current = null;
        }
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        setErrorMsg('Audio dari Google TTS tidak dapat diputar oleh browser.');
      };

      setIsLoading(false);
      setIsSpeaking(true);
      await audio.play();
    } catch (err) {
      if (controller.signal.aborted) return;
      setIsLoading(false);
      setIsSpeaking(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Layanan Google TTS tidak dapat dihubungi.',
      );
    }
  };

  const buildBriefingScript = (
    mode: 'ringkasan' | 'kelas' | 'ortu' | 'matrix',
  ): string => {
    if (!activeStudent) {
      return (
        'Halo Bapak dan Ibu Guru. Saya asisten suara BK Pintar SD. ' +
        'Silakan isi tanggal lahir siswa pada formulir di sebelah kiri, atau klik Contoh Data Siswa agar saya dapat membacakan profil Human Design dan Destiny Matrix anak.'
      );
    }

    const arketipe =
      PROFIL_ARKETIPE_SD[activeStudent.hd.tipeKey] ||
      PROFIL_ARKETIPE_SD.Generator;

    if (mode === 'ringkasan') {
      return `Laporan singkat untuk ananda ${activeStudent.nama}. ${buildRingkasanEksekutif(activeStudent)}`;
    }

    if (mode === 'kelas') {
      const strategiList = arketipe.pendekatanGuru.slice(0, 3).join(' ');
      return `Strategi pendekatan kelas untuk ${activeStudent.nama}, tipe ${arketipe.judulTipe}. ${strategiList}`;
    }

    if (mode === 'ortu') {
      const saranList = arketipe.saranOrtu.slice(0, 3).join(' ');
      return `Saran pendampingan hangat di rumah untuk orang tua dari ${activeStudent.nama}. ${saranList}`;
    }

    const nodeNumbers: Record<MatrixNodeKey, { label: string; angka: number }> = {
      kepribadian: {
        label: 'Kepribadian Utama Titik A',
        angka: activeStudent.matrix.titikA,
      },
      bakat: {
        label: 'Bakat Alami Titik B',
        angka: activeStudent.matrix.titikB,
      },
      tujuan: {
        label: 'Tugas Belajar Titik C',
        angka: activeStudent.matrix.titikC,
      },
      inti: {
        label: 'Inti Hati Titik Tengah',
        angka: activeStudent.matrix.titikTengah,
      },
      relasi: {
        label: 'Harmoni Sosial',
        angka: activeStudent.matrix.titikRelasi,
      },
    };
    const nodeInfo = nodeNumbers[selectedMatrixNode] || nodeNumbers.inti;
    const energi =
      DESTINY_MATRIX_22_SD[nodeInfo.angka] || DESTINY_MATRIX_22_SD[1];
    return `Simpul ${nodeInfo.label} ananda ${activeStudent.nama} berada pada energi nomor ${nodeInfo.angka}, yaitu ${energi.nama}. Potensi positifnya: ${energi.cahaya} Sedangkan area bimbingannya: ${energi.bayangan}`;
  };

  const handleHelmetClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      void speakText(buildBriefingScript('ringkasan'));
      return;
    }
    if (isSpeaking || isLoading) {
      stopSpeaking();
      return;
    }
    void speakText(buildBriefingScript('ringkasan'));
  };

  const handleAskAndSpeak = async () => {
    const q = customInput.trim();
    if (!q) {
      void speakText(buildBriefingScript('ringkasan'));
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    setIsLoading(true);
    setSpokenText(`Memproses pertanyaan: "${q}"...`);

    const controller = new AbortController();
    abortRef.current = controller;

    let studentContext = null;
    if (activeStudent) {
      const arketipe =
        PROFIL_ARKETIPE_SD[activeStudent.hd.tipeKey] ||
        PROFIL_ARKETIPE_SD.Generator;
      const nodeVal =
        selectedMatrixNode === 'kepribadian'
          ? activeStudent.matrix.titikA
          : selectedMatrixNode === 'bakat'
            ? activeStudent.matrix.titikB
            : selectedMatrixNode === 'tujuan'
              ? activeStudent.matrix.titikC
              : selectedMatrixNode === 'relasi'
                ? activeStudent.matrix.titikRelasi
                : activeStudent.matrix.titikTengah;
      const energi = DESTINY_MATRIX_22_SD[nodeVal];
      studentContext = {
        nama: activeStudent.nama,
        kelas: activeStudent.kelas,
        kodeProfil: activeStudent.kodeProfil,
        tipeHd: arketipe.judulTipe,
        strategi: `${arketipe.strategiJudul}: ${arketipe.strategiIsi}`,
        simpulAktif: energi ? `#${nodeVal} ${energi.nama}` : '',
        ringkasan: buildRingkasanEksekutif(activeStudent),
      };
    }

    try {
      const res = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, studentContext }),
        signal: controller.signal,
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Asisten gagal merespons pertanyaan.');
      }
      if (controller.signal.aborted) return;

      setCustomInput('');
      await speakText(data.reply);
    } catch (err) {
      if (controller.signal.aborted) return;
      setIsLoading(false);
      setIsSpeaking(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke asisten suara AI.',
      );
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 no-print">
      {/* Compact Voice Assistant Drawer */}
      {isOpen && (
        <section
          aria-label="Asisten Suara AI Iron Man"
          className="w-[330px] sm:w-[375px] rounded-2xl border border-cyan-500/35 shadow-2xl overflow-hidden text-slate-100"
          style={{ backgroundColor: 'rgba(11, 19, 34, 0.97)' }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-cyan-500/20 flex items-center justify-between gap-2 bg-[#08101e]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-amber-400/40 flex items-center justify-center shrink-0">
                <Volume2
                  className={`w-4 h-4 ${
                    isSpeaking ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold text-slate-100 truncate">
                  Asisten Suara BK
                </h3>
                <p className="text-[11px] font-mono text-cyan-300 truncate">
                  {isLoading
                    ? 'Menyiapkan suara...'
                    : isSpeaking
                      ? 'Sedang berbicara...'
                      : activeStudent
                        ? `Aktif: ${activeStudent.nama}`
                        : 'Siap membacakan profil'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {(isSpeaking || isLoading) && (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="px-2 py-1 rounded-md bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-200 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsOpen(false);
                }}
                aria-label="Tutup panel asisten suara"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3.5">
            {/* Engine Switcher: Google TTS vs Suara Lokal */}
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400 font-medium">Mesin Suara:</span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060b14] border border-slate-700">
                <button
                  type="button"
                  onClick={() => setEngine('google')}
                  className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                    engine === 'google'
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Google TTS
                </button>
                <button
                  type="button"
                  onClick={() => setEngine('local')}
                  className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                    engine === 'local'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Suara Lokal
                </button>
              </div>
            </div>

            {/* Quick Voice Briefings */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void speakText(buildBriefingScript('ringkasan'))}
                className="px-2.5 py-2 rounded-lg bg-[#0f192d] hover:bg-cyan-950/50 border border-cyan-500/25 hover:border-cyan-400/50 text-left text-xs font-semibold text-slate-100 transition-colors"
              >
                Bacakan Ringkasan
              </button>
              <button
                type="button"
                onClick={() => void speakText(buildBriefingScript('kelas'))}
                className="px-2.5 py-2 rounded-lg bg-[#0f192d] hover:bg-cyan-950/50 border border-cyan-500/25 hover:border-cyan-400/50 text-left text-xs font-semibold text-slate-100 transition-colors"
              >
                Strategi Kelas
              </button>
              <button
                type="button"
                onClick={() => void speakText(buildBriefingScript('ortu'))}
                className="px-2.5 py-2 rounded-lg bg-[#0f192d] hover:bg-cyan-950/50 border border-cyan-500/25 hover:border-cyan-400/50 text-left text-xs font-semibold text-slate-100 transition-colors"
              >
                Saran Orang Tua
              </button>
              <button
                type="button"
                onClick={() => void speakText(buildBriefingScript('matrix'))}
                className="px-2.5 py-2 rounded-lg bg-[#0f192d] hover:bg-cyan-950/50 border border-cyan-500/25 hover:border-cyan-400/50 text-left text-xs font-semibold text-slate-100 transition-colors"
              >
                Simpul Matrix Aktif
              </button>
            </div>

            {/* Transcript Display */}
            {spokenText && (
              <div className="p-3 rounded-xl bg-[#060b14] border border-slate-800 max-h-28 overflow-y-auto">
                <p className="text-[11px] font-mono text-cyan-400 mb-1">
                  TEKS TERBACA:
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {spokenText}
                </p>
              </div>
            )}

            {/* Error Notice + Quick Local Fallback */}
            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 space-y-2"
              >
                <p>{errorMsg}</p>
                {lastPendingText && (
                  <button
                    type="button"
                    onClick={() => {
                      setEngine('local');
                      void speakText(lastPendingText, 'local');
                    }}
                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors"
                  >
                    Putar dengan Suara Lokal Browser
                  </button>
                )}
              </div>
            )}

            {/* Custom Question or Text-to-Speech Input */}
            <div className="space-y-2 pt-1 border-t border-slate-800">
              <textarea
                rows={2}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={
                  activeStudent
                    ? `Tanya strategi untuk ${activeStudent.nama} atau ketik teks untuk dibacakan...`
                    : 'Tanya seputar konseling SD atau ketik teks untuk dibacakan...'
                }
                aria-label="Tulis pertanyaan atau teks untuk dibacakan asisten"
                className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#060b14] text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 outline-none resize-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isLoading || !customInput.trim()}
                  onClick={() => void handleAskAndSpeak()}
                  className="flex-1 py-2 px-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tanya &amp; Bicara</span>
                </button>
                <button
                  type="button"
                  disabled={isLoading || !customInput.trim()}
                  onClick={() => void speakText(customInput)}
                  className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Bacakan</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Iron Man Corner Floating Trigger Button */}
      <button
        type="button"
        onClick={handleHelmetClick}
        aria-label={
          isSpeaking
            ? 'Hentikan suara asisten AI Iron Man'
            : 'Tekan ikon Iron Man untuk mendengarkan asisten AI'
        }
        title="Tekan untuk berbicara dengan Asisten AI"
        className={`group relative flex items-center gap-2.5 p-1.5 pr-3.5 rounded-full border shadow-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
          isSpeaking
            ? 'border-amber-400 ring-2 ring-amber-400/40'
            : 'border-cyan-400/50 hover:border-cyan-300'
        }`}
        style={{ backgroundColor: 'rgba(11, 19, 34, 0.96)' }}
      >
        <IronManHelmetIcon isSpeaking={isSpeaking || isLoading} />
        <div className="text-left">
          <span className="block font-display text-xs font-bold text-slate-100 leading-tight">
            {isSpeaking ? 'Berbicara...' : isLoading ? 'Memuat...' : 'Asisten AI'}
          </span>
          <span className="block text-[10px] font-mono text-cyan-300 leading-tight">
            {isSpeaking ? 'Klik untuk stop' : 'Tekan & Bicara'}
          </span>
        </div>
      </button>
    </div>
  );
};
