"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

// Knop die de pagina opnieuw laat ophalen (bijv. na een fout bij TMDB)
export default function OpnieuwKnop() {
  const router = useRouter();
  const [bezig, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="knop"
      disabled={bezig}
      onClick={() => startTransition(() => router.refresh())}
    >
      {bezig ? "Bezig…" : "Opnieuw proberen"}
    </button>
  );
}
