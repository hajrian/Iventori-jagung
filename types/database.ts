export type JagungMasuk = {
  id: string;
  nama_petani: string;
  no_hp: string;
  alamat: string;
  kadar_air: number;
  juru_catat: string;
  tanggal: string;
  jam: string;
  total_berat: number;
  created_at: string;
};

export type Karung = {
  id: string;
  jagung_masuk_id: string;
  berat: number;
  created_at: string;
};

export type JagungKeluar = {
  id: string;
  jagung_masuk_id: string;
  total_berat: number;
  tujuan: string;
  driver: string;
  no_polisi: string;
  harga_per_kg: number;
  tanggal: string;
  jam: string;
  foto_armada: string;
  foto_nota: string;
  keterangan: string;
  created_at: string;
};

export type JagungMasukWithKarung = JagungMasuk & {
  karung: Karung[];
};

export type JagungKeluarWithMasuk = JagungKeluar & {
  jagung_masuk: JagungMasuk;
};
