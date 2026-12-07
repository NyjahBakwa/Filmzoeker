import Image from "next/image";

// De belangrijkste acteurs met hun foto en rol.
export default function CastLijst({ cast }) {
  if (cast.length === 0) return null;

  return (
    <section aria-labelledby="cast-kop">
      <div className="sectie-kop">
        <h2 id="cast-kop">Cast</h2>
      </div>
      <ul className="castgrid">
        {cast.map((persoon) => (
          <li key={persoon.id} className="castkaart">
            <div className="cast-foto">
              {persoon.fotoPad ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w185${persoon.fotoPad}`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 30vw, 140px"
                />
              ) : (
                <span aria-hidden="true">{persoon.naam.charAt(0)}</span>
              )}
            </div>
            <p className="cast-naam">{persoon.naam}</p>
            {persoon.rol && <p className="klein grijs">{persoon.rol}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
