-- Penzion App - Database Schema
-- Run this in Supabase SQL Editor

-- Guests table
CREATE TABLE IF NOT EXISTS guests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  jmeno text NOT NULL DEFAULT '',
  prijmeni text NOT NULL DEFAULT '',
  email text,
  telefon text,
  datum_narozeni date,
  statni_obcanstvi text DEFAULT '',
  cislo_dokladu text DEFAULT '',
  cislo_viza text,
  bydliste_stat text DEFAULT '',
  bydliste_adresa text DEFAULT '',
  bydliste_mesto text DEFAULT '',
  bydliste_psc text DEFAULT '',
  datum_od date NOT NULL,
  datum_do date NOT NULL,
  ucel_pobytu text DEFAULT 'turistika',
  podpis_data text,
  token text UNIQUE NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'vyplneno')),
  submitted_at timestamptz,
  created_at timestamptz DEFAULT now(),
  notes text
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role text DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
  auth_user_id uuid UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_guests_token ON guests(token);
CREATE INDEX IF NOT EXISTS idx_guests_status ON guests(status);
CREATE INDEX IF NOT EXISTS idx_guests_datum_od ON guests(datum_od);

-- RLS
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access guests" ON guests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access admin" ON admin_users FOR ALL USING (true) WITH CHECK (true);

-- Insert first admin
INSERT INTO admin_users (email, name, role)
VALUES ('roman.kubrican@creditczech.cz', 'Roman Kubri\u010dan', 'admin')
ON CONFLICT (email) DO NOTHING;
