"use client";

import { useWatchlist, voegToe, verwijder } from "@/lib/watchlist";

// Knop om een film op je watchlist te zetten (of er weer af te halen).
// klein = alleen een icoon, rechtsboven op een poster.
export default function WatchlistKnop({ film, klein = false }) {
  const lijst = useWatchlist();
  const opLijst = lijst?.some((f) => f.id === film.id) ?? false;

  function wissel() {
    if (opLijst) verwijder(film.id);
    else voegToe(film);
  }

  const icoon = (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={opLijst ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M6 3h12v18l-6-4-6 4z" />
    </svg>
  );

  if (klein) {
    const tekst = opLijst ? `${film.titel} van je watchlist halen` : `${film.titel} op je watchlist zetten`;
    return (
      <button type="button" className={`bewaar-knop${opLijst ? " is-bewaard" : ""}`} onClick={wissel} aria-label={tekst} title={tekst}>
        {icoon}
      </button>
    );
  }

  return (
    <button type="button" className={`knop knop-groot ${opLijst ? "knop-bewaard" : "knop-neutraal"}`} onClick={wissel}>
      {icoon}
      {opLijst ? "Op je watchlist" : "Op watchlist zetten"}
    </button>
  );
}
