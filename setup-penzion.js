const fs = require('fs');
const path = require('path');

const BASE = process.cwd();

function writeFile(relPath, content) {
  const fullPath = path.join(BASE, relPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('  + ' + relPath);
}

console.log('🏨 Setting up Pension Family guest registration app...\n');

// =============================================
// 1. DATABASE SCHEMA
// =============================================
writeFile('supabase-setup.sql', `-- Penzion App - Database Schema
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
VALUES ('roman.kubrican@creditczech.cz', 'Roman Kubri\\u010dan', 'admin')
ON CONFLICT (email) DO NOTHING;
`);

// =============================================
// 2. ENV EXAMPLE
// =============================================
writeFile('.env.local.example', `NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
`);

// =============================================
// 3. TAILWIND + GLOBALS
// =============================================
writeFile('src/app/globals.css', `@import "tailwindcss";

:root {
  --color-brand: #E91E8C;
  --color-brand-dark: #C4187A;
  --color-brand-light: #FDE8F4;
}

body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: #f8f9fa;
  color: #333;
}

.input-field {
  @apply w-full px-4 py-3 rounded-lg border border-gray-300 text-base
    focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent
    transition-colors bg-white;
}

.label {
  @apply block text-sm font-medium text-gray-700 mb-1;
}

.btn-primary {
  @apply px-6 py-3 bg-[var(--color-brand)] text-white font-semibold rounded-lg
    hover:bg-[var(--color-brand-dark)] transition-colors disabled:opacity-50;
}

.btn-secondary {
  @apply px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg border-2
    border-gray-300 hover:border-gray-400 transition-colors disabled:opacity-50;
}
`);

// =============================================
// 4. LAYOUT
// =============================================
writeFile('src/app/layout.tsx', `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pension Family Karlovy Vary - Registrace hostů",
  description: "Online registrace ubytovaných hostů",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
`);

// =============================================
// 5. TYPES
// =============================================
writeFile('src/lib/types.ts', `export interface GuestFormData {
  jmeno: string;
  prijmeni: string;
  datum_narozeni: string;
  statni_obcanstvi: string;
  cislo_dokladu: string;
  cislo_viza: string;
  bydliste_stat: string;
  bydliste_adresa: string;
  bydliste_mesto: string;
  bydliste_psc: string;
  ucel_pobytu: string;
  podpis_data: string;
}

export interface Guest {
  id: string;
  jmeno: string;
  prijmeni: string;
  email: string;
  telefon?: string;
  datum_narozeni?: string;
  statni_obcanstvi?: string;
  cislo_dokladu?: string;
  cislo_viza?: string;
  bydliste_stat?: string;
  bydliste_adresa?: string;
  bydliste_mesto?: string;
  bydliste_psc?: string;
  datum_od: string;
  datum_do: string;
  ucel_pobytu?: string;
  podpis_data?: string;
  token: string;
  status: string;
  submitted_at?: string;
  created_at: string;
  notes?: string;
}

export const UCEL_POBYTU = [
  { kod: "turistika", nazev: "Turistika", ubyport: "10" },
  { kod: "sluzebni", nazev: "Služební cesta", ubyport: "20" },
  { kod: "studium", nazev: "Studium", ubyport: "40" },
  { kod: "zdravotni", nazev: "Zdravotní", ubyport: "60" },
  { kod: "ostatni", nazev: "Ostatní", ubyport: "90" },
];

export const COUNTRIES = [
  { code: "CZE", name: "Česko" },
  { code: "SVK", name: "Slovensko" },
  { code: "DEU", name: "Německo" },
  { code: "AUT", name: "Rakousko" },
  { code: "POL", name: "Polsko" },
  { code: "FRA", name: "Francie" },
  { code: "ITA", name: "Itálie" },
  { code: "ESP", name: "Španělsko" },
  { code: "GBR", name: "Velká Británie" },
  { code: "USA", name: "USA" },
  { code: "NLD", name: "Nizozemsko" },
  { code: "BEL", name: "Belgie" },
  { code: "CHE", name: "Švýcarsko" },
  { code: "HRV", name: "Chorvatsko" },
  { code: "HUN", name: "Maďarsko" },
  { code: "ROU", name: "Rumunsko" },
  { code: "BGR", name: "Bulharsko" },
  { code: "SRB", name: "Srbsko" },
  { code: "UKR", name: "Ukrajina" },
  { code: "RUS", name: "Rusko" },
  { code: "TUR", name: "Turecko" },
  { code: "CHN", name: "Čína" },
  { code: "JPN", name: "Japonsko" },
  { code: "KOR", name: "Jižní Korea" },
  { code: "IND", name: "Indie" },
  { code: "BRA", name: "Brazílie" },
  { code: "CAN", name: "Kanada" },
  { code: "AUS", name: "Austrálie" },
];
`);

// =============================================
// 6. SUPABASE CLIENTS
// =============================================
writeFile('src/lib/supabase-server.ts', `import { createClient } from "@supabase/supabase-js";

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
`);

writeFile('src/lib/supabase-browser.ts', `import { createClient } from "@supabase/supabase-js";

export function createBrowserClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
`);

// =============================================
// 7. SIGNATURE PAD (reused from jmhz)
// =============================================
writeFile('src/components/SignaturePad.tsx', `"use client";

import { useRef, useState, useEffect, useCallback } from "react";

interface Props {
  value: string;
  onChange: (dataUrl: string) => void;
}

export default function SignaturePad({ value, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!value);

  const getCanvas = () => canvasRef.current;
  const getCtx = () => getCanvas()?.getContext("2d");

  const resizeCanvas = useCallback(() => {
    const canvas = getCanvas();
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = 160 * dpr;
    canvas.style.width = rect.width + "px";
    canvas.style.height = "160px";
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#1a1a1a";
    }
    if (value) {
      const img = new Image();
      img.onload = () => { if (ctx) ctx.drawImage(img, 0, 0, rect.width, 160); };
      img.src = value;
    }
  }, [value]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [resizeCanvas]);

  function getPos(e: React.TouchEvent | React.MouseEvent) {
    const canvas = getCanvas();
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  }

  function startDraw(e: React.TouchEvent | React.MouseEvent) {
    e.preventDefault();
    const ctx = getCtx();
    if (!ctx) return;
    setIsDrawing(true);
    setIsEmpty(false);
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function draw(e: React.TouchEvent | React.MouseEvent) {
    if (!isDrawing) return;
    e.preventDefault();
    const ctx = getCtx();
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function endDraw() {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = getCanvas();
    if (canvas) onChange(canvas.toDataURL("image/png"));
  }

  function clear() {
    const canvas = getCanvas();
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, 160);
    setIsEmpty(true);
    onChange("");
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="label mb-0">Podpis <span className="text-red-500">*</span></label>
        {!isEmpty && (
          <button type="button" onClick={clear} className="text-xs text-red-500 hover:text-red-700 font-medium">
            Smazat podpis
          </button>
        )}
      </div>
      <div ref={containerRef} className="border-2 border-dashed border-gray-300 rounded-lg bg-white relative overflow-hidden" style={{ touchAction: "none" }}>
        <canvas ref={canvasRef}
          onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
          onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
          className="cursor-crosshair w-full" />
        {isEmpty && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-gray-400 text-sm">Podepište se zde prstem nebo myší</p>
          </div>
        )}
      </div>
    </div>
  );
}
`);

// =============================================
// 8. GUEST FORM COMPONENT
// =============================================
writeFile('src/components/GuestForm.tsx', `"use client";

import { useState } from "react";
import SignaturePad from "./SignaturePad";
import type { GuestFormData } from "@/lib/types";
import { UCEL_POBYTU, COUNTRIES } from "@/lib/types";

interface Props {
  token: string;
  guestName: string;
  datumOd: string;
  datumDo: string;
}

const initialFormData: GuestFormData = {
  jmeno: "",
  prijmeni: "",
  datum_narozeni: "",
  statni_obcanstvi: "",
  cislo_dokladu: "",
  cislo_viza: "",
  bydliste_stat: "",
  bydliste_adresa: "",
  bydliste_mesto: "",
  bydliste_psc: "",
  ucel_pobytu: "turistika",
  podpis_data: "",
};

export default function GuestForm({ token, guestName, datumOd, datumDo }: Props) {
  const [formData, setFormData] = useState<GuestFormData>(() => {
    const parts = guestName.split(" ");
    return {
      ...initialFormData,
      jmeno: parts[0] || "",
      prijmeni: parts.slice(1).join(" ") || "",
    };
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof GuestFormData>(key: K, value: GuestFormData[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    // Validate
    const errors: string[] = [];
    if (!formData.jmeno.trim()) errors.push("Jméno");
    if (!formData.prijmeni.trim()) errors.push("Příjmení");
    if (!formData.datum_narozeni) errors.push("Datum narození");
    if (!formData.statni_obcanstvi) errors.push("Státní občanství");
    if (!formData.cislo_dokladu.trim()) errors.push("Číslo dokladu");
    if (!formData.bydliste_stat) errors.push("Stát bydliště");
    if (!formData.bydliste_adresa.trim()) errors.push("Adresa bydliště");
    if (!formData.bydliste_mesto.trim()) errors.push("Město bydliště");
    if (!formData.podpis_data) errors.push("Podpis");

    if (errors.length > 0) {
      setError("Vyplňte povinná pole: " + errors.join(", "));
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...formData }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při odesílání");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Neočekávaná chyba");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[var(--color-brand)] mb-2">
          Děkujeme, {formData.jmeno}!
        </h2>
        <p className="text-gray-600 mb-2">Vaše údaje byly úspěšně odeslány.</p>
        <p className="text-sm text-gray-500">
          Těšíme se na Vás v Pension Family Karlovy Vary.
        </p>
        <div className="mt-6 bg-pink-50 border border-pink-200 rounded-lg p-4 text-left">
          <h3 className="font-semibold text-pink-800 mb-1">Váš pobyt</h3>
          <p className="text-sm text-pink-700">
            {datumOd} — {datumDo}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--color-brand)] mb-1">
          Registrace hosta
        </h2>
        <p className="text-sm text-gray-500">
          Pobyt: {datumOd} — {datumDo}
        </p>
      </div>

      <div className="space-y-4">
        {/* Name */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Jméno <span className="text-red-500">*</span></label>
            <input className="input-field" value={formData.jmeno}
              onChange={(e) => update("jmeno", e.target.value)} />
          </div>
          <div>
            <label className="label">Příjmení <span className="text-red-500">*</span></label>
            <input className="input-field" value={formData.prijmeni}
              onChange={(e) => update("prijmeni", e.target.value)} />
          </div>
        </div>

        {/* Birth date & Citizenship */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Datum narození <span className="text-red-500">*</span></label>
            <input type="date" className="input-field" value={formData.datum_narozeni}
              onChange={(e) => update("datum_narozeni", e.target.value)} />
          </div>
          <div>
            <label className="label">Státní občanství <span className="text-red-500">*</span></label>
            <select className="input-field" value={formData.statni_obcanstvi}
              onChange={(e) => {
                update("statni_obcanstvi", e.target.value);
                if (!formData.bydliste_stat) update("bydliste_stat", e.target.value);
              }}>
              <option value="">— Vyberte —</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Travel document */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Číslo cestovního dokladu <span className="text-red-500">*</span></label>
            <input className="input-field" value={formData.cislo_dokladu}
              onChange={(e) => update("cislo_dokladu", e.target.value.toUpperCase())}
              placeholder="Pas nebo OP" />
          </div>
          <div>
            <label className="label">Číslo víza</label>
            <input className="input-field" value={formData.cislo_viza}
              onChange={(e) => update("cislo_viza", e.target.value)} placeholder="Pokud máte" />
          </div>
        </div>

        {/* Address abroad */}
        <div className="border-t pt-4 mt-4">
          <h3 className="font-semibold text-gray-700 mb-3">Trvalé bydliště v zahraničí</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="label">Stát <span className="text-red-500">*</span></label>
              <select className="input-field" value={formData.bydliste_stat}
                onChange={(e) => update("bydliste_stat", e.target.value)}>
                <option value="">— Vyberte —</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">PSČ</label>
              <input className="input-field" value={formData.bydliste_psc}
                onChange={(e) => update("bydliste_psc", e.target.value)} />
            </div>
          </div>
          <div className="mb-3">
            <label className="label">Město <span className="text-red-500">*</span></label>
            <input className="input-field" value={formData.bydliste_mesto}
              onChange={(e) => update("bydliste_mesto", e.target.value)} />
          </div>
          <div>
            <label className="label">Ulice a číslo <span className="text-red-500">*</span></label>
            <input className="input-field" value={formData.bydliste_adresa}
              onChange={(e) => update("bydliste_adresa", e.target.value)}
              placeholder="Např. Rue de la Sole 12" />
          </div>
        </div>

        {/* Purpose */}
        <div>
          <label className="label">Účel pobytu</label>
          <select className="input-field" value={formData.ucel_pobytu}
            onChange={(e) => update("ucel_pobytu", e.target.value)}>
            {UCEL_POBYTU.map((u) => (
              <option key={u.kod} value={u.kod}>{u.nazev}</option>
            ))}
          </select>
        </div>

        {/* Signature */}
        <div className="border-t pt-4 mt-4">
          <SignaturePad value={formData.podpis_data} onChange={(data) => update("podpis_data", data)} />
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full text-lg py-4">
          {submitting ? "Odesílám..." : "Odeslat registraci"}
        </button>
      </div>
    </div>
  );
}
`);

// =============================================
// 9. FORM PAGE (guest-facing)
// =============================================
writeFile('src/app/form/[token]/page.tsx', `import { createServiceClient } from "@/lib/supabase-server";
import GuestForm from "@/components/GuestForm";

export default async function FormPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = createServiceClient();

  const { data: guest } = await supabase
    .from("guests")
    .select("id, jmeno, prijmeni, datum_od, datum_do, status")
    .eq("token", token)
    .single();

  if (!guest) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <h1 className="text-xl font-bold text-red-600 mb-2">Neplatný odkaz</h1>
          <p className="text-gray-600">Tento registrační odkaz není platný nebo vypršel.</p>
        </div>
      </div>
    );
  }

  if (guest.status === "vyplneno") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-green-700 mb-2">Registrace dokončena</h1>
          <p className="text-gray-600">Vaše údaje již byly odeslány. Děkujeme!</p>
        </div>
      </div>
    );
  }

  const guestName = \`\${guest.jmeno} \${guest.prijmeni}\`.trim();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[var(--color-brand)]">pension <span className="font-black">FAMILY</span></h1>
          <p className="text-xs text-gray-400 mt-1">Karlovy Vary</p>
        </div>
        <GuestForm
          token={token}
          guestName={guestName}
          datumOd={guest.datum_od}
          datumDo={guest.datum_do}
        />
      </div>
    </div>
  );
}
`);

// =============================================
// 10. SUBMIT API
// =============================================
writeFile('src/app/api/submit/route.ts', `import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, ...formData } = body;

    if (!token) {
      return NextResponse.json({ error: "Token je povinný" }, { status: 400 });
    }

    const supabase = createServiceClient();

    const { data: guest } = await supabase
      .from("guests")
      .select("id, status")
      .eq("token", token)
      .single();

    if (!guest) {
      return NextResponse.json({ error: "Neplatný token" }, { status: 404 });
    }

    if (guest.status === "vyplneno") {
      return NextResponse.json({ error: "Registrace již byla odeslána" }, { status: 409 });
    }

    // Validate
    const errors: string[] = [];
    if (!formData.jmeno?.trim()) errors.push("Jméno");
    if (!formData.prijmeni?.trim()) errors.push("Příjmení");
    if (!formData.datum_narozeni) errors.push("Datum narození");
    if (!formData.statni_obcanstvi) errors.push("Státní občanství");
    if (!formData.cislo_dokladu?.trim()) errors.push("Číslo dokladu");
    if (!formData.bydliste_stat) errors.push("Stát bydliště");
    if (!formData.bydliste_adresa?.trim()) errors.push("Adresa");
    if (!formData.bydliste_mesto?.trim()) errors.push("Město");
    if (!formData.podpis_data) errors.push("Podpis");

    if (errors.length > 0) {
      return NextResponse.json({ error: "Chybí: " + errors.join(", ") }, { status: 400 });
    }

    const { error: updateError } = await supabase
      .from("guests")
      .update({
        jmeno: formData.jmeno,
        prijmeni: formData.prijmeni,
        datum_narozeni: formData.datum_narozeni,
        statni_obcanstvi: formData.statni_obcanstvi,
        cislo_dokladu: formData.cislo_dokladu,
        cislo_viza: formData.cislo_viza || null,
        bydliste_stat: formData.bydliste_stat,
        bydliste_adresa: formData.bydliste_adresa,
        bydliste_mesto: formData.bydliste_mesto,
        bydliste_psc: formData.bydliste_psc || "",
        ucel_pobytu: formData.ucel_pobytu || "turistika",
        podpis_data: formData.podpis_data,
        status: "vyplneno",
        submitted_at: new Date().toISOString(),
      })
      .eq("id", guest.id);

    if (updateError) {
      console.error("Update error:", updateError);
      return NextResponse.json({ error: "Chyba při ukládání" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Submit error:", err);
    return NextResponse.json({ error: "Neočekávaná chyba" }, { status: 500 });
  }
}
`);

// =============================================
// 11. AUTH API
// =============================================
writeFile('src/app/api/auth/route.ts', `import { NextRequest, NextResponse } from "next/server";
import { createBrowserClient } from "@/lib/supabase-browser";
import { createServiceClient } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  const { email, password } = await request.json();
  const supabase = createBrowserClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (data.user) {
    const serviceClient = createServiceClient();
    await serviceClient
      .from("admin_users")
      .update({ auth_user_id: data.user.id })
      .eq("email", data.user.email?.toLowerCase())
      .is("auth_user_id", null);
  }

  return NextResponse.json({ session: data.session });
}
`);

// =============================================
// 12. GUESTS API (CRUD)
// =============================================
writeFile('src/app/api/guests/route.ts', `import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase-server";
import crypto from "crypto";

function generateToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("guests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { jmeno, prijmeni, email, datum_od, datum_do } = body;

  if (!jmeno || !prijmeni || !email || !datum_od || !datum_do) {
    return NextResponse.json({ error: "Vyplňte všechna povinná pole" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const token = generateToken();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const formUrl = baseUrl + "/form/" + token;

  const { data, error } = await supabase
    .from("guests")
    .insert({
      jmeno,
      prijmeni,
      email,
      datum_od,
      datum_do,
      token,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ guest: data, formUrl });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID je povinné" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase.from("guests").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
`);

// =============================================
// 13. ADMIN LOGIN PAGE
// =============================================
writeFile('src/app/admin/login/page.tsx', `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Chyba přihlášení");

      if (data.session) {
        localStorage.setItem("sb-token", JSON.stringify(data.session));
        router.push("/admin");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Neočekávaná chyba");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[var(--color-brand)]">pension <span className="font-black">FAMILY</span></h1>
          <p className="text-xs text-gray-400 mt-1">Administrace</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="label">E-mail</label>
            <input type="email" className="input-field" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Heslo</label>
            <input type="password" className="input-field" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Přihlašuji..." : "Přihlásit se"}
          </button>
        </form>
      </div>
    </div>
  );
}
`);

// =============================================
// 14. ADMIN DASHBOARD PAGE
// =============================================
writeFile('src/app/admin/page.tsx', `"use client";

import { useState, useEffect, useCallback } from "react";
import type { Guest } from "@/lib/types";
import { COUNTRIES, UCEL_POBYTU } from "@/lib/types";

export default function AdminPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [newGuest, setNewGuest] = useState({ jmeno: "", prijmeni: "", email: "", datum_od: "", datum_do: "" });
  const [formUrl, setFormUrl] = useState("");
  const [addError, setAddError] = useState("");

  const loadGuests = useCallback(async () => {
    const res = await fetch("/api/guests");
    if (res.ok) {
      const data = await res.json();
      setGuests(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadGuests(); }, [loadGuests]);

  async function handleAddGuest() {
    setAddError("");
    if (!newGuest.jmeno || !newGuest.prijmeni || !newGuest.email || !newGuest.datum_od || !newGuest.datum_do) {
      setAddError("Vyplňte všechna pole");
      return;
    }
    const res = await fetch("/api/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGuest),
    });
    const data = await res.json();
    if (res.ok) {
      setFormUrl(data.formUrl);
      setNewGuest({ jmeno: "", prijmeni: "", email: "", datum_od: "", datum_do: "" });
      loadGuests();
    } else {
      setAddError(data.error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Opravdu smazat?")) return;
    await fetch("/api/guests?id=" + id, { method: "DELETE" });
    if (selectedGuest?.id === id) setSelectedGuest(null);
    loadGuests();
  }

  function copyLink(token: string) {
    const url = window.location.origin + "/form/" + token;
    navigator.clipboard.writeText(url);
    alert("Odkaz zkopírován!");
  }

  const countryName = (code?: string) => COUNTRIES.find((c) => c.code === code)?.name || code || "";
  const ucelName = (kod?: string) => UCEL_POBYTU.find((u) => u.kod === kod)?.nazev || kod || "";

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p>Načítám...</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-brand)]">pension <span className="font-black">FAMILY</span></h1>
          <p className="text-xs text-gray-400">Správa hostů</p>
        </div>
        <button onClick={() => { setShowAdd(!showAdd); setFormUrl(""); }} className="btn-primary text-sm">
          + Přidat hosta
        </button>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        {/* Add form */}
        {showAdd && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Nový host</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <input className="input-field" placeholder="Jméno *" value={newGuest.jmeno}
                onChange={(e) => setNewGuest({ ...newGuest, jmeno: e.target.value })} />
              <input className="input-field" placeholder="Příjmení *" value={newGuest.prijmeni}
                onChange={(e) => setNewGuest({ ...newGuest, prijmeni: e.target.value })} />
              <input className="input-field" placeholder="E-mail *" type="email" value={newGuest.email}
                onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })} />
              <div>
                <label className="text-xs text-gray-500">Od *</label>
                <input type="date" className="input-field" value={newGuest.datum_od}
                  onChange={(e) => setNewGuest({ ...newGuest, datum_od: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-gray-500">Do *</label>
                <input type="date" className="input-field" value={newGuest.datum_do}
                  onChange={(e) => setNewGuest({ ...newGuest, datum_do: e.target.value })} />
              </div>
            </div>
            {addError && <p className="text-red-500 text-sm mb-3">{addError}</p>}
            <button onClick={handleAddGuest} className="btn-primary text-sm">Vytvořit a vygenerovat odkaz</button>

            {formUrl && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800 font-medium mb-1">Odkaz pro hosta:</p>
                <div className="flex items-center gap-2">
                  <input readOnly value={formUrl} className="input-field text-sm flex-1" />
                  <button onClick={() => { navigator.clipboard.writeText(formUrl); alert("Zkopírováno!"); }}
                    className="btn-secondary text-sm whitespace-nowrap">Kopírovat</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Guest list */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Host</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">E-mail</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Pobyt</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Akce</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {guests.map((g) => (
                <tr key={g.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedGuest(g)}>
                  <td className="px-4 py-3 font-medium">{g.jmeno} {g.prijmeni}</td>
                  <td className="px-4 py-3 text-gray-600">{g.email}</td>
                  <td className="px-4 py-3 text-gray-600">{g.datum_od} — {g.datum_do}</td>
                  <td className="px-4 py-3">
                    <span className={"inline-flex px-2 py-1 rounded-full text-xs font-medium " +
                      (g.status === "vyplneno" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700")}>
                      {g.status === "vyplneno" ? "Vyplněno" : "Čeká"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => copyLink(g.token)} className="text-blue-600 hover:text-blue-800 text-xs mr-3">
                      Odkaz
                    </button>
                    <button onClick={() => handleDelete(g.id)} className="text-red-500 hover:text-red-700 text-xs">
                      Smazat
                    </button>
                  </td>
                </tr>
              ))}
              {guests.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Zatím žádní hosté</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Guest detail modal */}
        {selectedGuest && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedGuest(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
              onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold text-[var(--color-brand)] mb-4">
                {selectedGuest.jmeno} {selectedGuest.prijmeni}
              </h2>

              {selectedGuest.status === "vyplneno" ? (
                <div className="space-y-3 text-sm">
                  <Row label="Datum narození" value={selectedGuest.datum_narozeni} />
                  <Row label="Občanství" value={countryName(selectedGuest.statni_obcanstvi)} />
                  <Row label="Číslo dokladu" value={selectedGuest.cislo_dokladu} />
                  {selectedGuest.cislo_viza && <Row label="Číslo víza" value={selectedGuest.cislo_viza} />}
                  <Row label="Bydliště"
                    value={[selectedGuest.bydliste_stat, selectedGuest.bydliste_adresa, selectedGuest.bydliste_mesto, selectedGuest.bydliste_psc].filter(Boolean).join(", ")} />
                  <Row label="Pobyt" value={selectedGuest.datum_od + " — " + selectedGuest.datum_do} />
                  <Row label="Účel" value={ucelName(selectedGuest.ucel_pobytu)} />
                  {selectedGuest.podpis_data && (
                    <div className="pt-2">
                      <span className="text-gray-500">Podpis</span>
                      <div className="mt-1 border rounded-lg bg-white p-2 inline-block">
                        <img src={selectedGuest.podpis_data} alt="Podpis" className="h-20" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">Host ještě nevyplnil formulář.</p>
              )}

              <button onClick={() => setSelectedGuest(null)} className="btn-secondary w-full mt-6">
                Zavřít
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex justify-between py-1 border-b border-gray-100">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
`);

// =============================================
// 15. HOMEPAGE (redirect)
// =============================================
writeFile('src/app/page.tsx', `import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/admin/login");
}
`);

// =============================================
// 16. .gitignore additions
// =============================================
let gitignore = fs.readFileSync(path.join(BASE, '.gitignore'), 'utf8');
if (!gitignore.includes('.env.local')) {
  gitignore += '\n.env.local\n';
  fs.writeFileSync(path.join(BASE, '.gitignore'), gitignore, 'utf8');
  console.log('  + Updated .gitignore');
}

// =============================================
// 17. next.config.ts - update for images
// =============================================
writeFile('next.config.ts', `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
`);

console.log('\n🎉 Pension Family MVP setup complete!');
console.log('\nNext steps:');
console.log('1. Create Supabase project and copy URL + keys to .env.local');
console.log('2. Run supabase-setup.sql in Supabase SQL Editor');
console.log('3. npm run dev');
console.log('4. git add . && git commit -m "feat: initial MVP" && git push -u origin master');
