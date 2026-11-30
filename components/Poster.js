import Image from "next/image";

// Filmposter van TMDB, met de score linksboven. Zonder poster tonen we een leeg vlak.
export default function Poster({ pad, score, sizes = "(max-width: 640px) 33vw, (max-width: 1000px) 25vw, 190px" }) {
  return (
    <div className="poster">
      {score && (
        <span className="score">
          <span aria-hidden="true">★</span> {score}
        </span>
      )}
      {pad ? (
        // alt is leeg: de titel staat er al als tekst onder
        <Image src={`https://image.tmdb.org/t/p/w342${pad}`} alt="" fill sizes={sizes} />
      ) : (
        "Geen poster"
      )}
    </div>
  );
}
