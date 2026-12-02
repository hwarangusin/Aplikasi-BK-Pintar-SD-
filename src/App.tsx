import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Cloud, Compass, Copy, Info, LogIn, LogOut, Printer, Upload } from 'lucide-react';
import { CounselingJournalPanel } from './components/CounselingJournalPanel';
import { DestinyMatrixPanel } from './components/DestinyMatrixPanel';
import { HumanDesignPanel } from './components/HumanDesignPanel';
import { IronManAssistant } from './components/IronManAssistant';
import { PedagogyPanel } from './components/PedagogyPanel';
import { StudentArchiveSection } from './components/StudentArchiveSection';
import { StudentForm } from './components/StudentForm';
import { CONTOH_SISWA_LIST, NAMA_BULAN, STORAGE_KEY } from './data/bkKnowledge';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  addJournalEntryToFirestore,
  createStudentInFirestore,
  deleteJournalEntryFromFirestore,
  deleteStudentInFirestore,
  ensureCounselorProfile,
  importLocalStudentsToFirestore,
  subscribeStudentJournals,
  subscribeStudents,
  updateStudentInFirestore,
} from './services/firestoreService';
import type {
  DashboardTab,
  JournalEntry,
  MatrixNodeKey,
  StudentFormValues,
  StudentProfile,
} from './types/bk';
import {
  buildLaporanLengkapText,
  buildPesanOrangTuaWA,
  buildRingkasanEksekutif,
  copyTextToClipboard,
  hitungAnalisisLengkapSD,
  hitungUsiaTahun,
  isTanggalValid,
} from './utils/analysisEngine';

const INITIAL_FORM: StudentFormValues = {
  editId: '',
  nama: '',
  kelas: '',
  gender: 'Perempuan',
  tgl: '',
  bln: '',
  thn: '',
  jamLahir: '12:00',
  observasiAwal: '',
};

