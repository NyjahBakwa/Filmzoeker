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
    const fout = new Error(`TMDB gaf status ${antwoord.status}`);
    fout.status = antwoord.status; // bijv. 404 als een film niet bestaat
    throw fout;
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
    // Deze velden gebruiken we om te filteren en te sorteren
    scoreGetal: film.vote_average ?? 0,
    datum: film.release_date ?? "",
    populariteit: film.popularity ?? 0,
    genreIds: film.genre_ids ?? [],
  };
}

// Zet een fout om naar een korte code die de pagina's begrijpen
function foutCode(fout) {
  if (fout.message === "GEEN_SLEUTEL") return "geen-sleutel";
  if (fout.status === 404) return "niet-gevonden";
  return "mislukt";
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
    return { fout: foutCode(fout) };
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

// Alle genres met hun Nederlandse naam, bijv. { id: 878, name: "Sciencefiction" }.
// Die veranderen bijna nooit, dus we bewaren ze een dag.
export async function getGenres() {
  "use cache";
  try {
    const data = await tmdbFetch("/genre/movie/list");
    cacheLife("days");
    return data.genres;
  } catch {
    cacheLife("minutes");
    return [];
  }
}

// Zoeken op titel. TMDB kan bij zoeken niet filteren, dus we halen de
// beste 60 resultaten op (3 pagina's) en filteren/sorteren die zelf.
export async function zoekOpTitel(zoekterm) {
  "use cache";
  try {
    const eerste = await tmdbFetch("/search/movie", { query: zoekterm, page: 1, include_adult: "false" });
    const extraPaginas = [2, 3].filter((pagina) => pagina <= eerste.total_pages);
    const rest = await Promise.all(
      extraPaginas.map((pagina) => tmdbFetch("/search/movie", { query: zoekterm, page: pagina, include_adult: "false" }))
    );

    // Soms staat dezelfde film op twee pagina's; die halen we er dubbel uit
    const gezien = new Set();
    const films = [eerste, ...rest]
      .flatMap((data) => data.results)
      .filter((film) => !gezien.has(film.id) && gezien.add(film.id))
      .map(maakFilm);

    cacheLife("hours");
    return { films, totaalBijTmdb: eerste.total_results };
  } catch (fout) {
    cacheLife("minutes");
    return { fout: foutCode(fout) };
  }
}

// Bladeren door alle films met filters (als er geen zoekterm is).
// Hier filtert TMDB zelf, dus we kunnen door alle pagina's bladeren.
const SORTEER_OP = {
  populair: "popularity.desc",
  nieuw: "primary_release_date.desc",
  score: "vote_average.desc",
};

export async function ontdekFilms({ genres, van, tot, score, sorteer }, pagina) {
  "use cache";
  try {
    const data = await tmdbFetch("/discover/movie", {
      page: pagina,
      include_adult: "false",
      sort_by: SORTEER_OP[sorteer] ?? SORTEER_OP.populair,
      with_genres: genres.join(","),
      "primary_release_date.gte": van ? `${van}-01-01` : "",
      "primary_release_date.lte": tot ? `${tot}-12-31` : "",
      "vote_average.gte": score || "",
      // Films met maar een paar stemmen geven rare scores, die laten we weg
      "vote_count.gte": 50,
    });
    cacheLife("hours");
    return {
      films: data.results.map(maakFilm),
      totaal: data.total_results,
      // TMDB laat niet verder bladeren dan pagina 500
      paginas: Math.min(data.total_pages, 500),
    };
  } catch (fout) {
    cacheLife("minutes");
    return { fout: foutCode(fout) };
  }
}

// Alle gegevens van één film voor de detailpagina, in één aanroep:
// cast en crew, video's (trailers), waar je hem kunt kijken en vergelijkbare films.
export async function getFilm(id) {
  "use cache";
  try {
    const data = await tmdbFetch(`/movie/${id}`, {
      append_to_response: "credits,videos,watch/providers,recommendations",
      // Trailers zijn vaak Engels; zo krijgen we Nederlandse én Engelse video's
      include_video_language: "nl,en,null",
    });

    // Geen Nederlandse samenvatting? Dan pakken we de Engelse.
    let samenvatting = data.overview;
    let samenvattingIsEngels = false;
    if (!samenvatting) {
      const engels = await tmdbFetch(`/movie/${id}`, { language: "en-US" });
      samenvatting = engels.overview;
      samenvattingIsEngels = Boolean(samenvatting);
    }

    cacheLife("hours");
    return { film: maakFilmDetail(data, samenvatting, samenvattingIsEngels) };
  } catch (fout) {
    cacheLife("minutes");
    return { fout: foutCode(fout) };
  }
}

function maakFilmDetail(data, samenvatting, samenvattingIsEngels) {
  const crew = data.credits?.crew ?? [];
  const namen = (banen) => [...new Set(crew.filter((p) => banen.includes(p.job)).map((p) => p.name))];

  return {
    ...maakFilm(data),
    origineleTitel: data.original_title !== data.title ? data.original_title : null,
    duur: data.runtime ? `${Math.floor(data.runtime / 60)} u ${data.runtime % 60} min` : null,
    genres: (data.genres ?? []).map((genre) => genre.name),
    stemmen: data.vote_count ?? 0,
    tagline: data.tagline || null,
    samenvatting,
    samenvattingIsEngels,
    releasedatum: data.release_date
      ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" }).format(new Date(data.release_date))
      : null,
    taal: data.original_language
      ? new Intl.DisplayNames(["nl"], { type: "language" }).of(data.original_language)
      : null,
    regie: namen(["Director"]),
    scenario: namen(["Screenplay", "Writer"]).slice(0, 3),
    cast: (data.credits?.cast ?? []).slice(0, 12).map((persoon) => ({
      id: persoon.id,
      naam: persoon.name,
      rol: persoon.character,
      fotoPad: persoon.profile_path,
    })),
    trailer: kiesTrailer(data.videos?.results ?? []),
    kijken: maakKijkOpties(data["watch/providers"]?.results?.NL),
    vergelijkbaar: (data.recommendations?.results ?? []).slice(0, 6).map(maakFilm),
  };
}

// De beste YouTube-video: liefst een officiële trailer, anders een teaser
function kiesTrailer(videos) {
  const youtube = videos.filter((video) => video.site === "YouTube");
  const trailer =
    youtube.find((v) => v.type === "Trailer" && v.official && v.iso_639_1 === "nl") ??
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser");
  return trailer ? { key: trailer.key, naam: trailer.name } : null;
}

// Waar kun je de film in Nederland kijken? (gegevens van JustWatch, via TMDB)
function maakKijkOpties(nl) {
  if (!nl) return null;
  const aanbieders = (lijst) =>
    (lijst ?? []).map((a) => ({ id: a.provider_id, naam: a.provider_name, logoPad: a.logo_path }));
  return {
    link: nl.link,
    streamen: aanbieders(nl.flatrate),
    huren: aanbieders(nl.rent),
    kopen: aanbieders(nl.buy),
  };
}
