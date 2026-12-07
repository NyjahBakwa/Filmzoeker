// Zoeken met AI: van een zin naar 5 passende films.
//
// 1. De zin wordt omgezet naar filters (genres, periode, onderwerp, sfeer, lengte).
//    Met een AI-sleutel doet de AI dat, anders de woordherkenning (lib/woordherkenning.js).
// 2. Met die filters halen we ongeveer 20 kandidaten op bij TMDB.
// 3. De AI kiest de 5 beste en schrijft bij elke film waarom hij past.
//
// De AI werkt met elke dienst die "OpenAI-compatibel" is (Groq, Gemini, OpenAI, ...).
// Je stelt hem in met AI_API_KEY, AI_BASE_URL en AI_MODEL in .env.local.
import { cacheLife } from "next/cache";
import { tmdbFetch, maakFilm, getGenres } from "./tmdb";
import { herkenVraag } from "./woordherkenning";

const AI_BASE_URL = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
const AI_MODEL = process.env.AI_MODEL || "openai/gpt-oss-120b";

export function aiIngesteld() {
  return Boolean(process.env.AI_API_KEY);
}

// Stuurt berichten naar de AI en leest het JSON-antwoord
async function vraagAi(systeem, gebruiker) {
  const antwoord = await fetch(`${AI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: systeem },
        { role: "user", content: gebruiker },
      ],
    }),
  });
  if (!antwoord.ok) {
    // De foutmelding van de AI-dienst zelf zegt vaak precies wat er mis is (sleutel, model, limiet)
    const uitleg = (await antwoord.text()).slice(0, 300);
    throw new Error(`AI gaf status ${antwoord.status}: ${uitleg}`);
  }
  const data = await antwoord.json();
  const tekst = data.choices?.[0]?.message?.content ?? "";
  return leesJson(tekst);
}

// Haalt JSON uit het antwoord, ook als de AI er tekst of een ```json-blok omheen zet
function leesJson(tekst) {
  const pogingen = [tekst, tekst.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1], tekst.match(/\{[\s\S]*\}/)?.[0]];
  for (const poging of pogingen) {
    if (!poging) continue;
    try {
      return JSON.parse(poging);
    } catch {
      // probeer de volgende manier
    }
  }
  throw new Error(`De AI gaf geen geldige JSON terug: ${tekst.slice(0, 200)}`);
}

// Stap 1 met AI: zin -> filters
async function begrijpMetAi(vraag, genres) {
  const systeem = `Je helpt mensen een film te vinden. Zet hun vraag om naar zoekfilters.
Antwoord ALLEEN met JSON in precies dit formaat:
{"genres": [], "jaarVan": null, "jaarTot": null, "onderwerpen": [], "trefwoorden": [], "sfeer": null, "maxMinuten": null}
- genres: maximaal 3, alleen namen uit deze lijst: ${genres.map((g) => g.name).join(", ")}
- jaarVan / jaarTot: jaartallen als de vraag een periode noemt, anders null
- onderwerpen: maximaal 3 korte Nederlandse woorden, bijv. "ruimte"
- trefwoorden: dezelfde onderwerpen als Engelse TMDB-keywords, bijv. "space"
- sfeer: één Nederlands woord, bijv. "spannend", of null
- maxMinuten: maximale lengte in minuten als de vraag die noemt, anders null`;

  const ai = await vraagAi(systeem, vraag);
  const lijst = (waarde) => (Array.isArray(waarde) ? waarde.filter((x) => typeof x === "string").slice(0, 3) : []);
  const jaar = (waarde) => (Number.isInteger(waarde) && waarde > 1880 && waarde < 2100 ? waarde : null);

  // Genre-namen omzetten naar TMDB-id's (alleen namen die echt bestaan)
  const genreIds = lijst(ai.genres)
    .map((naam) => genres.find((g) => g.name.toLowerCase() === naam.toLowerCase())?.id)
    .filter(Boolean);

  return {
    genreIds,
    jaarVan: jaar(ai.jaarVan),
    jaarTot: jaar(ai.jaarTot),
    onderwerpen: lijst(ai.onderwerpen),
    trefwoorden: lijst(ai.trefwoorden),
    sfeer: typeof ai.sfeer === "string" ? ai.sfeer : null,
    maxMinuten: Number.isInteger(ai.maxMinuten) && ai.maxMinuten > 0 ? ai.maxMinuten : null,
  };
}

// Engelse trefwoorden omzetten naar TMDB-keyword-id's
async function zoekTrefwoordIds(trefwoorden) {
  const ids = await Promise.all(
    trefwoorden.map(async (woord) => {
      const data = await tmdbFetch("/search/keyword", { query: woord });
      const exact = data.results.find((r) => r.name.toLowerCase() === woord.toLowerCase());
      return (exact ?? data.results[0])?.id;
    })
  );
  return ids.filter(Boolean);
}

// Stap 2: kandidaten bij TMDB. Vinden we te weinig, dan maken we de filters losser.
async function zoekKandidaten(begrepen) {
  const trefwoordIds = await zoekTrefwoordIds(begrepen.trefwoorden);
  const basis = {
    include_adult: "false",
    sort_by: "popularity.desc",
    "vote_count.gte": 100,
    "primary_release_date.gte": begrepen.jaarVan ? `${begrepen.jaarVan}-01-01` : "",
    "primary_release_date.lte": begrepen.jaarTot ? `${begrepen.jaarTot}-12-31` : "",
    "with_runtime.lte": begrepen.maxMinuten ?? "",
  };
  // | betekent "of": films met minstens één van deze genres of trefwoorden
  const genres = begrepen.genreIds.join("|");
  const trefwoorden = trefwoordIds.join("|");

  const pogingen = [
    { with_genres: genres, with_keywords: trefwoorden },
    { with_genres: genres },
    {},
  ];
  for (const [index, extra] of pogingen.entries()) {
    const data = await tmdbFetch("/discover/movie", { ...basis, ...extra });
    if (data.results.length >= 5 || index === pogingen.length - 1) {
      return {
        kandidaten: data.results.slice(0, 20),
        losgelaten: index > 0, // true als we filters hebben moeten weglaten
        metTrefwoorden: index === 0 && trefwoordIds.length > 0,
      };
    }
  }
}

// Stap 3 met AI: de 5 beste films kiezen, met een korte uitleg
async function kiesMetAi(vraag, kandidaten) {
  const systeem = `Je helpt mensen een film te vinden. Kies uit de lijst de 5 films die het best passen bij hun vraag.
Antwoord ALLEEN met JSON: {"films": [{"id": 123, "waarom": "één korte Nederlandse zin"}]}
- Gebruik alleen id's uit de lijst.
- "waarom" legt in maximaal 20 woorden uit waarom de film bij de vraag past. Verzin geen feiten die niet in de omschrijving staan.`;

  const lijst = kandidaten
    .map((f) => `${f.id} | ${f.title} (${(f.release_date ?? "").slice(0, 4)}) | ${(f.overview ?? "").slice(0, 220)}`)
    .join("\n");

  const ai = await vraagAi(systeem, `Vraag: ${vraag}\n\nFilms:\n${lijst}`);
  const keuzes = Array.isArray(ai.films) ? ai.films : [];
  const gekozen = keuzes
    .filter((k) => kandidaten.some((f) => f.id === k.id) && typeof k.waarom === "string")
    .slice(0, 5);
  if (gekozen.length === 0) throw new Error("De AI koos geen films uit de lijst");
  return gekozen;
}

// Stap 3 zonder AI: de 5 populairste kandidaten, met een uitleg op basis van de filters
function kiesZonderAi(begrepen, kandidaten, genreNaam, metTrefwoorden) {
  return kandidaten.slice(0, 5).map((film) => {
    const passend = film.genre_ids.filter((id) => begrepen.genreIds.includes(id));
    const genres = (passend.length > 0 ? passend : film.genre_ids.slice(0, 2)).map(genreNaam).filter(Boolean);
    const delen = [];
    if (genres.length > 0) delen.push(`${hoofdletter(genres.join(" en ").toLowerCase())}`);
    if (film.release_date) delen.push(`uit ${film.release_date.slice(0, 4)}`);
    if (metTrefwoorden && begrepen.onderwerpen.length > 0) delen.push(`over ${begrepen.onderwerpen.join(" en ")}`);
    const score = film.vote_average ? `, met een score van ${film.vote_average.toFixed(1).replace(".", ",")}` : "";
    return { id: film.id, waarom: `${delen.join(" ")}${score}.` };
  });
}

function hoofdletter(tekst) {
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

// Alles bij elkaar. Het resultaat wordt een dag bewaard, zodat dezelfde vraag
// niet steeds opnieuw naar de AI gaat (dat scheelt aanvragen en tijd).
export async function zoekMetAi(vraag) {
  "use cache";
  try {
    const genres = await getGenres();
    const genreNaam = (id) => genres.find((g) => g.id === id)?.name;

    // Stap 1: begrijpen. Lukt de AI niet, dan valt hij terug op woordherkenning.
    let bron = "regels";
    let aiFout = false;
    let begrepen = herkenVraag(vraag);
    if (aiIngesteld()) {
      try {
        begrepen = await begrijpMetAi(vraag, genres);
        bron = "ai";
      } catch (fout) {
        // Geen console.error: de app werkt gewoon door met woordherkenning
        console.warn("AI (begrijpen) mislukt:", fout.message);
        aiFout = true;
      }
    }

    // Stap 2: kandidaten
    const { kandidaten, losgelaten, metTrefwoorden } = await zoekKandidaten(begrepen);

    // Stap 3: kiezen
    let keuzes = null;
    if (bron === "ai" && kandidaten.length > 0) {
      try {
        keuzes = await kiesMetAi(vraag, kandidaten);
      } catch (fout) {
        console.warn("AI (kiezen) mislukt:", fout.message);
        aiFout = true;
      }
    }
    keuzes ??= kiesZonderAi(begrepen, kandidaten, genreNaam, metTrefwoorden);

    const films = keuzes.map((keuze) => {
      const film = kandidaten.find((f) => f.id === keuze.id);
      return { ...maakFilm(film), genreNamen: film.genre_ids.map(genreNaam).filter(Boolean), waarom: keuze.waarom };
    });

    // Is de AI mislukt? Dan maar kort bewaren, zodat hij het snel opnieuw probeert.
    cacheLife(aiFout ? "minutes" : "days");

    return {
      bron,
      aiFout,
      losgelaten,
      begrepen: {
        genres: begrepen.genreIds.map(genreNaam).filter(Boolean),
        genreIds: begrepen.genreIds,
        jaarVan: begrepen.jaarVan,
        jaarTot: begrepen.jaarTot,
        onderwerpen: begrepen.onderwerpen,
        sfeer: begrepen.sfeer,
        maxMinuten: begrepen.maxMinuten,
      },
      films,
    };
  } catch (fout) {
    cacheLife("minutes");
    return { fout: fout.message === "GEEN_SLEUTEL" ? "geen-sleutel" : "mislukt" };
  }
}
