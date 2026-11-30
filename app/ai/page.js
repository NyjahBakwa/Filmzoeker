import { Suspense } from "react";
import Link from "next/link";

export const metadata = { title: "Zoeken met AI" };

// Tijdelijke pagina: zoeken met AI komt in stap 6.
export default function AiPagina({ searchParams }) {
  return (
    <main className="container smal">
      <Suspense fallback={<p>Laden…</p>}>
        <Inhoud searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Inhoud({ searchParams }) {
  const { vraag } = await searchParams;

  return (
    <>
      <h1>Zoeken met AI</h1>
      <p>
        Je vroeg: <strong>{vraag}</strong>
      </p>
      <p className="grijs">Deze pagina wordt gebouwd in stap 6.</p>
      <p>
        <Link href="/">Terug naar zoeken</Link>
      </p>
    </>
  );
}
