/*
  # Create Samakai Desa Bara - Corn Tracking Tables

  1. New Tables
    - `jagung_masuk` - Records incoming corn deliveries from farmers
      - `id` (uuid, primary key)
      - `nama_petani` (text) - Farmer name
      - `no_hp` (text) - Phone number
      - `alamat` (text) - Address
      - `kadar_air` (numeric) - Water content percentage
      - `juru_catat` (text) - Recorder name
      - `tanggal` (date) - Date of entry
      - `jam` (time) - Time of entry
      - `total_berat` (numeric) - Total weight auto-calculated
      - `created_at` (timestamptz)
    
    - `karung` - Individual sack weights per jagung_masuk entry
      - `id` (uuid, primary key)
      - `jagung_masuk_id` (uuid, FK to jagung_masuk)
      - `berat` (numeric) - Weight of this sack in kg
      - `created_at` (timestamptz)
    
    - `jagung_keluar` - Records outgoing corn shipments
      - `id` (uuid, primary key)
      - `jagung_masuk_id` (uuid, FK to jagung_masuk) - Reference to incoming record
      - `total_berat` (numeric) - Total weight (from jagung_masuk)
      - `tujuan` (text) - Destination
      - `driver` (text) - Driver name
      - `no_polisi` (text) - Vehicle plate number
      - `harga_per_kg` (numeric) - Price per kg
      - `tanggal` (date) - Date of exit
      - `jam` (time) - Time of exit
      - `foto_armada` (text) - URL/path for fleet photo
      - `foto_nota` (text) - URL/path for receipt photo
      - `keterangan` (text) - Notes
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Allow authenticated users full CRUD on their data
    - Allow anonymous read access for dashboard display
*/

-- Jagung Masuk table
CREATE TABLE IF NOT EXISTS jagung_masuk (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_petani text NOT NULL,
  no_hp text NOT NULL DEFAULT '',
  alamat text NOT NULL DEFAULT '',
  kadar_air numeric(5,2) NOT NULL DEFAULT 0,
  juru_catat text NOT NULL DEFAULT '',
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  jam time NOT NULL DEFAULT CURRENT_TIME,
  total_berat numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE jagung_masuk ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access for all users"
  ON jagung_masuk FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON jagung_masuk FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users"
  ON jagung_masuk FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete for authenticated users"
  ON jagung_masuk FOR DELETE
  TO authenticated
  USING (true);

-- Karung (sack) table
CREATE TABLE IF NOT EXISTS karung (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jagung_masuk_id uuid NOT NULL REFERENCES jagung_masuk(id) ON DELETE CASCADE,
  berat numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE karung ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access for all users"
  ON karung FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON karung FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users"
  ON karung FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete for authenticated users"
  ON karung FOR DELETE
  TO authenticated
  USING (true);

-- Jagung Keluar table
CREATE TABLE IF NOT EXISTS jagung_keluar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jagung_masuk_id uuid NOT NULL REFERENCES jagung_masuk(id) ON DELETE CASCADE,
  total_berat numeric(10,2) NOT NULL DEFAULT 0,
  tujuan text NOT NULL DEFAULT '',
  driver text NOT NULL DEFAULT '',
  no_polisi text NOT NULL DEFAULT '',
  harga_per_kg numeric(12,2) NOT NULL DEFAULT 0,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  jam time NOT NULL DEFAULT CURRENT_TIME,
  foto_armada text DEFAULT '',
  foto_nota text DEFAULT '',
  keterangan text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE jagung_keluar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access for all users"
  ON jagung_keluar FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow insert for authenticated users"
  ON jagung_keluar FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update for authenticated users"
  ON jagung_keluar FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete for authenticated users"
  ON jagung_keluar FOR DELETE
  TO authenticated
  USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_karung_jagung_masuk_id ON karung(jagung_masuk_id);
CREATE INDEX IF NOT EXISTS idx_jagung_keluar_jagung_masuk_id ON jagung_keluar(jagung_masuk_id);
CREATE INDEX IF NOT EXISTS idx_jagung_masuk_tanggal ON jagung_masuk(tanggal);
CREATE INDEX IF NOT EXISTS idx_jagung_keluar_tanggal ON jagung_keluar(tanggal);
