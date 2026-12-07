import { Suspense } from "react";
import ZoekFormulier, { ZoekFormulierUitUrl } from "@/components/ZoekFormulier";
import Foutmelding from "@/components/Foutmelding";
import TrendingTabs from "@/components/TrendingTabs";
import FilmRij from "@/components/FilmRij";
import { FilmRasterSkelet } from "@/components/Skelet";
import { getTrending, getNuInBioscoop, getBestBeoordeeld } from "@/lib/tmdb";

export default function Home() {
  return (
    <main className="container">
      <section className="zoekblok">
        <h1>Vind je volgende film</h1>
        <p className="intro">Zoek op titel, of beschrijf in je eigen woorden waar je zin in hebt.</p>
        {/* Eerst het gewone formulier; daarna leest het formulier ?modus=ai uit de url */}
        <Suspense fallback={<ZoekFormulier />}>
          <ZoekFormulierUitUrl />
        </Suspense>
      </section>

      {/* Meestal staan de films al klaar (cache). Zo niet, dan zie je even grijze kaarten. */}
      <Suspense fallback={<LijstenLaden />}>
        <FilmLijsten />
      </Suspense>
    </main>
  );
}

async function FilmLijsten() {
  // Alle lijsten tegelijk ophalen (sneller dan na elkaar)
  const [vandaag, dezeWeek, bioscoop, best] = await Promise.all([
    getTrending("day"),
    getTrending("week"),
    getNuInBioscoop(),
    getBestBeoordeeld(),
  ]);

  if (vandaag.fout) {
    return (
      <section aria-label="Films">
        <Foutmelding soort={vandaag.fout} />
      </section>
    );
  }

  return (
    <>
      <section id="trending" aria-labelledby="trending-kop">
        <TrendingTabs vandaag={vandaag.films} dezeWeek={dezeWeek.films ?? vandaag.films} />
      </section>
      <FilmRij id="bioscoop" titel="Nu in de bioscoop" resultaat={bioscoop} />
      <FilmRij id="best-beoordeeld" titel="Best beoordeeld" resultaat={best} />
    </>
  );
}

function LijstenLaden() {
  return (
    <section aria-busy="true" aria-label="Films laden">
      <div className="sectie-kop">
        <h2>Trending</h2>
      </div>
      <p role="status" className="sr-only">Films laden…</p>
      <FilmRasterSkelet aantal={12} />
    </section>
  );
}
