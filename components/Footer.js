import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-kolommen">
        <div>
          <p className="logo" style={{ margin: "0 0 8px", fontSize: 18 }}>
            Filmzoeker
          </p>
          <p style={{ margin: 0, maxWidth: 340 }}>
            Zoek films op titel of beschrijf in je eigen woorden wat je wilt zien. Bekijk details en trailers, en
            bewaar films op je watchlist.
          </p>
        </div>

        <nav aria-labelledby="footer-ontdekken">
          <h2 id="footer-ontdekken">Ontdekken</h2>
          <ul>
            <li><Link href="/zoeken">Alle films</Link></li>
            <li><Link href="/#trending">Trending</Link></li>
            <li><Link href="/#bioscoop">Nu in de bioscoop</Link></li>
            <li><Link href="/#best-beoordeeld">Best beoordeeld</Link></li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-jij">
          <h2 id="footer-jij">Jouw lijst</h2>
          <ul>
            <li><Link href="/watchlist">Watchlist</Link></li>
            <li><Link href="/">Zoeken</Link></li>
          </ul>
        </nav>
      </div>

      {/* TMDB vraagt om deze vermelding als je hun API gebruikt */}
      <div className="container footer-onder">
        © 2026 Filmzoeker · Filmgegevens via{" "}
        <a href="https://www.themoviedb.org" style={{ color: "inherit" }}>TMDB</a>. Deze app wordt niet ondersteund of
        gecertificeerd door TMDB.
      </div>
    </footer>
  );
}
