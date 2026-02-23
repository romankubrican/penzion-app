import { NextRequest, NextResponse } from "next/server";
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
