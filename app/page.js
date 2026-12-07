import { Suspense } from "react";
import ZoekFormulier, { ZoekFormulierUitUrl } from "@/components/ZoekFormulier";
import Foutmelding from "@/components/Foutmelding";
import TrendingTabs from "@/components/TrendingTabs";
import FilmRij from "@/components/FilmRij";
import { getTrending, getNuInBioscoop, getBestBeoordeeld } from "@/lib/tmdb";

export default async function Home() {
  // Alle lijsten tegelijk ophalen (sneller dan na elkaar)
  const [vandaag, dezeWeek, bioscoop, best] = await Promise.all([
    getTrending("day"),
    getTrending("week"),
    getNuInBioscoop(),
    getBestBeoordeeld(),
  ]);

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

      {vandaag.fout ? (
        <Foutmelding soort={vandaag.fout} />
      ) : (
        <section id="trending" aria-labelledby="trending-kop">
          <TrendingTabs vandaag={vandaag.films} dezeWeek={dezeWeek.films ?? vandaag.films} />
        </section>
      )}

      <FilmRij id="bioscoop" titel="Nu in de bioscoop" resultaat={bioscoop} />
      <FilmRij id="best-beoordeeld" titel="Best beoordeeld" resultaat={best} />
    </main>
  );
}
