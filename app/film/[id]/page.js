import { Suspense } from "react";
import { notFound } from "next/navigation";
import Poster from "@/components/Poster";
import TrailerKnop from "@/components/TrailerKnop";
import WatchlistKnop from "@/components/WatchlistKnop";
import KijkOpties from "@/components/KijkOpties";
import CastLijst from "@/components/CastLijst";
import FilmRij from "@/components/FilmRij";
import Foutmelding from "@/components/Foutmelding";
import { FilmDetailSkelet } from "@/components/Skelet";
import { getFilm } from "@/lib/tmdb";

// De titel van het tabblad, bijv. "Interstellar – Filmzoeker"
export async function generateMetadata({ params }) {
  const { id } = await params;
  const { film } = /^\d+$/.test(id) ? await getFilm(id) : {};
  return { title: film ? film.titel : "Film niet gevonden" };
}

export default function FilmPagina({ params }) {
  return (
    <main className="container">
      <Suspense fallback={<Laden />}>
        <FilmInhoud params={params} />
      </Suspense>
    </main>
  );
}

async function FilmInhoud({ params }) {
  const { id } = await params;

  // Alleen cijfers zijn een geldig film-id
  if (!/^\d+$/.test(id)) notFound();

  const { film, fout } = await getFilm(id);
  if (fout === "niet-gevonden") notFound();
  if (fout) return <Foutmelding soort={fout} />;

  return (
    <>
      <div className="film-boven">
        <div className="film-poster">
          <Poster pad={film.posterPad} sizes="(max-width: 640px) 40vw, 300px" />
        </div>

        <div className="film-info">
          <h1 className="film-titel">{film.titel}</h1>
          {film.origineleTitel && <p className="grijs" style={{ margin: 0 }}>Originele titel: {film.origineleTitel}</p>}

          <p className="film-meta">
            {[film.jaar, film.duur, film.genres.join(", ")].filter(Boolean).join(" · ")}
          </p>

          {film.score && (
            <p className="film-score">
              <span className="ster" aria-hidden="true">★</span> <strong>{film.score}</strong>
              <span className="grijs"> / 10 · {film.stemmen.toLocaleString("nl-NL")} stemmen op TMDB</span>
            </p>
          )}

          {film.tagline && <p className="tagline">“{film.tagline}”</p>}

          <div className="knoppen">
            <TrailerKnop trailer={film.trailer} titel={film.titel} />
            {/* Alleen de velden die de watchlist bewaart, niet de hele film */}
            <WatchlistKnop film={{ id: film.id, titel: film.titel, jaar: film.jaar, posterPad: film.posterPad, score: film.score }} />
          </div>

          <h2>Verhaal</h2>
          <p style={{ margin: 0, maxWidth: 680 }}>{film.samenvatting || "Er is nog geen samenvatting van deze film."}</p>
          {film.samenvattingIsEngels && (
            <p className="klein grijs" style={{ margin: "4px 0 0" }}>Er is nog geen Nederlandse samenvatting; dit is de Engelse.</p>
          )}

          <h2>Gegevens</h2>
          <dl className="gegevens">
            {film.regie.length > 0 && (
              <>
                <dt>Regie</dt>
                <dd>{film.regie.join(", ")}</dd>
              </>
            )}
            {film.scenario.length > 0 && (
              <>
                <dt>Scenario</dt>
                <dd>{film.scenario.join(", ")}</dd>
              </>
            )}
            {film.releasedatum && (
              <>
                <dt>Uitgebracht</dt>
                <dd>{film.releasedatum}</dd>
              </>
            )}
            {film.taal && (
              <>
                <dt>Originele taal</dt>
                <dd>{film.taal}</dd>
              </>
            )}
          </dl>

          <h2>Kijken in Nederland</h2>
          <KijkOpties kijken={film.kijken} />
        </div>
      </div>

      <CastLijst cast={film.cast} />
      <FilmRij id="vergelijkbaar" titel="Vergelijkbare films" resultaat={{ films: film.vergelijkbaar }} />
    </>
  );
}

// Wat je ziet terwijl de film laadt
function Laden() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">Film laden…</p>
      <FilmDetailSkelet />
    </div>
  );
}
