// Hulpfuncties voor de zoekpagina: filters uit de url lezen, films filteren
// en sorteren, en links maken voor de paginering.

export const PER_PAGINA = 20;

// Leest de filters uit de url, bijv. /zoeken?q=star&genre=878&van=1990&sorteer=nieuw
export function leesFilters(searchParams) {
  const q = (searchParams.q ?? "").trim();

  // ?genre=28&genre=12 geeft een lijst, ?genre=28 geeft één waarde
  const genreWaarde = searchParams.genre ?? [];
  const genres = (Array.isArray(genreWaarde) ? genreWaarde : [genreWaarde])
    .map(Number)
    .filter((id) => id > 0);

  const pagina = Math.max(1, parseInt(searchParams.pagina, 10) || 1);

  return {
    q,
    genres,
    van: alleenJaar(searchParams.van),
    tot: alleenJaar(searchParams.tot),
    score: ["5", "6", "7", "8"].includes(searchParams.score) ? searchParams.score : "",
    // Bij zoeken op titel is "beste match" de standaard, anders "populair"
    sorteer: ["match", "populair", "nieuw", "score"].includes(searchParams.sorteer)
      ? searchParams.sorteer
      : q
        ? "match"
        : "populair",
    pagina,
  };
}

// Alleen een geldig jaartal van 4 cijfers, anders leeg
function alleenJaar(waarde) {
  return /^\d{4}$/.test(waarde ?? "") ? waarde : "";
}

// Hoeveel filters staan er aan? (voor het knopje "Filters (2)" op mobiel)
export function aantalFilters({ genres, van, tot, score }) {
  return genres.length + (van ? 1 : 0) + (tot ? 1 : 0) + (score ? 1 : 0);
}

// Filtert een lijst films op genre, jaar en score
export function filterFilms(films, { genres, van, tot, score }) {
  return films.filter((film) => {
    const jaar = Number(film.jaar);
    if (genres.length > 0 && !genres.every((id) => film.genreIds.includes(id))) return false;
    if (van && (!jaar || jaar < Number(van))) return false;
    if (tot && (!jaar || jaar > Number(tot))) return false;
    if (score && film.scoreGetal < Number(score)) return false;
    return true;
  });
}

// Sorteert een lijst films. "match" houdt de volgorde van TMDB aan.
export function sorteerFilms(films, sorteer) {
  const kopie = [...films];
  if (sorteer === "populair") kopie.sort((a, b) => b.populariteit - a.populariteit);
  if (sorteer === "nieuw") kopie.sort((a, b) => b.datum.localeCompare(a.datum));
  if (sorteer === "score") kopie.sort((a, b) => b.scoreGetal - a.scoreGetal);
  return kopie;
}

// Maakt een link naar de zoekpagina met dezelfde filters, maar bijv. een andere pagina
export function zoekLink(filters, wijziging = {}) {
  const nieuw = { ...filters, ...wijziging };
  const params = new URLSearchParams();
  if (nieuw.q) params.set("q", nieuw.q);
  nieuw.genres.forEach((id) => params.append("genre", id));
  if (nieuw.van) params.set("van", nieuw.van);
  if (nieuw.tot) params.set("tot", nieuw.tot);
  if (nieuw.score) params.set("score", nieuw.score);
  const standaardSortering = nieuw.q ? "match" : "populair";
  if (nieuw.sorteer && nieuw.sorteer !== standaardSortering) params.set("sorteer", nieuw.sorteer);
  if (nieuw.pagina > 1) params.set("pagina", nieuw.pagina);
  const tekst = params.toString();
  return tekst ? `/zoeken?${tekst}` : "/zoeken";
}
