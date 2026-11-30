import Link from "next/link";
import Poster from "./Poster";

// Eén film in een raster: poster met score, titel en jaartal.
export default function FilmKaart({ film }) {
  const link = `/film/${film.id}`;

  return (
    <article className="filmkaart">
      {/* De poster is een extra link naar dezelfde pagina; schermlezers slaan hem over */}
      <Link href={link} className="poster-link" aria-hidden="true" tabIndex={-1}>
        <Poster pad={film.posterPad} score={film.score} />
      </Link>
      <h3>
        <Link href={link}>{film.titel}</Link>
      </h3>
      <p className="grijs">
        {film.jaar}
        {film.score && <span className="sr-only">, score {film.score} van 10</span>}
      </p>
    </article>
  );
}
