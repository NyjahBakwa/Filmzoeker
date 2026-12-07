import Link from "next/link";

// Wordt getoond bij /film/123 als TMDB die film niet kent
export default function FilmNietGevonden() {
  return (
    <main className="container">
      <div className="foutpagina">
        <p className="foutcode" aria-hidden="true">404</p>
        <h1>Film niet gevonden</h1>
        <p className="intro">Deze film bestaat niet in TMDB, of is verwijderd.</p>
        <div className="knoppen">
          <Link href="/zoeken" className="knop knop-groot">
            Zoek een film
          </Link>
          <Link href="/" className="knop knop-neutraal knop-groot">
            Naar de homepagina
          </Link>
        </div>
      </div>
    </main>
  );
}
