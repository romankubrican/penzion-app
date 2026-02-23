"use client";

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
