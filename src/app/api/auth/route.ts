import { NextRequest, NextResponse } from "next/server";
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
