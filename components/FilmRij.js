import FilmKaart from "./FilmKaart";

// Een sectie met een titel en één rij films (6 stuks).
export default function FilmRij({ id, titel, resultaat }) {
  // Lukt het ophalen niet, dan laten we deze sectie gewoon weg
  if (resultaat.fout || resultaat.films.length === 0) {
    return null;
  }

  return (
    <section id={id} aria-labelledby={`${id}-kop`}>
      <div className="sectie-kop">
        <h2 id={`${id}-kop`}>{titel}</h2>
      </div>
      <div className="filmgrid">
        {resultaat.films.slice(0, 6).map((film) => (
          <FilmKaart key={film.id} film={film} />
        ))}
      </div>
    </section>
  );
}
