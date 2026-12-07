import { Suspense } from "react";
import Link from "next/link";
import FilmKaart from "@/components/FilmKaart";
import Foutmelding from "@/components/Foutmelding";
import Paginering from "@/components/Paginering";
import FilterFormulier from "@/components/FilterFormulier";
import { zoekOpTitel, ontdekFilms, getGenres } from "@/lib/tmdb";
import { leesFilters, aantalFilters, filterFilms, sorteerFilms, PER_PAGINA } from "@/lib/filters";

export const metadata = { title: "Zoeken" };

export default function ZoekenPagina({ searchParams }) {
  return (
    <main className="container">
      {/* De zoekterm staat in de url, dus deze inhoud wordt per bezoek gemaakt */}
      <Suspense fallback={<Laden />}>
        <Resultaten searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Resultaten({ searchParams }) {
  const filters = leesFilters(await searchParams);
  const [uitkomst, genres] = await Promise.all([haalFilmsOp(filters), getGenres()]);
  const aantal = aantalFilters(filters);

  return (
    <>
      <form action="/zoeken" role="search" className="veld" style={{ maxWidth: 760 }}>
        <label htmlFor="zoekveld">Filmtitel</label>
        <div className="zoekbalk">
          <input id="zoekveld" type="search" name="q" defaultValue={filters.q} placeholder="Bijv. Interstellar" />
          <button type="submit" className="knop knop-groot">
            Zoeken
          </button>
        </div>
        <p className="klein grijs" style={{ margin: 0 }}>
          Weet je de titel niet? <Link href="/?modus=ai">Beschrijf wat je zoekt met AI</Link>
        </p>
      </form>

      <div className="met-filters">
        {/* Op mobiel: filters onder een knop die je openklapt (gewoon HTML, geen JavaScript) */}
        <details className="filters-mobiel">
          <summary className="knop knop-neutraal">Filters{aantal > 0 && ` (${aantal})`}</summary>
          <FilterFormulier filters={filters} genres={genres} voorvoegsel="mobiel" />
        </details>

        {/* Op desktop: filters altijd zichtbaar in de zijbalk */}
        <aside className="filters" aria-labelledby="filters-kop">
          <h2 id="filters-kop" className="filters-kop">Filters</h2>
          <FilterFormulier filters={filters} genres={genres} voorvoegsel="zijbalk" />
        </aside>

      <section className="resultaten" aria-labelledby="resultaten-kop">
        <h1 id="resultaten-kop" className="resultaten-kop" style={{ marginTop: 0 }}>
          {filters.q ? <>Resultaten voor “{filters.q}”</> : "Alle films"}
        </h1>

        {uitkomst.fout ? (
          <Foutmelding soort={uitkomst.fout} />
        ) : (
          <>
            <p className="grijs" style={{ margin: "0 0 16px" }}>
              {uitkomst.totaal.toLocaleString("nl-NL")} {uitkomst.totaal === 1 ? "film" : "films"}
            </p>
            {uitkomst.melding && <p className="melding">{uitkomst.melding}</p>}

            {uitkomst.films.length === 0 ? (
              <GeenResultaten filters={filters} />
            ) : (
              <div className="filmgrid">
                {uitkomst.films.map((film) => (
                  <FilmKaart key={film.id} film={film} />
                ))}
              </div>
            )}

            <Paginering filters={filters} paginas={uitkomst.paginas} />
          </>
        )}
      </section>
      </div>
    </>
  );
}

// Met een zoekterm zoeken we op titel, zonder zoekterm bladeren we door alle films
async function haalFilmsOp(filters) {
  if (!filters.q) {
    return ontdekFilms(filters, filters.pagina);
  }

  const resultaat = await zoekOpTitel(filters.q);
  if (resultaat.fout) return resultaat;

  const films = sorteerFilms(filterFilms(resultaat.films, filters), filters.sorteer);
  const begin = (filters.pagina - 1) * PER_PAGINA;

  return {
    films: films.slice(begin, begin + PER_PAGINA),
    totaal: films.length,
    paginas: Math.ceil(films.length / PER_PAGINA),
    melding:
      resultaat.totaalBijTmdb > resultaat.films.length
        ? `We tonen de ${resultaat.films.length} beste matches. Typ een preciezere titel om andere films te vinden.`
        : null,
  };
}

function GeenResultaten({ filters }) {
  return (
    <div className="leeg">
      <h2 style={{ marginBottom: 8 }}>Geen films gevonden</h2>
      <p style={{ margin: 0 }} className="grijs">
        {filters.q ? <>Controleer de spelling van “{filters.q}”, of </> : "Probeer "}
        <Link href="/?modus=ai">beschrijf de film met AI</Link>.
      </p>
    </div>
  );
}

// Wat je ziet terwijl de resultaten laden
function Laden() {
  return (
    <div aria-busy="true">
      <p role="status" className="grijs">Films zoeken…</p>
      <div className="filmgrid">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="poster" />
        ))}
      </div>
    </div>
  );
}
