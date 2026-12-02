export type HdTypeKey =
  | 'Generator'
  | 'Manifesting Generator'
  | 'Projector'
  | 'Manifestor'
  | 'Reflector';

export type MatrixNodeKey =
  | 'kepribadian'
  | 'bakat'
  | 'tujuan'
  | 'inti'
  | 'relasi';

export type DashboardTab = 'semua' | 'hd' | 'matrix' | 'pedagogi' | 'jurnal';

export interface HdArchetype {
  labelPendek: string;
  judulTipe: string;
  deskripsiTipe: string;
  strategiJudul: string;
  strategiIsi: string;
  kekuatan: string[];
  tantangan: string[];
  pendekatanGuru: string[];
  saranOrtu: string[];
}

export interface AuthorityProfile {
  nama: string;
  isi: string;
}

export interface RoleProfile {
  kode: string;
  nama: string;
  isi: string;
}

export interface EnergyCenter {
  nama: string;
  status: 'Terdefinisi' | 'Terbuka';
  ket: string;
}

export interface DestinyEnergyMeaning {
  nama: string;
  cahaya: string;
  bayangan: string;
  gayaBelajar: string;
}

export interface DestinyMatrixData {
  titikA: number;
  titikB: number;
  titikC: number;
  titikD: number;
  titikTengah: number;
  titikRelasi: number;
  sudutTL: number;
  sudutTR: number;
  sudutBR: number;
  sudutBL: number;
  dalamKiri: number;
}

export interface HumanDesignData {
  tipeKey: HdTypeKey;
  otoritas: AuthorityProfile;
  profilPeran: RoleProfile;
  pusatEnergi: EnergyCenter[];
}

export interface JournalEntry {
  id: string;
  tanggal: string;
  topik: string;
  isi: string;
}

export interface StudentProfile {
  id: string;
  nama: string;
  kelas: string;
  gender: 'Perempuan' | 'Laki-laki';
  tgl: number;
  bln: number;
  thn: number;
  usia: number;
  jamLahir: string;
  isJamDefault: boolean;
  observasiAwal: string;
  kodeProfil: string;
  hd: HumanDesignData;
  matrix: DestinyMatrixData;
  jurnalList: JournalEntry[];
  diperbaruiPada: string;
}

export interface StudentFormValues {
  editId: string;
  nama: string;
  kelas: string;
  gender: 'Perempuan' | 'Laki-laki';
  tgl: string;
  bln: string;
  thn: string;
  jamLahir: string;
  observasiAwal: string;
}
