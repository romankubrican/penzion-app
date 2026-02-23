"use client";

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