function loadStudentsFromStorage(): StudentProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [profileReady, setProfileReady] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string>('');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [localStudents, setLocalStudents] = useState<StudentProfile[]>(() =>
    loadStudentsFromStorage(),
  );
  const [cloudStudents, setCloudStudents] = useState<StudentProfile[]>([]);
  const [cloudJournals, setCloudJournals] = useState<JournalEntry[]>([]);
  const [isSyncingLocal, setIsSyncingLocal] = useState<boolean>(false);

  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => {
    const loaded = loadStudentsFromStorage();
    return loaded.length > 0 ? loaded[0].id : null;
  });

  const [formValues, setFormValues] = useState<StudentFormValues>(INITIAL_FORM);
  const [formError, setFormError] = useState<string>('');
  const [autoLivePreview, setAutoLivePreview] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>('semua');
  const [selectedMatrixNode, setSelectedMatrixNode] =
    useState<MatrixNodeKey>('inti');
  const [copyFeedback, setCopyFeedback] = useState<string>('');
  const [sampleIndex, setSampleIndex] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');

  const dashboardRef = useRef<HTMLElement | null>(null);
  const archiveRef = useRef<HTMLDivElement | null>(null);
  const ethicsRef = useRef<HTMLElement | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  // Persist local guest mode data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localStudents));
    } catch {
      setFormError('Penyimpanan browser penuh atau dibatasi.');
    }
  }, [localStudents]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setProfileReady(false);
      setAuthNotice('');

      if (nextUser) {
        try {
          await ensureCounselorProfile(nextUser);
          setProfileReady(true);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      } else {
        setCloudStudents([]);
        setCloudJournals([]);
      }
    });

    return () => unsub();
  }, []);

  // Firestore real-time students subscription
  useEffect(() => {
    if (!authReady || !user || !profileReady) {
      return;
    }

    const unsub = subscribeStudents(
      user.uid,
      (list) => {
        setCloudStudents(list);
        setActiveStudentId((prev) => {
          if (prev && list.some((s) => s.id === prev)) return prev;
          return list.length > 0 ? list[0].id : null;
        });
      },
      (err) => {
        setFatalError(err);
      },
    );

    return () => unsub();
  }, [authReady, user, profileReady]);

  // Firestore real-time journals subscription for active student
  const isCloudActive = Boolean(authReady && user && profileReady);
  const activeCloudStudentExists =
    isCloudActive &&
    Boolean(activeStudentId) &&
    cloudStudents.some((s) => s.id === activeStudentId);

  useEffect(() => {
    if (!isCloudActive || !user || !activeStudentId || !activeCloudStudentExists) {
      setCloudJournals([]);
      return;
    }

    const unsub = subscribeStudentJournals(
      user.uid,
      activeStudentId,
      (entries) => {
        setCloudJournals(entries);
      },
      (err) => {
        setFatalError(err);
      },
    );

    return () => unsub();
  }, [isCloudActive, user, activeStudentId, activeCloudStudentExists]);

  const students = isCloudActive ? cloudStudents : localStudents;
  const activeStudentBase =
    students.find((s) => s.id === activeStudentId) || null;

  // Real-time automated preview student constructed from form values when live preview is enabled
  const livePreviewStudent = useMemo<StudentProfile | null>(() => {
    if (!autoLivePreview) return null;
    const tgl = Number(formValues.tgl);
    const bln = Number(formValues.bln);
    const thn = Number(formValues.thn);
    if (!tgl || !bln || !thn || !isTanggalValid(tgl, bln, thn)) {
      return null;
    }
    const analysis = hitungAnalisisLengkapSD(
      tgl,
      bln,
      thn,
      formValues.jamLahir || '12:00',
    );
    const usia = hitungUsiaTahun(tgl, bln, thn);
    return {
      id: '__live_preview__',
      nama: formValues.nama.trim() || 'Pratinjau Siswa',
      kelas: formValues.kelas || 'Kelas SD',
      gender: formValues.gender || 'Perempuan',
      tgl,
      bln,
      thn,
      usia,
      jamLahir: analysis.jamDigunakan,
      isJamDefault: analysis.isJamDefault,
      observasiAwal: formValues.observasiAwal.trim(),
      kodeProfil: analysis.kodeProfil,
      hd: analysis.hd,
      matrix: analysis.matrix,
      jurnalList: [],
      diperbaruiPada: new Date().toISOString(),
    };
  }, [autoLivePreview, formValues]);

  const isShowingLivePreview = Boolean(
    !activeStudentBase && livePreviewStudent,
  );

  const activeStudent: StudentProfile | null = activeStudentBase
    ? {
        ...activeStudentBase,
        jurnalList: isCloudActive
          ? cloudJournals
          : activeStudentBase.jurnalList || [],
      }
    : livePreviewStudent;

  const handleGoogleSignIn = async () => {
    setAuthNotice('');
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthNotice('Proses masuk dibatalkan.');
      } else {
        setAuthNotice(
          'Gagal masuk dengan Google. Pastikan pop-up diizinkan pada browser Anda.',
        );
      }
    }
  };

  const handleSignOut = async () => {
    setAuthNotice('');
    try {
      await signOutUser();
      setActiveStudentId(
        localStudents.length > 0 ? localStudents[0].id : null,
      );
    } catch {
      setAuthNotice('Gagal keluar dari akun.');
    }
  };

  const handleImportLocalToCloud = async () => {
    if (!user || !profileReady || localStudents.length === 0) return;
    setIsSyncingLocal(true);
    setAuthNotice('');
    try {
      const count = await importLocalStudentsToFirestore(user.uid, localStudents);
      setAuthNotice(
        count > 0
          ? `${count} profil siswa lokal berhasil disinkronkan ke Cloud Firestore.`
          : 'Semua profil siswa lokal sudah tersimpan di Cloud Firestore.',
      );
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsSyncingLocal(false);
    }
  };

  const handleFormChange = (field: keyof StudentFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    // When user edits a new form entry with live preview active, switch viewport to live preview
    if (autoLivePreview && !formValues.editId && activeStudentId) {
      setActiveStudentId(null);
    }
  };

  const handleResetForm = () => {
    setFormError('');
    setFormValues(INITIAL_FORM);
    setActiveStudentId(null);
  };

  const handleLoadSample = () => {
    const choice =
      CONTOH_SISWA_LIST[
        (students.length + sampleIndex) % CONTOH_SISWA_LIST.length
      ];
    setSampleIndex((prev) => prev + 1);
    setFormError('');
    setAutoLivePreview(true);
    setActiveStudentId(null);
    setFormValues({
      editId: '',
      nama: choice.nama,
      kelas: choice.kelas,
      gender: choice.gender,
      tgl: choice.tgl,
      bln: choice.bln,
      thn: choice.thn,
      jamLahir: choice.jamLahir,
      observasiAwal: choice.observasiAwal,
    });
    setSelectedMatrixNode('inti');
    if (window.innerWidth < 1024 && dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const nama = formValues.nama.trim();
    const kelas = formValues.kelas;
    const gender = formValues.gender || 'Perempuan';
    const tgl = Number(formValues.tgl);
    const bln = Number(formValues.bln);
    const thn = Number(formValues.thn);
    const jamLahir = formValues.jamLahir || '12:00';
    const observasiAwal = formValues.observasiAwal.trim();

    if (!nama) {
      setFormError('Mohon isi nama lengkap siswa terlebih dahulu.');
      return;
    }
    if (!kelas) {
      setFormError('Mohon pilih kelas SD siswa.');
      return;
    }
    if (!tgl || !bln || !thn || !isTanggalValid(tgl, bln, thn)) {
      setFormError(
        'Kombinasi tanggal, bulan, dan tahun lahir tidak valid. Mohon periksa kembali.',
      );
      return;
    }

    const analysis = hitungAnalisisLengkapSD(tgl, bln, thn, jamLahir);
    const usia = hitungUsiaTahun(tgl, bln, thn);

    if (isCloudActive && user) {
      try {
        if (formValues.editId) {
          const existing = cloudStudents.find((s) => s.id === formValues.editId);
          const updated: StudentProfile = {
            id: formValues.editId,
            nama,
            kelas,
            gender,
            tgl,
            bln,
            thn,
            usia,
            jamLahir: analysis.jamDigunakan,
            isJamDefault: analysis.isJamDefault,
            observasiAwal,
            kodeProfil: analysis.kodeProfil,
            hd: analysis.hd,
            matrix: analysis.matrix,
            jurnalList: existing?.jurnalList || [],
            diperbaruiPada: new Date().toISOString(),
          };
          await updateStudentInFirestore(user.uid, updated);
          setActiveStudentId(formValues.editId);
        } else {
          const newId = `siswa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
          const newStudent: StudentProfile = {
            id: newId,
            nama,
            kelas,
            gender,
            tgl,
            bln,
            thn,
            usia,
            jamLahir: analysis.jamDigunakan,
            isJamDefault: analysis.isJamDefault,
            observasiAwal,
            kodeProfil: analysis.kodeProfil,
            hd: analysis.hd,
            matrix: analysis.matrix,
            jurnalList: [],
            diperbaruiPada: new Date().toISOString(),
          };
          const savedId = await createStudentInFirestore(user.uid, newStudent);
          setActiveStudentId(savedId);
        }
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
        return;
      }
    } else {
      if (formValues.editId) {
        setLocalStudents((prev) =>
          prev.map((item) =>
            item.id === formValues.editId
              ? {
                  ...item,
                  nama,
                  kelas,
                  gender,
                  tgl,
                  bln,
                  thn,
                  usia,
                  jamLahir: analysis.jamDigunakan,
                  isJamDefault: analysis.isJamDefault,
                  observasiAwal,
                  kodeProfil: analysis.kodeProfil,
                  hd: analysis.hd,
                  matrix: analysis.matrix,
                  diperbaruiPada: new Date().toISOString(),
                }
              : item,
          ),
        );
        setActiveStudentId(formValues.editId);
      } else {
        const newStudent: StudentProfile = {
          id: `siswa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          nama,
          kelas,
          gender,
          tgl,
          bln,
          thn,
          usia,
          jamLahir: analysis.jamDigunakan,
          isJamDefault: analysis.isJamDefault,
          observasiAwal,
          kodeProfil: analysis.kodeProfil,
          hd: analysis.hd,
          matrix: analysis.matrix,
          jurnalList: [],
          diperbaruiPada: new Date().toISOString(),
        };
        setLocalStudents((prev) => [newStudent, ...prev]);
        setActiveStudentId(newStudent.id);
      }
    }

    setCopyFeedback('');
    setSelectedMatrixNode('inti');

    if (window.innerWidth < 1024 && dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectStudent = (id: string) => {
    setActiveStudentId(id);
    setSelectedMatrixNode('inti');
    setCopyFeedback('');
    if (dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEditStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    if (!target) return;

    setFormError('');
    setFormValues({
      editId: target.id,
      nama: target.nama,
      kelas: target.kelas,
      gender: target.gender || 'Perempuan',
      tgl: String(target.tgl),
      bln: String(target.bln),
      thn: String(target.thn),
      jamLahir: target.jamLahir || '12:00',
      observasiAwal: target.observasiAwal || '',
    });
    setActiveStudentId(target.id);
    setCopyFeedback('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteStudent = async (id: string) => {
    if (isCloudActive && user) {
      try {
        await deleteStudentInFirestore(user.uid, id);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalStudents((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeStudentId === id) {
        setActiveStudentId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
  };

  const handleAddJournalEntry = async (
    tanggal: string,
    topik: string,
    isi: string,
  ) => {
    if (!activeStudentBase) return;
    const entry: JournalEntry = {
      id: `jurnal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tanggal,
      topik,
      isi,
    };

    if (isCloudActive && user) {
      try {
        await addJournalEntryToFirestore(user.uid, activeStudentBase.id, entry);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudentBase.id
          ? {
              ...s,
              jurnalList: [entry, ...(s.jurnalList || [])],
            }
          : s,
      ),
    );
  };

  const handleDeleteJournalEntry = async (entryId: string) => {
    if (!activeStudentBase) return;

    if (isCloudActive && user) {
      try {
        await deleteJournalEntryFromFirestore(
          user.uid,
          activeStudentBase.id,
          entryId,
        );
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudentBase.id
          ? {
              ...s,
              jurnalList: (s.jurnalList || []).filter((j) => j.id !== entryId),
            }
          : s,
      ),
    );
  };

  const handleCopyFullReport = async () => {
    if (!activeStudent) return;
    const text = buildLaporanLengkapText(activeStudent);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopyFeedback(
        'Ringkasan lengkap profil Human Design & Destiny Matrix berhasil disalin!',
      );
    }
  };

  const handleCopyParentMessage = async () => {
    if (!activeStudent) return;
    const text = buildPesanOrangTuaWA(activeStudent);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopyFeedback(
        'Pesan pola asuh untuk Orang Tua (siap kirim WA) berhasil disalin!',
      );
    }
  };

  const scrollToRef = (
    ref: React.RefObject<HTMLElement | HTMLDivElement | null>,
  ) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tabs: Array<{ id: DashboardTab; label: string }> = [
    { id: 'semua', label: 'Tampilan Terpadu' },
    { id: 'hd', label: 'Human Design' },
    { id: 'matrix', label: 'Destiny Matrix' },
    { id: 'pedagogi', label: 'Strategi Guru & Ortu' },
    { id: 'jurnal', label: 'Jurnal Konseling BK' },
  ];

  return (
    <div className="min-h-screen flex flex-col text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-[#08101e] border-b border-cyan-500/20 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-wide text-slate-100 whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>BK Pintar SD</span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <button
              type="button"
              onClick={() => scrollToRef(ethicsRef)}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Prinsip Etika
            </button>
            <button
              type="button"
              onClick={() => scrollToRef(dashboardRef)}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Dasbor Profil
            </button>
            <button
              type="button"
              onClick={() => scrollToRef(archiveRef)}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Arsip Siswa ({students.length})
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                handleResetForm();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              + Siswa Baru
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Panel Sinkronisasi Cloud Firestore & Akun Guru BK */}
        <section
          aria-label="Akun Guru BK dan Sinkronisasi Cloud"
          className="hud-panel rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="text-xs sm:text-sm">
              {!authReady ? (
                <p className="text-slate-300 font-medium">
                  Memeriksa sesi akun Guru BK...
                </p>
              ) : user ? (
                <div>
                  <p className="font-semibold text-slate-100">
                    Tersinkron ke Cloud Firestore · {user.displayName || 'Guru BK'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {user.email} · Arsip siswa dan jurnal konseling tersimpan aman di akun Anda.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-semibold text-slate-100">
                    Mode Penyimpanan Lokal Browser
                  </p>
                  <p className="text-xs text-slate-400">
                    Masuk dengan Google untuk menyimpan arsip siswa dan jurnal konseling BK ke Cloud Firestore lintas perangkat.
                  </p>
                </div>
              )}
              {authNotice && (
                <p className="text-xs font-medium text-cyan-300 mt-1">{authNotice}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {authReady && !user && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Masuk dengan Google</span>
              </button>
            )}

            {isCloudActive && localStudents.length > 0 && (
              <button
                type="button"
                disabled={isSyncingLocal}
                onClick={handleImportLocalToCloud}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/30 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isSyncingLocal
                    ? 'Menyinkronkan...'
                    : `Impor ${localStudents.length} Data Lokal`}
                </span>
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            )}
          </div>
        </section>

        {/* Banner Etika Penggunaan Pedagogis */}
        <section
          ref={ethicsRef}
          aria-label="Etika Penggunaan"
          className="bg-amber-950/25 border border-amber-500/30 print:bg-amber-50 print:border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3.5 items-start"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-300 print:bg-amber-100 print:text-amber-800 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="text-xs sm:text-sm text-amber-100/90 print:text-amber-950 leading-relaxed">
            <p className="font-semibold text-amber-300 print:text-amber-900 mb-0.5">
              Prinsip Etika Konseling &amp; Pendampingan Anak SD (Kelas 1–6)
            </p>
            <p>
              Pemetaan <strong>Human Design</strong> dan{' '}
              <strong>Destiny Matrix (Matriks Takdir 22 Energi)</strong> ini dirancang sebagai{' '}
              <strong>kompas refleksi dan empati pedagogis</strong> bagi Guru BK &amp; Wali Kelas untuk memahami keunikan gaya belajar, ritme energi, serta kebutuhan emosi anak. Hasil analisis{' '}
              <strong>bukan label kaku, ramalan nasib, maupun diagnosis klinis/psikologis</strong>, melainkan mitra observasi harian di kelas.
            </p>
          </div>
        </section>

        {/* Grid Utama: Form Input (5 kolom) & Dasbor Analisis (7 kolom) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <StudentForm
            values={formValues}
            errorMessage={formError}
            autoLivePreview={autoLivePreview}
            onToggleAutoLivePreview={() => setAutoLivePreview((prev) => !prev)}
            onChange={handleFormChange}
            onSubmit={handleSubmitForm}
            onLoadSample={handleLoadSample}
            onReset={handleResetForm}
          />

          <section ref={dashboardRef} className="lg:col-span-7 space-y-5">
            {!activeStudent ? (
              <div className="hud-panel rounded-xl border border-dashed border-cyan-500/30 p-10 text-center">
                <div className="w-14 h-14 rounded-xl bg-cyan-500/10 text-cyan-300 flex items-center justify-center mx-auto mb-4 border border-cyan-400/30">
                  <Compass className="w-7 h-7" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-100">
                  Siap Memetakan Karakter &amp; Matriks Holografis 3D
                </h2>
                <p className="text-sm text-slate-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                  Pilih tanggal lahir siswa di panel kiri untuk melihat proyeksi 3D secara otomatis, atau tekan{' '}
                  <strong className="text-cyan-300">Contoh Data Siswa</strong> untuk simulasi instan.
                </p>
              </div>
            ) : (
              <>
                {/* Kartu Header Identitas & Ringkasan Eksekutif */}
                <div className="hud-panel rounded-xl p-6 print-break-inside-avoid">
                  {isShowingLivePreview && (
                    <div className="mb-4 px-3.5 py-2 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-xs text-cyan-200 flex items-center justify-between gap-2 no-print">
                      <span>
                        <strong>Mode Pratinjau Otomatis:</strong> Profil sedang dihitung langsung dari formulir (belum tersimpan di arsip).
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-cyan-500/15 print:border-slate-200">
                    <div>
                      <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-400 print:text-slate-600 mb-1.5">
                        <span className="font-semibold text-slate-200 print:text-slate-800">
                          {activeStudent.kelas}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeStudent.gender}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-cyan-300 print:text-teal-800 font-semibold">
                          Usia ~{activeStudent.usia} Thn
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-amber-300 print:text-indigo-700 font-medium">
                          {activeStudent.kodeProfil}
                        </span>
                      </div>

                      <h1 className="font-display text-2xl font-bold text-slate-100 print:text-slate-900">
                        {activeStudent.nama}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-400 print:text-slate-500 mt-0.5 font-mono tabular-nums">
                        Lahir: {activeStudent.tgl} {NAMA_BULAN[activeStudent.bln]}{' '}
                        {activeStudent.thn} ·{' '}
                        {activeStudent.isJamDefault
                          ? `Jam ${activeStudent.jamLahir} (bawaan)`
                          : `Jam ${activeStudent.jamLahir}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyFullReport}
                        className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Salin Ringkasan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-3 py-2 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Cetak Laporan BK</span>
                      </button>
                    </div>
                  </div>

                  {copyFeedback && (
                    <div
                      role="status"
                      className="mt-3 px-3.5 py-2 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs font-semibold"
                    >
                      {copyFeedback}
                    </div>
                  )}

                  {/* Ringkasan Eksekutif Sinergi */}
                  <div className="mt-4 p-4 rounded-xl hud-subpanel print:bg-slate-50 print:border-slate-200">
                    <h2 className="font-display text-xs font-bold text-cyan-300 print:text-teal-800 mb-1.5">
                      Ringkasan Eksekutif Watak Siswa (Sinergi Human Design &amp; Destiny Matrix)
                    </h2>
                    <p className="text-sm text-slate-200 print:text-slate-800 leading-relaxed">
                      {buildRingkasanEksekutif(activeStudent)}
                    </p>
                    {activeStudent.observasiAwal && (
                      <div className="mt-3 pt-2.5 border-t border-slate-700/70 print:border-slate-200 text-xs text-slate-300 print:text-slate-600">
                        <span className="font-semibold text-slate-100 print:text-slate-800">
                          Catatan Observasi Awal Guru:{' '}
                        </span>
                        <span>{activeStudent.observasiAwal}</span>
                      </div>
                    )}
                  </div>

                  {/* Segmented Tab Controls */}
                  <div
                    className="mt-5 flex flex-wrap gap-1.5 p-1 bg-[#060b14] border border-slate-800 rounded-lg no-print"
                    role="tablist"
                    aria-label="Bagian dasbor profil siswa"
                  >
                    {tabs.map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveTab(tab.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Panel 1: Human Design */}
                <div
                  className={
                    activeTab === 'semua' || activeTab === 'hd'
                      ? 'block'
                      : 'hidden print:block'
                  }
                >
                  <HumanDesignPanel hd={activeStudent.hd} />
                </div>

                {/* Panel 2: Destiny Matrix 3D & 2D */}
                <div
                  className={
                    activeTab === 'semua' || activeTab === 'matrix'
                      ? 'block'
                      : 'hidden print:block'
                  }
                >
                  <DestinyMatrixPanel
                    matrix={activeStudent.matrix}
                    selectedNode={selectedMatrixNode}
                    onSelectNode={setSelectedMatrixNode}
                  />
                </div>

                {/* Panel 3: Pedagogi Guru & Ortu */}
                <div
                  className={
                    activeTab === 'semua' || activeTab === 'pedagogi'
                      ? 'block'
                      : 'hidden print:block'
                  }
                >
                  <PedagogyPanel
                    siswa={activeStudent}
                    onCopyParentMessage={handleCopyParentMessage}
                  />
                </div>

                {/* Panel 4: Jurnal Konseling BK */}
                <div
                  className={
                    activeTab === 'semua' || activeTab === 'jurnal'
                      ? 'block'
                      : 'hidden print:block'
                  }
                >
                  {isShowingLivePreview ? (
                    <section className="hud-panel rounded-xl p-6 text-center space-y-2 no-print">
                      <h3 className="font-display text-base font-bold text-slate-100">
                        Jurnal Konseling BK
                      </h3>
                      <p className="text-xs text-slate-400">
                        Klik <strong>Simpan Profil &amp; Matriks</strong> pada formulir kiri terlebih dahulu untuk mulai mencatat riwayat jurnal konseling siswa ini.
                      </p>
                    </section>
                  ) : (
                    <CounselingJournalPanel
                      studentName={activeStudent.nama}
                      entries={activeStudent.jurnalList || []}
                      onAddEntry={handleAddJournalEntry}
                      onDeleteEntry={handleDeleteJournalEntry}
                    />
                  )}
                </div>
              </>
            )}
          </section>
        </div>

        {/* Arsip Daftar Siswa & Filter */}
        <div ref={archiveRef}>
          <StudentArchiveSection
            students={students}
            activeStudentId={activeStudentId}
            isCloudMode={isCloudActive}
            activeJournalsCount={cloudJournals.length}
            searchQuery={searchQuery}
            filterClass={filterClass}
            filterType={filterType}
            onSearchChange={setSearchQuery}
            onFilterClassChange={setFilterClass}
            onFilterTypeChange={setFilterType}
            onSelectStudent={handleSelectStudent}
            onEditStudent={handleEditStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        </div>
      </main>

      <footer className="bg-[#08101e] border-t border-cyan-500/15 py-5 mt-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            <strong className="text-slate-200">BK Pintar SD</strong> — Human Design, Destiny Matrix 3D &amp; Profil Karakter Siswa Sekolah Dasar.
          </p>
          <p>
            {isCloudActive
              ? 'Tersinkron ke Firebase Cloud Firestore · Kompas reflektif pedagogis, bukan diagnosis medis/psikologis.'
              : 'Tersimpan di browser (LocalStorage) · Masuk dengan Google untuk sinkronisasi Cloud.'}
          </p>
        </div>
      </footer>
      <IronManAssistant
        activeStudent={activeStudent}
        selectedMatrixNode={selectedMatrixNode}
      />
    </div>
  );
}
