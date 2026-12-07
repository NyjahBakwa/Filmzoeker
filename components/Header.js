"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWatchlist } from "@/lib/watchlist";

// Leest het huidige adres, zodat het menu weet welke pagina actief is
export default function Header() {
  return <HeaderInhoud pad={usePathname()} />;
}

// De header zelf. Zonder "pad" (tijdens het laden) is er nog geen pagina actief.
export function HeaderInhoud({ pad = "" }) {
  const aantal = useWatchlist()?.length ?? 0;
  const opHome = pad === "/";
  // Op home en de zoekpagina staat al een groot zoekformulier
  const zoekbalkTonen = !opHome && !pad.startsWith("/zoeken") && !pad.startsWith("/ai");

  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="logo">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5" />
          </svg>
          Filmzoeker
        </Link>

        <nav className="hoofdmenu" aria-label="Hoofdmenu">
          <Link href="/" aria-current={opHome ? "page" : undefined}>
            Ontdekken
          </Link>
          <Link href="/watchlist" aria-current={pad.startsWith("/watchlist") ? "page" : undefined}>
            Watchlist
            {aantal > 0 && (
              <span className="teller">
                {aantal}
                <span className="sr-only"> films</span>
              </span>
            )}
          </Link>
        </nav>

        {zoekbalkTonen && (
          <form action="/zoeken" role="search" className="header-zoek">
            <input type="search" name="q" placeholder="Zoek een film…" aria-label="Zoek een film" required />
            <button type="submit" aria-label="Zoeken">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
