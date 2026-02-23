import { NextRequest, NextResponse } from "next/server";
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
