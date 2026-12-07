import { Suspense } from "react";
import Link from "next/link";
import Poster from "@/components/Poster";
import WatchlistKnop from "@/components/WatchlistKnop";
import Foutmelding from "@/components/Foutmelding";
import { LijstSkelet } from "@/components/Skelet";
import { zoekMetAi, aiIngesteld } from "@/lib/ai";

export const metadata = { title: "Zoeken met AI" };

const VOORBEELDEN = [
  "een spannende film over de ruimte uit de jaren 90",
  "iets grappigs voor een filmavond met vrienden",
  "een animatiefilm korter dan 90 minuten",
  "een enge film met zombies na 2010",
  "een waargebeurd oorlogsdrama",
];

export default function AiPagina({ searchParams }) {
  return (
    <main className="container smal">
      <Suspense fallback={<p role="status" className="grijs">Laden…</p>}>
        <Inhoud searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Inhoud({ searchParams }) {
  const { vraag: ruw = "" } = await searchParams;
  // Maximaal 200 tekens, zodat niemand hele lappen tekst naar de AI stuurt
  const vraag = String(ruw).trim().slice(0, 200);

  return (
    <>
      <h1>Zoeken met AI</h1>
      <form action="/ai" role="search" className="veld" style={{ marginBottom: 28 }}>
        <label htmlFor="vraag">Wat wil je zien?</label>
        <div className="zoekbalk">
          <input
            id="vraag"
            type="search"
            name="vraag"
            defaultValue={vraag}
            maxLength={200}
            placeholder="Bijv. een spannende film over de ruimte uit de jaren 90"
            required
          />
          <button type="submit" className="knop knop-groot">
            Zoeken
          </button>
        </div>
        <p className="klein grijs" style={{ margin: 0 }}>
          Liever op titel? <Link href="/zoeken">Zoek op titel</Link>
        </p>
      </form>

      {vraag ? (
        // key={vraag}: bij een nieuwe vraag zie je meteen weer de laadmelding
        <Suspense key={vraag} fallback={<AiLaden vraag={vraag} />}>
          <AiResultaat vraag={vraag} />
        </Suspense>
      ) : (
        <Voorbeelden />
      )}
    </>
  );
}

async function AiResultaat({ vraag }) {
  const resultaat = await zoekMetAi(vraag);
  if (resultaat.fout) return <Foutmelding soort={resultaat.fout} />;

  const { begrepen, films, bron, aiFout, losgelaten } = resultaat;
  const periode =
    begrepen.jaarVan && begrepen.jaarTot
      ? begrepen.jaarVan === begrepen.jaarTot
        ? `${begrepen.jaarVan}`
        : `${begrepen.jaarVan} – ${begrepen.jaarTot}`
      : begrepen.jaarVan
        ? `vanaf ${begrepen.jaarVan}`
        : begrepen.jaarTot
          ? `tot en met ${begrepen.jaarTot}`
          : null;

  const regels = [
    ["Genre", begrepen.genres.join(", ")],
    ["Periode", periode],
    ["Onderwerp", begrepen.onderwerpen.join(", ")],
    ["Sfeer", begrepen.sfeer],
    ["Lengte", begrepen.maxMinuten && `maximaal ${begrepen.maxMinuten} minuten`],
  ].filter(([, waarde]) => waarde);

  // Link naar de gewone zoekpagina met dezelfde genres en periode
  const meer = new URLSearchParams();
  begrepen.genreIds.forEach((id) => meer.append("genre", id));
  if (begrepen.jaarVan) meer.set("van", begrepen.jaarVan);
  if (begrepen.jaarTot) meer.set("tot", begrepen.jaarTot);

  return (
    <>
      <section className="begrepen" aria-labelledby="begrepen-kop">
        <h2 id="begrepen-kop">Zo heb ik je vraag begrepen</h2>
        {regels.length > 0 ? (
          <dl className="gegevens">
            {regels.map(([naam, waarde]) => (
              <div key={naam} style={{ display: "contents" }}>
                <dt>{naam}</dt>
                <dd>{waarde}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p style={{ margin: 0 }}>Ik herkende geen genre, periode of onderwerp. Hieronder staan populaire films.</p>
        )}
        <p className="klein grijs" style={{ margin: "10px 0 0" }}>
          {losgelaten && "Met alle filters vond ik te weinig films, dus ik heb er een paar losgelaten. "}
          Klopt dit niet? Pas je zin aan en zoek opnieuw.
        </p>
      </section>

      <section aria-labelledby="ai-resultaten">
        <h2 id="ai-resultaten" style={{ fontSize: 18, fontWeight: 400, marginBottom: 8 }}>
          <strong>{films.length} films</strong> die passen bij je omschrijving
        </h2>

        {films.length === 0 ? (
          <div className="leeg">
            <p style={{ margin: 0 }}>Ik vond geen films. Probeer het eens anders te omschrijven.</p>
          </div>
        ) : (
          <ol className="ai-lijst">
            {films.map((film) => (
              <li key={film.id}>
                <div className="poster-wrap">
                  <Link href={`/film/${film.id}`} className="poster-link" aria-hidden="true" tabIndex={-1}>
                    <Poster pad={film.posterPad} sizes="96px" />
                  </Link>
                  <WatchlistKnop film={film} klein />
                </div>
                <div className="info">
                  <h3>
                    <Link href={`/film/${film.id}`}>{film.titel}</Link>{" "}
                    {film.jaar && <span className="grijs" style={{ fontWeight: 400 }}>({film.jaar})</span>}
                  </h3>
                  <p className="klein grijs" style={{ margin: "2px 0 0" }}>
                    {[film.genreNamen.slice(0, 3).join(", "), film.score && `★ ${film.score}`].filter(Boolean).join(" · ")}
                  </p>
                  <p style={{ margin: "8px 0 0" }}>
                    <strong>Waarom deze film?</strong> {film.waarom}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="ai-voet">
          {meer.toString() && (
            <Link href={`/zoeken?${meer}`} className="knop knop-neutraal">
              Meer films met deze filters
            </Link>
          )}
          <p className="klein grijs" style={{ margin: 0 }}>
            {bron === "ai"
              ? "De uitleg is gemaakt door AI en kan fouten bevatten."
              : aiFout
                ? "De AI was even niet bereikbaar, dus ik heb woordherkenning gebruikt."
                : "Gemaakt met woordherkenning."}
            {!aiIngesteld() && process.env.NODE_ENV === "development" && (
              <> Zet een AI-sleutel in <code>.env.local</code> voor slimmere resultaten.</>
            )}
          </p>
        </div>
      </section>
    </>
  );
}

function AiLaden({ vraag }) {
  return (
    <div aria-busy="true">
      <div className="begrepen">
        <p role="status" style={{ margin: 0 }}>
          Ik zoek films die passen bij “{vraag}”…
        </p>
        <p className="klein grijs" style={{ margin: "4px 0 0" }}>Duurt meestal een paar seconden.</p>
      </div>
      <LijstSkelet aantal={5} />
    </div>
  );
}

function Voorbeelden() {
  return (
    <section aria-labelledby="voorbeelden-kop">
      <h2 id="voorbeelden-kop" style={{ fontSize: 18 }}>Probeer bijvoorbeeld</h2>
      <ul className="voorbeelden">
        {VOORBEELDEN.map((zin) => (
          <li key={zin}>
            <Link href={`/ai?vraag=${encodeURIComponent(zin)}`}>{zin}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
