import Link from "next/link";

export const metadata = { title: "Pagina niet gevonden" };

export default function NietGevonden() {
  return (
    <main className="container">
      <div className="foutpagina">
        <p className="foutcode" aria-hidden="true">404</p>
        <h1>Pagina niet gevonden</h1>
        <p className="intro">Deze pagina bestaat niet (meer). Misschien zit er een typfout in het adres.</p>

        <form action="/zoeken" role="search" className="veld">
          <label htmlFor="zoekveld-404">Zoek een film</label>
          <div className="zoekbalk">
            <input id="zoekveld-404" type="search" name="q" placeholder="Bijv. Interstellar" required />
            <button type="submit" className="knop knop-groot">
              Zoeken
            </button>
          </div>
        </form>

        <p>
          <Link href="/">Naar de homepagina</Link>
        </p>
      </div>
    </main>
  );
}
