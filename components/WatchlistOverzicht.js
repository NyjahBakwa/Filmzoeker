"use client";

import { useState } from "react";
import Link from "next/link";
import Poster from "./Poster";
import { LijstSkelet } from "./Skelet";
import { useWatchlist, verwijder, wisselGezien } from "@/lib/watchlist";

const datumOpmaak = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" });

// De lijst op /watchlist. Dit is een client-component, want de lijst staat in jouw browser.
export default function WatchlistOverzicht() {
  const lijst = useWatchlist();
  const [toon, setToon] = useState("alles");

  // Op de server (en heel even in de browser) weten we de lijst nog niet
  if (lijst === null) {
    return (
      <div aria-busy="true">
        <p role="status" className="sr-only">Watchlist laden…</p>
        <LijstSkelet aantal={3} />
      </div>
    );
  }

  if (lijst.length === 0) {
    return (
      <div className="leeg">
        <h2 style={{ marginBottom: 8 }}>Je watchlist is leeg</h2>
        <p className="grijs" style={{ margin: "0 0 16px" }}>
          Klik bij een film op het bladwijzer-icoon of op “Op watchlist zetten” om hem hier te bewaren.
        </p>
        <Link href="/" className="knop">
          Films ontdekken
        </Link>
      </div>
    );
  }

  const aantalGezien = lijst.filter((film) => film.gezien).length;
  const keuzes = [
    { id: "alles", label: "Alles", aantal: lijst.length },
    { id: "nog", label: "Nog kijken", aantal: lijst.length - aantalGezien },
    { id: "gezien", label: "Gezien", aantal: aantalGezien },
  ];

  const zichtbaar = lijst.filter((film) => {
    if (toon === "nog") return !film.gezien;
    if (toon === "gezien") return film.gezien;
    return true;
  });

  return (
    <>
      <div className="sectie-kop">
        <p className="grijs" style={{ margin: 0 }}>
          {lijst.length} {lijst.length === 1 ? "film" : "films"} · {aantalGezien} gezien · bewaard in deze browser
        </p>
        <div className="tabs" role="group" aria-label="Welke films tonen?">
          {keuzes.map((keuze) => (
            <button
              key={keuze.id}
              type="button"
              className="tab"
              aria-pressed={toon === keuze.id}
              onClick={() => setToon(keuze.id)}
            >
              {keuze.label} ({keuze.aantal})
            </button>
          ))}
        </div>
      </div>

      {zichtbaar.length === 0 ? (
        <p className="grijs">
          {toon === "gezien" ? "Je hebt nog geen films als gezien aangevinkt." : "Je hebt alles op je lijst gezien. Tijd voor nieuwe films!"}
        </p>
      ) : (
        <ul className="watchlijst">
          {zichtbaar.map((film) => (
            <li key={film.id} className={`watch-rij${film.gezien ? " is-gezien" : ""}`}>
              <Link href={`/film/${film.id}`} className="watch-poster" aria-hidden="true" tabIndex={-1}>
                <Poster pad={film.posterPad} sizes="72px" />
              </Link>

              <div className="watch-info">
                <h2 className="watch-titel">
                  <Link href={`/film/${film.id}`}>{film.titel}</Link>
                </h2>
                <p className="klein grijs" style={{ margin: 0 }}>
                  {[film.jaar, film.score && `★ ${film.score}`, `toegevoegd op ${datumOpmaak.format(new Date(film.toegevoegd))}`]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>

              <div className="watch-acties">
                <label className="keuze">
                  <input type="checkbox" checked={film.gezien} onChange={() => wisselGezien(film.id)} />
                  Gezien<span className="sr-only">: {film.titel}</span>
                </label>
                <button type="button" className="knop knop-neutraal" onClick={() => verwijder(film.id)}>
                  Verwijderen<span className="sr-only"> {film.titel}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
