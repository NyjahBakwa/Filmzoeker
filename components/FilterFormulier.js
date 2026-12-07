import Link from "next/link";
import { zoekLink } from "@/lib/filters";

// Formulier met filters. Het is een gewoon GET-formulier: na "Toepassen"
// staan de filters in de url, bijv. /zoeken?q=star&genre=878&van=1990
// "voorvoegsel" maakt de id's uniek, omdat het formulier twee keer op de pagina staat
// (één keer in de zijbalk op desktop en één keer uitklapbaar op mobiel).
export default function FilterFormulier({ filters, genres, voorvoegsel }) {
  const id = (naam) => `${voorvoegsel}-${naam}`;

  return (
    <form action="/zoeken" className="filter-formulier">
      {filters.q && <input type="hidden" name="q" value={filters.q} />}

      {genres.length > 0 && (
        <fieldset>
          <legend>Genre</legend>
          <div className="chips">
            {genres.map((genre) => (
              <label key={genre.id} className="chip">
                <input
                  type="checkbox"
                  name="genre"
                  value={genre.id}
                  defaultChecked={filters.genres.includes(genre.id)}
                />
                {genre.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend>Jaar</legend>
        <div className="naast-elkaar-smal">
          <div className="veld">
            <label htmlFor={id("van")} className="klein">Van</label>
            <input id={id("van")} type="number" name="van" min="1900" max="2100" placeholder="1950" defaultValue={filters.van} />
          </div>
          <div className="veld">
            <label htmlFor={id("tot")} className="klein">Tot en met</label>
            <input id={id("tot")} type="number" name="tot" min="1900" max="2100" placeholder="2026" defaultValue={filters.tot} />
          </div>
        </div>
      </fieldset>

      <div className="veld">
        <label htmlFor={id("score")}>Minimale score</label>
        <select id={id("score")} name="score" defaultValue={filters.score}>
          <option value="">Alle scores</option>
          <option value="5">5 of hoger</option>
          <option value="6">6 of hoger</option>
          <option value="7">7 of hoger</option>
          <option value="8">8 of hoger</option>
        </select>
      </div>

      <div className="veld">
        <label htmlFor={id("sorteer")}>Sorteren op</label>
        <select id={id("sorteer")} name="sorteer" defaultValue={filters.sorteer}>
          {filters.q && <option value="match">Beste match</option>}
          <option value="populair">Populariteit</option>
          <option value="nieuw">Nieuwste eerst</option>
          <option value="score">Hoogste score</option>
        </select>
      </div>

      <div className="filter-knoppen">
        <button type="submit" className="knop">Toepassen</button>
        {/* "Wis filters" houdt alleen de zoekterm over */}
        <Link href={zoekLink({ q: filters.q, genres: [], pagina: 1 })} className="tekstknop">
          Wis filters
        </Link>
      </div>
    </form>
  );
}
