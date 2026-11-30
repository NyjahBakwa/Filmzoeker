"use client";

import { useState } from "react";
import FilmKaart from "./FilmKaart";

// "Trending" met tabs: Vandaag / Deze week.
// Beide lijsten worden op de server opgehaald; de tabs wisselen alleen wat je ziet.
export default function TrendingTabs({ vandaag, dezeWeek }) {
  const [periode, setPeriode] = useState("vandaag");
  const films = periode === "vandaag" ? vandaag : dezeWeek;

  const tabs = [
    { id: "vandaag", label: "Vandaag" },
    { id: "week", label: "Deze week" },
  ];

  return (
    <>
      <div className="sectie-kop">
        <h2 id="trending-kop">Trending</h2>
        <div className="tabs" role="tablist" aria-labelledby="trending-kop">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={periode === tab.id}
              aria-controls="trending-lijst"
              className="tab"
              onClick={() => setPeriode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filmgrid" role="tabpanel" id="trending-lijst" aria-labelledby={`tab-${periode}`}>
        {films.slice(0, 12).map((film) => (
          <FilmKaart key={film.id} film={film} />
        ))}
      </div>
    </>
  );
}
