import type { JagungKeluar, JagungMasuk, JagungMasukWithKarung, JagungKeluarWithMasuk, Karung } from '@/types/database';

type CreateMasukInput = Omit<JagungMasuk, 'id' | 'created_at' | 'total_berat'> & {
  karung: Array<{ berat: number }>;
};

type CreateKeluarInput = Omit<JagungKeluar, 'id' | 'created_at' | 'total_berat'> & {
  jagung_masuk_id: string;
};

const nowIso = () => new Date().toISOString();

const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

let masuk: JagungMasuk[] = [
  {
    id: 'm-1',
    nama_petani: 'Aminah',
    no_hp: '081234567890',
    alamat: 'Desa Bara',
    kadar_air: 14.2,
    juru_catat: 'Rian',
    tanggal: new Date().toISOString().split('T')[0],
    jam: '09:10',
    total_berat: 820,
    created_at: nowIso(),
  },
  {
    id: 'm-2',
    nama_petani: 'Bahar',
    no_hp: '082345678901',
    alamat: 'Dusun 2',
    kadar_air: 15.1,
    juru_catat: 'Rian',
    tanggal: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    jam: '15:40',
    total_berat: 640,
    created_at: nowIso(),
  },
];

let karung: Karung[] = [
  { id: 'k-1', jagung_masuk_id: 'm-1', berat: 40, created_at: nowIso() },
  { id: 'k-2', jagung_masuk_id: 'm-1', berat: 42, created_at: nowIso() },
  { id: 'k-3', jagung_masuk_id: 'm-1', berat: 38, created_at: nowIso() },
  { id: 'k-4', jagung_masuk_id: 'm-2', berat: 32, created_at: nowIso() },
  { id: 'k-5', jagung_masuk_id: 'm-2', berat: 34, created_at: nowIso() },
];

let keluar: JagungKeluar[] = [
  {
    id: 'klo-1',
    jagung_masuk_id: 'm-1',
    total_berat: 820,
    tujuan: 'Gudang Makassar',
    driver: 'Udin',
    no_polisi: 'DD 1234 XX',
    harga_per_kg: 5200,
    tanggal: new Date().toISOString().split('T')[0],
    jam: '11:20',
    foto_armada: '',
    foto_nota: '',
    keterangan: 'Pengiriman pertama',
    created_at: nowIso(),
  },
];

export async function listMasuk(): Promise<JagungMasuk[]> {
  return masuk.slice().sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
}

export async function listKeluar(): Promise<JagungKeluar[]> {
  return keluar.slice().sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
}

export async function getMasukDetail(id: string): Promise<JagungMasukWithKarung | null> {
  const m = masuk.find((x) => x.id === id);
  if (!m) return null;
  return { ...m, karung: karung.filter((k) => k.jagung_masuk_id === id) };
}

export async function getKeluarDetail(id: string): Promise<JagungKeluarWithMasuk | null> {
  const k = keluar.find((x) => x.id === id);
  if (!k) return null;
  const m = masuk.find((x) => x.id === k.jagung_masuk_id);
  if (!m) return null;
  return { ...k, jagung_masuk: m };
}

export async function createMasuk(input: CreateMasukInput): Promise<JagungMasukWithKarung> {
  const id = makeId();
  const created_at = nowIso();
  const total_berat = input.karung.reduce((sum, x) => sum + (Number(x.berat) || 0), 0);

  const row: JagungMasuk = {
    id,
    created_at,
    total_berat,
    nama_petani: input.nama_petani,
    no_hp: input.no_hp,
    alamat: input.alamat,
    kadar_air: input.kadar_air,
    juru_catat: input.juru_catat,
    tanggal: input.tanggal,
    jam: input.jam,
  };

  masuk = [row, ...masuk];
  const kRows: Karung[] = input.karung
    .filter((x) => Number(x.berat) > 0)
    .map((x) => ({ id: makeId(), jagung_masuk_id: id, berat: Number(x.berat), created_at }));
  karung = [...kRows, ...karung];

  return { ...row, karung: kRows };
}

export async function createKeluar(input: CreateKeluarInput): Promise<JagungKeluar | null> {
  const m = masuk.find((x) => x.id === input.jagung_masuk_id);
  if (!m) return null;

  const row: JagungKeluar = {
    id: makeId(),
    created_at: nowIso(),
    jagung_masuk_id: input.jagung_masuk_id,
    total_berat: m.total_berat,
    tujuan: input.tujuan,
    driver: input.driver,
    no_polisi: input.no_polisi,
    harga_per_kg: input.harga_per_kg,
    tanggal: input.tanggal,
    jam: input.jam,
    foto_armada: input.foto_armada,
    foto_nota: input.foto_nota,
    keterangan: input.keterangan,
  };

  keluar = [row, ...keluar];
  return row;
}

export async function getDashboardStats(): Promise<{
  totalMasuk: number;
  totalKeluar: number;
  sisaStok: number;
  totalNilai: number;
}> {
  const masukAll = await listMasuk();
  const keluarAll = await listKeluar();

  const totalMasuk = masukAll.reduce((sum, r) => sum + Number(r.total_berat), 0);
  const totalKeluar = keluarAll.reduce((sum, r) => sum + Number(r.total_berat), 0);
  const totalNilai = keluarAll.reduce((sum, r) => sum + Number(r.total_berat) * Number(r.harga_per_kg), 0);

  return {
    totalMasuk,
    totalKeluar,
    sisaStok: totalMasuk - totalKeluar,
    totalNilai,
  };
}

