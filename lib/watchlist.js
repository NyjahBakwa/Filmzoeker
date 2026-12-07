// De watchlist staat in de browser (localStorage), dus er is geen database of account nodig.
// Alle onderdelen die de watchlist tonen gebruiken de hook useWatchlist(),
// zodat ze allemaal meteen bijwerken als je een film toevoegt of verwijdert.
import { useMemo, useSyncExternalStore } from "react";

const SLEUTEL = "watchlist";
const GEWIJZIGD = "watchlist-gewijzigd";

function lees() {
  try {
    return JSON.parse(localStorage.getItem(SLEUTEL)) ?? [];
  } catch {
    return [];
  }
}

function bewaar(lijst) {
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(lijst));
  } catch {
    // Bijv. in een privévenster waar opslaan niet mag; dan werkt de lijst alleen niet
  }
  // Laat de andere onderdelen op de pagina weten dat er iets veranderd is
  window.dispatchEvent(new Event(GEWIJZIGD));
}

// We bewaren alleen wat we nodig hebben om de film in de lijst te tonen
export function voegToe(film) {
  const lijst = lees();
  if (lijst.some((f) => f.id === film.id)) return;
  const nieuw = {
    id: film.id,
    titel: film.titel,
    jaar: film.jaar,
    posterPad: film.posterPad,
    score: film.score,
    gezien: false,
    toegevoegd: new Date().toISOString(),
  };
  bewaar([nieuw, ...lijst]);
}

export function verwijder(id) {
  bewaar(lees().filter((f) => f.id !== id));
}

export function wisselGezien(id) {
  bewaar(lees().map((f) => (f.id === id ? { ...f, gezien: !f.gezien } : f)));
}

// --- Hook voor React-componenten ---

// Luister naar wijzigingen: in dit tabblad (ons eigen event) en in andere tabbladen ("storage")
function abonneer(bijwerken) {
  window.addEventListener(GEWIJZIGD, bijwerken);
  window.addEventListener("storage", bijwerken);
  return () => {
    window.removeEventListener(GEWIJZIGD, bijwerken);
    window.removeEventListener("storage", bijwerken);
  };
}

function huidigeTekst() {
  try {
    return localStorage.getItem(SLEUTEL) ?? "[]";
  } catch {
    return "[]";
  }
}

// Geeft de lijst films terug, of null zolang de pagina nog op de server gemaakt wordt
// (de server kan niet in jouw browser kijken).
export function useWatchlist() {
  const tekst = useSyncExternalStore(abonneer, huidigeTekst, () => null);
  return useMemo(() => {
    if (tekst === null) return null;
    try {
      return JSON.parse(tekst);
    } catch {
      return [];
    }
  }, [tekst]);
}
