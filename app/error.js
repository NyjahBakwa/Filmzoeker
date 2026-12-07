"use client"; // Foutpagina's moeten client-componenten zijn

import { useEffect } from "react";
import Link from "next/link";

// Wordt getoond als er onverwacht iets misgaat op een pagina.
// De header en footer blijven gewoon staan.
export default function Fout({ error, retry }) {
  useEffect(() => {
    // In de terminal/browserconsole zie je wat er mis ging (handig bij het zoeken naar de oorzaak)
    console.error(error);
  }, [error]);

  return (
    <main className="container">
      <div className="foutpagina" role="alert">
        <p className="foutcode" aria-hidden="true">Oeps</p>
        <h1>Er ging iets mis</h1>
        <p className="intro">
          Deze pagina kon niet geladen worden. Probeer het opnieuw, of ga terug naar de homepagina.
        </p>
        <div className="knoppen">
          <button type="button" className="knop knop-groot" onClick={() => retry()}>
            Opnieuw proberen
          </button>
          <Link href="/" className="knop knop-neutraal knop-groot">
            Naar de homepagina
          </Link>
        </div>
      </div>
    </main>
  );
}
