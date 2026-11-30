import { Suspense } from "react";
import Link from "next/link";

export const metadata = { title: "Zoekresultaten" };

// Tijdelijke pagina: de echte zoekresultaten komen in stap 3.
export default function ZoekenPagina({ searchParams }) {
  return (
    <main className="container">
      <Suspense fallback={<p>Laden…</p>}>
        <Inhoud searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Inhoud({ searchParams }) {
  const { q } = await searchParams;

  return (
    <>
      <h1>Resultaten voor “{q}”</h1>
      <p className="grijs">Deze pagina wordt gebouwd in stap 3.</p>
      <p>
        <Link href="/">Terug naar zoeken</Link>
      </p>
    </>
  );
}
