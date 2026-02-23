import { createServiceClient } from "@/lib/supabase-server";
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

  const guestName = `${guest.jmeno} ${guest.prijmeni}`.trim();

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
