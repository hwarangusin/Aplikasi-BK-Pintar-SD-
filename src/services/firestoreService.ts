import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { JournalEntry, StudentProfile } from '../types/bk';

// Constraints synchronized verbatim with firebase-blueprint.json
const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const VALID_KELAS = new Set([
  'Kelas 1 SD',
  'Kelas 2 SD',
  'Kelas 3 SD',
  'Kelas 4 SD',
  'Kelas 5 SD',
  'Kelas 6 SD',
]);
const VALID_GENDER = new Set(['Perempuan', 'Laki-laki']);
const JAM_PATTERN = /^[0-2][0-9]:[0-5][0-9]$/;
const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const candidate = cleaned.slice(0, 128);
  if (candidate.length > 0 && ID_PATTERN.test(candidate)) {
    return candidate;
  }
  return `${prefix}_${Date.now()}`;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : '';
  if (!str) return fallback;
  return str.slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeStudentPayload(
  uid: string,
  student: StudentProfile,
): Omit<StudentProfile, 'jurnalList' | 'diperbaruiPada'> & {
  ownerId: string;
} {
  const safeId = sanitizeId(student.id, 'siswa');
  const safeOwner = sanitizeId(uid, 'user');
  const safeKelas = VALID_KELAS.has(student.kelas)
    ? student.kelas
    : 'Kelas 1 SD';
  const safeGender = VALID_GENDER.has(student.gender)
    ? student.gender
    : 'Perempuan';
  const safeJam = JAM_PATTERN.test(student.jamLahir || '')
    ? student.jamLahir
    : '12:00';

  return {
    id: safeId,
    ownerId: safeOwner,
    nama: clampString(student.nama, 120, 'Siswa SD'),
    kelas: safeKelas,
    gender: safeGender,
    tgl: clampInt(student.tgl, 1, 31, 1),
    bln: clampInt(student.bln, 1, 12, 1),
    thn: clampInt(student.thn, 1990, 2100, 2017),
    usia: clampInt(student.usia, 4, 20, 8),
    jamLahir: safeJam,
    isJamDefault: Boolean(student.isJamDefault),
    observasiAwal: clampString(student.observasiAwal, 1000, ''),
    kodeProfil: clampString(student.kodeProfil, 120, 'HD 1/3 · Matrix 1-1-1'),
    hd: {
      tipeKey: student.hd.tipeKey,
      otoritas: {
        nama: clampString(student.hd.otoritas.nama, 120, 'Otoritas'),
        isi: clampString(student.hd.otoritas.isi, 500, '-'),
      },
      profilPeran: {
        kode: clampString(student.hd.profilPeran.kode, 10, '1/3'),
        nama: clampString(student.hd.profilPeran.nama, 120, '1/3'),
        isi: clampString(student.hd.profilPeran.isi, 500, '-'),
      },
      pusatEnergi: student.hd.pusatEnergi.slice(0, 5).map((item) => ({
        nama: clampString(item.nama, 60, 'Pusat'),
        status: item.status === 'Terdefinisi' ? 'Terdefinisi' : 'Terbuka',
        ket: clampString(item.ket, 120, '-'),
      })),
    },
    matrix: {
      titikA: clampInt(student.matrix.titikA, 1, 22, 1),
      titikB: clampInt(student.matrix.titikB, 1, 22, 1),
      titikC: clampInt(student.matrix.titikC, 1, 22, 1),
      titikD: clampInt(student.matrix.titikD, 1, 22, 1),
      titikTengah: clampInt(student.matrix.titikTengah, 1, 22, 1),
      titikRelasi: clampInt(student.matrix.titikRelasi, 1, 22, 1),
      sudutTL: clampInt(student.matrix.sudutTL, 1, 22, 1),
      sudutTR: clampInt(student.matrix.sudutTR, 1, 22, 1),
      sudutBR: clampInt(student.matrix.sudutBR, 1, 22, 1),
      sudutBL: clampInt(student.matrix.sudutBL, 1, 22, 1),
      dalamKiri: clampInt(student.matrix.dalamKiri, 1, 22, 1),
    },
  };
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function ensureCounselorProfile(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = clampString(
    user.displayName || user.email?.split('@')[0],
    120,
    'Guru BK',
  );
  const email = clampString(user.email, 254, 'guru@sekolah.id');
  const photoURL = clampString(user.photoURL, 512, '');

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        email,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeStudents(
  uid: string,
  onStudents: (students: StudentProfile[]) => void,
  onFatalError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/students`;
  const q = query(collection(db, 'users', uid, 'students'), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: StudentProfile[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          nama: String(d.nama || ''),
          kelas: String(d.kelas || 'Kelas 1 SD'),
          gender: d.gender === 'Laki-laki' ? 'Laki-laki' : 'Perempuan',
          tgl: Number(d.tgl || 1),
          bln: Number(d.bln || 1),
          thn: Number(d.thn || 2017),
          usia: Number(d.usia || 8),
          jamLahir: String(d.jamLahir || '12:00'),
          isJamDefault: Boolean(d.isJamDefault),
          observasiAwal: String(d.observasiAwal || ''),
          kodeProfil: String(d.kodeProfil || ''),
          hd: d.hd,
          matrix: d.matrix,
          jurnalList: [],
          diperbaruiPada: timestampToIso(d.updatedAt || d.createdAt),
        };
      });

      list.sort(
        (a, b) =>
          new Date(b.diperbaruiPada).getTime() -
          new Date(a.diperbaruiPada).getTime(),
      );
      onStudents(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeStudentJournals(
  uid: string,
  studentId: string,
  onJournals: (entries: JournalEntry[]) => void,
  onFatalError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/students/${studentId}/journals`;
  const q = query(
    collection(db, 'users', uid, 'students', studentId, 'journals'),
    where('ownerId', '==', uid),
    where('studentId', '==', studentId),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: JournalEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          tanggal: String(d.tanggal || ''),
          topik: String(d.topik || ''),
          isi: String(d.isi || ''),
        };
      });

      entries.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      onJournals(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createStudentInFirestore(
  uid: string,
  student: StudentProfile,
): Promise<string> {
  const payload = sanitizeStudentPayload(uid, student);
  const path = `users/${uid}/students/${payload.id}`;
  const ref = doc(db, 'users', uid, 'students', payload.id);

  try {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentInFirestore(
  uid: string,
  student: StudentProfile,
): Promise<void> {
  const payload = sanitizeStudentPayload(uid, student);
  const path = `users/${uid}/students/${payload.id}`;
  const ref = doc(db, 'users', uid, 'students', payload.id);

  try {
    await updateDoc(ref, {
      nama: payload.nama,
      kelas: payload.kelas,
      gender: payload.gender,
      tgl: payload.tgl,
      bln: payload.bln,
      thn: payload.thn,
      usia: payload.usia,
      jamLahir: payload.jamLahir,
      isJamDefault: payload.isJamDefault,
      observasiAwal: payload.observasiAwal,
      kodeProfil: payload.kodeProfil,
      hd: payload.hd,
      matrix: payload.matrix,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentInFirestore(
  uid: string,
  studentId: string,
): Promise<void> {
  const studentPath = `users/${uid}/students/${studentId}`;
  const journalsRef = collection(
    db,
    'users',
    uid,
    'students',
    studentId,
    'journals',
  );

  try {
    const journalSnap = await getDocs(
      query(
        journalsRef,
        where('ownerId', '==', uid),
        where('studentId', '==', studentId),
      ),
    );
    const batch = writeBatch(db);
    journalSnap.docs.forEach((docItem) => {
      batch.delete(docItem.ref);
    });
    batch.delete(doc(db, 'users', uid, 'students', studentId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, studentPath);
  }
}

export async function addJournalEntryToFirestore(
  uid: string,
  studentId: string,
  entry: JournalEntry,
): Promise<void> {
  const safeId = sanitizeId(entry.id, 'jurnal');
  const safeStudentId = sanitizeId(studentId, 'siswa');
  const safeTanggal = DATE_PATTERN.test(entry.tanggal)
    ? entry.tanggal
    : new Date().toISOString().split('T')[0];
  const safeTopik = clampString(entry.topik, 160, 'Observasi Perkembangan Siswa');
  const safeIsi = clampString(entry.isi, 2000, '(Tidak ada detail tambahan)');

  const path = `users/${uid}/students/${safeStudentId}/journals/${safeId}`;
  const ref = doc(
    db,
    'users',
    uid,
    'students',
    safeStudentId,
    'journals',
    safeId,
  );

  try {
    await setDoc(ref, {
      id: safeId,
      ownerId: uid,
      studentId: safeStudentId,
      tanggal: safeTanggal,
      topik: safeTopik,
      isi: safeIsi,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJournalEntryFromFirestore(
  uid: string,
  studentId: string,
  journalId: string,
): Promise<void> {
  const path = `users/${uid}/students/${studentId}/journals/${journalId}`;
  const ref = doc(db, 'users', uid, 'students', studentId, 'journals', journalId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importLocalStudentsToFirestore(
  uid: string,
  localStudents: StudentProfile[],
): Promise<number> {
  let importedCount = 0;

  for (const student of localStudents) {
    const payload = sanitizeStudentPayload(uid, student);
    const studentRef = doc(db, 'users', uid, 'students', payload.id);
    const studentPath = `users/${uid}/students/${payload.id}`;

    try {
      const existingSnap = await getDoc(studentRef);
      if (!existingSnap.exists()) {
        await setDoc(studentRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        importedCount += 1;

        for (const journal of student.jurnalList || []) {
          await addJournalEntryToFirestore(uid, payload.id, journal);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, studentPath);
    }
  }

  return importedCount;
}
