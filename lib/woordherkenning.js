// Zoekhulp zonder AI: herkent bekende woorden in een zin, zoals
// "een spannende film over de ruimte uit de jaren 90".
// Wordt gebruikt als er geen AI-sleutel is, of als de AI even niet werkt.

// TMDB-genre-id's (die veranderen niet) en de woorden die erbij horen
const GENRE_WOORDEN = [
  { id: 53, woorden: ["spannend", "spanning", "thriller", "zenuwslopend", "nagelbijter"], sfeer: "spannend" },
  { id: 27, woorden: ["eng", "enge", "engste", "griezel", "horror", "bang", "bange", "creepy"], sfeer: "eng" },
  { id: 35, woorden: ["grappig", "komedie", "lachen", "humor", "hilarisch", "lol"], sfeer: "grappig" },
  { id: 10749, woorden: ["romantisch", "liefde", "romance", "verliefd", "date"], sfeer: "romantisch" },
  { id: 28, woorden: ["actie", "vechten", "explosie", "achtervolging"] },
  { id: 12, woorden: ["avontuur", "avontuurlijk", "expeditie"] },
  { id: 16, woorden: ["animatie", "tekenfilm", "animatiefilm", "geanimeerd"] },
  { id: 80, woorden: ["misdaad", "maffia", "gangster", "crimineel", "overval"] },
  { id: 99, woorden: ["documentaire", "docu"] },
  { id: 18, woorden: ["drama", "ontroerend", "huilen", "verdrietig", "emotioneel"], sfeer: "ontroerend" },
  { id: 10751, woorden: ["familie", "kinderen", "kids", "gezin", "familiefilm"] },
  { id: 14, woorden: ["fantasy", "fantasie", "magie", "tovenaar", "draken", "draak"] },
  { id: 36, woorden: ["geschiedenis", "historisch", "historische"] },
  { id: 10402, woorden: ["muziek", "musical", "band", "zanger"] },
  { id: 9648, woorden: ["mysterie", "raadsel", "detective", "moord", "whodunit"] },
  { id: 878, woorden: ["sciencefiction", "sci-fi", "scifi", "toekomst", "futuristisch", "robot", "robots", "alien", "aliens", "buitenaards"] },
  { id: 10752, woorden: ["oorlog", "soldaat", "soldaten", "leger"] },
  { id: 37, woorden: ["western", "cowboy", "cowboys"] },
];

// Onderwerpen: Nederlands woord -> Engels trefwoord voor TMDB (TMDB-trefwoorden zijn Engels)
const ONDERWERPEN = {
  ruimte: "space", ruimtevaart: "space", astronaut: "astronaut", astronauten: "astronaut",
  alien: "alien", aliens: "alien", buitenaards: "alien", robot: "robot", robots: "robot",
  tijdreizen: "time travel", tijdreis: "time travel", dinosaurus: "dinosaur", dinosaurussen: "dinosaur",
  zombie: "zombie", zombies: "zombie", vampier: "vampire", vampiers: "vampire", haai: "shark", haaien: "shark",
  voetbal: "football (soccer)", sport: "sport", school: "high school", overleven: "survival",
  overval: "heist", superheld: "superhero", superhelden: "superhero", hond: "dog", honden: "dog",
  kat: "cat", kerst: "christmas", kerstmis: "christmas", waargebeurd: "based on true story",
  zee: "ocean", oceaan: "ocean", heksen: "witch", heks: "witch", piraten: "pirate", piraat: "pirate",
};

// "jaren 90", "jaren negentig", "90s"
const DECENNIA = {
  "50": 1950, vijftig: 1950, "60": 1960, zestig: 1960, "70": 1970, zeventig: 1970,
  "80": 1980, tachtig: 1980, "90": 1990, negentig: 1990, "2000": 2000, "2010": 2010, "2020": 2020,
};

// Lange woorden mogen ook ín een samengesteld woord staan ("oorlogsdrama" bevat "drama").
// Korte woorden moeten precies kloppen, anders zou "eng" ook "Engels" vinden.
function komtVoor(woord, zoekwoord) {
  if (zoekwoord.length >= 5) return woord.includes(zoekwoord);
  return woord === zoekwoord;
}

export function herkenVraag(vraag) {
  const tekst = vraag.toLowerCase();
  const woorden = tekst.split(/[^a-z0-9à-ÿ-]+/).filter(Boolean);

  // Genres en sfeer
  const genreIds = [];
  let sfeer = null;
  for (const genre of GENRE_WOORDEN) {
    if (genre.woorden.some((zoekwoord) => woorden.some((woord) => komtVoor(woord, zoekwoord)))) {
      genreIds.push(genre.id);
      if (genre.sfeer && !sfeer) sfeer = genre.sfeer;
    }
  }

  // Onderwerpen
  const onderwerpen = [];
  const trefwoorden = [];
  for (const woord of woorden) {
    const engels = ONDERWERPEN[woord];
    if (engels && !trefwoorden.includes(engels)) {
      onderwerpen.push(woord);
      trefwoorden.push(engels);
    }
  }
  // Ruimte-films zijn bijna altijd sciencefiction
  if (trefwoorden.includes("space") && !genreIds.includes(878)) genreIds.push(878);

  // Periode
  let jaarVan = null;
  let jaarTot = null;
  const decennium = tekst.match(/jaren\s+'?(\d{2,4}|vijftig|zestig|zeventig|tachtig|negentig)|'?(\d{2})s\b/);
  const sleutel = decennium && (decennium[1] ?? decennium[2]);
  if (sleutel && DECENNIA[sleutel]) {
    jaarVan = DECENNIA[sleutel];
    jaarTot = jaarVan + 9;
  }
  const uitJaar = tekst.match(/\b(?:uit|van)\s+((?:19|20)\d{2})\b/);
  if (uitJaar) jaarVan = jaarTot = Number(uitJaar[1]);
  const naJaar = tekst.match(/\b(?:na|vanaf|sinds)\s+((?:19|20)\d{2})\b/);
  if (naJaar) jaarVan = Number(naJaar[1]);
  const voorJaar = tekst.match(/\b(?:voor|tot)\s+((?:19|20)\d{2})\b/);
  if (voorJaar) jaarTot = Number(voorJaar[1]) - 1;

  // Lengte: "korter dan 90 minuten", "max 2 uur", "korte film"
  let maxMinuten = null;
  const minuten = tekst.match(/(?:korter dan|onder de|minder dan|maximaal|max\.?|hooguit)\s*(\d{2,3})\s*min/);
  const uren = tekst.match(/(?:korter dan|onder de|minder dan|maximaal|max\.?|hooguit)\s*(\d(?:[.,]\d)?)\s*uur/);
  if (minuten) maxMinuten = Number(minuten[1]);
  else if (uren) maxMinuten = Math.round(Number(uren[1].replace(",", ".")) * 60);
  else if (/\bkorte?\b/.test(tekst)) maxMinuten = 100;

  return { genreIds, jaarVan, jaarTot, onderwerpen, trefwoorden, sfeer, maxMinuten };
}
