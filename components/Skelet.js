// Grijze "skeletten" die je ziet terwijl iets laadt.
// Ze hebben ongeveer de vorm van wat er straks komt, zodat de pagina niet verspringt.

// Een raster met lege filmkaarten
export function FilmRasterSkelet({ aantal = 12 }) {
  return (
    <div className="filmgrid" aria-hidden="true">
      {Array.from({ length: aantal }, (_, i) => (
        <div key={i} className="filmkaart">
          <div className="poster skelet" />
          <div className="skelet skelet-regel" style={{ width: "80%", marginTop: 12 }} />
          <div className="skelet skelet-regel" style={{ width: "35%" }} />
        </div>
      ))}
    </div>
  );
}

// De bovenkant van een filmpagina
export function FilmDetailSkelet() {
  return (
    <div className="film-boven" aria-hidden="true">
      <div className="film-poster">
        <div className="poster skelet" />
      </div>
      <div className="film-info">
        <div className="skelet skelet-regel" style={{ width: "60%", height: 44 }} />
        <div className="skelet skelet-regel" style={{ width: "40%", marginTop: 16 }} />
        <div className="skelet skelet-regel" style={{ width: "25%" }} />
        <div className="skelet" style={{ width: 200, height: 48, marginTop: 24 }} />
        <div className="skelet skelet-regel" style={{ width: "90%", marginTop: 40 }} />
        <div className="skelet skelet-regel" style={{ width: "85%" }} />
        <div className="skelet skelet-regel" style={{ width: "50%" }} />
      </div>
    </div>
  );
}

// Een lijst met rijen (watchlist, AI-resultaten)
export function LijstSkelet({ aantal = 4 }) {
  return (
    <ul className="watchlijst" aria-hidden="true">
      {Array.from({ length: aantal }, (_, i) => (
        <li key={i} className="watch-rij">
          <div className="watch-poster">
            <div className="poster skelet" />
          </div>
          <div className="watch-info">
            <div className="skelet skelet-regel" style={{ width: "45%", height: 20 }} />
            <div className="skelet skelet-regel" style={{ width: "30%" }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
