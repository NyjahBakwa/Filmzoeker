import Image from "next/image";

// Waar kun je de film in Nederland kijken? Streamen, huren of kopen.
// TMDB krijgt deze gegevens van JustWatch; die moeten we daarom vermelden.
export default function KijkOpties({ kijken }) {
  const groepen = kijken
    ? [
        { titel: "Streamen", aanbieders: kijken.streamen },
        { titel: "Huren", aanbieders: kijken.huren },
        { titel: "Kopen", aanbieders: kijken.kopen },
      ].filter((groep) => groep.aanbieders.length > 0)
    : [];

  if (groepen.length === 0) {
    return <p className="grijs">We weten (nog) niet waar je deze film in Nederland kunt kijken.</p>;
  }

  return (
    <div className="kijk-opties">
      {groepen.map((groep) => (
        <div key={groep.titel} className="kijk-groep">
          <h3>{groep.titel}</h3>
          <ul className="aanbieders">
            {groep.aanbieders.map((aanbieder) => (
              <li key={aanbieder.id} className="aanbieder">
                {aanbieder.logoPad ? (
                  <Image src={`https://image.tmdb.org/t/p/w92${aanbieder.logoPad}`} alt="" width={36} height={36} />
                ) : (
                  <span className="aanbieder-leeg" aria-hidden="true" />
                )}
                {aanbieder.naam}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="klein grijs" style={{ margin: 0 }}>
        Gegevens van JustWatch.{" "}
        {kijken.link && (
          <a href={kijken.link} target="_blank" rel="noopener noreferrer">
            Alle kijkopties bekijken
          </a>
        )}
      </p>
    </div>
  );
}
