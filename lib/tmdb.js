// Alle aanroepen naar TMDB lopen via dit bestand.
// Het draait alleen op de server, zodat je API-sleutel nooit in de browser komt.
import { cacheLife } from "next/cache";

// TMDB_API_URL hoef je normaal niet in te vullen; het is alleen handig om te testen.
const TMDB_URL = process.env.TMDB_API_URL || "https://api.themoviedb.org/3";

// Haalt data op bij TMDB. Gooit een fout als er iets misgaat.
export async function tmdbFetch(pad, params = {}) {
  const sleutel = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_READ_TOKEN;

  if (!sleutel && !token) {
    throw new Error("GEEN_SLEUTEL");
  }

  const url = new URL(TMDB_URL + pad);
  url.searchParams.set("language", "nl-NL");
  for (const [naam, waarde] of Object.entries(params)) {
    if (waarde !== undefined && waarde !== null && waarde !== "") {
      url.searchParams.set(naam, waarde);
    }
  }

  // TMDB accepteert een "API Read Access Token" (header) of een "API Key" (in de url)
  const headers = { accept: "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else {
    url.searchParams.set("api_key", sleutel);
  }

  const antwoord = await fetch(url, { headers });
  if (!antwoord.ok) {
    throw new Error(`TMDB gaf status ${antwoord.status}`);
  }
  return antwoord.json();
}

// Zet een film uit TMDB om naar alleen de velden die wij gebruiken.
export function maakFilm(film) {
  return {
    id: film.id,
    titel: film.title,
    jaar: film.release_date ? film.release_date.slice(0, 4) : "",
    posterPad: film.poster_path,
    score: film.vote_average ? film.vote_average.toFixed(1).replace(".", ",") : null,
  };
}

// Haalt een lijst films op (bijv. trending of best beoordeeld).
// Het resultaat wordt een paar uur bewaard (cache), zodat we TMDB niet bij elk bezoek aanroepen.
// Geeft { films } terug, of { fout } als het niet lukt.
export async function getFilmLijst(pad, params = {}) {
  "use cache";
  try {
    const data = await tmdbFetch(pad, params);
    cacheLife("hours");
    return { films: data.results.map(maakFilm) };
  } catch (fout) {
    // Een fout bewaren we maar kort, zodat het snel weer opnieuw geprobeerd wordt
    cacheLife("minutes");
    return { fout: fout.message === "GEEN_SLEUTEL" ? "geen-sleutel" : "mislukt" };
  }
}

// periode is "day" (vandaag) of "week" (deze week)
export function getTrending(periode) {
  return getFilmLijst(`/trending/movie/${periode}`);
}

export function getNuInBioscoop() {
  return getFilmLijst("/movie/now_playing", { region: "NL" });
}

export function getBestBeoordeeld() {
  return getFilmLijst("/movie/top_rated", { region: "NL" });
}
