"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

const VOORBEELDEN = [
  "een spannende film over de ruimte uit de jaren 90",
  "iets grappigs voor een filmavond met vrienden",
  "een animatiefilm korter dan 90 minuten",
];

// Leest ?modus=ai uit de url, zodat een link meteen de AI-zoekfunctie kan openen
export function ZoekFormulierUitUrl() {
  const modus = useSearchParams().get("modus") === "ai" ? "ai" : "titel";
  return <ZoekFormulier key={modus} startModus={modus} />;
}

export default function ZoekFormulier({ startModus = "titel" }) {
  // "titel" = zoeken op filmtitel, "ai" = beschrijven met AI
  const [modus, setModus] = useState(startModus);
  const isAi = modus === "ai";

  return (
    <>
      {/* De keuze staat buiten het formulier, zodat hij niet in de url terechtkomt */}
      <fieldset>
        <legend className="sr-only">Hoe wil je zoeken?</legend>
        <div className="segment">
          <label>
            <input type="radio" name="modus" checked={!isAi} onChange={() => setModus("titel")} />
            Op titel
          </label>
          <label>
            <input type="radio" name="modus" checked={isAi} onChange={() => setModus("ai")} />
            Beschrijven met AI
          </label>
        </div>
      </fieldset>

      {/* Gewoon HTML-formulier: stuurt naar /zoeken?q=... of /ai?vraag=... */}
      <form action={isAi ? "/ai" : "/zoeken"}>
        <div className="veld">
          <label htmlFor="zoekveld">{isAi ? "Wat wil je zien?" : "Filmtitel"}</label>
          <div className="zoekbalk">
            <input
              id="zoekveld"
              type="search"
              name={isAi ? "vraag" : "q"}
              placeholder={isAi ? "Bijv. een spannende film over de ruimte uit de jaren 90" : "Bijv. Interstellar"}
              required
            />
            <button type="submit" className="knop knop-groot">
              Zoeken
            </button>
          </div>
          {isAi && (
            <p className="klein grijs" style={{ margin: 0 }}>
              De AI zet je zin om in filters (genre, periode, onderwerp) en zoekt daarmee in TMDB.
            </p>
          )}
        </div>
      </form>

      {isAi && (
        <>
          <p style={{ margin: "0 0 4px", fontWeight: 600 }}>Probeer bijvoorbeeld:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {VOORBEELDEN.map((zin) => (
              <li key={zin}>
                <Link href={`/ai?vraag=${encodeURIComponent(zin)}`}>{zin}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
