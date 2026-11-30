import Link from "next/link";
import ZoekFormulier from "@/components/ZoekFormulier";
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
        <ZoekFormulier />
      </section>

      {vandaag.fout ? (
        <Fout soort={vandaag.fout} />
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

function Fout({ soort }) {
  if (soort === "geen-sleutel") {
    return (
      <div className="leeg" role="alert">
        <h2 style={{ marginBottom: 8 }}>TMDB-sleutel ontbreekt</h2>
        <p style={{ margin: 0 }}>
          Kopieer <code>.env.example</code> naar <code>.env.local</code>, vul je <code>TMDB_API_KEY</code> in en
          start <code>npm run dev</code> opnieuw.
        </p>
      </div>
    );
  }

  return (
    <p role="alert">
      Het ophalen van films is mislukt. Controleer je internet en <Link href="/">probeer het opnieuw</Link>.
    </p>
  );
}
