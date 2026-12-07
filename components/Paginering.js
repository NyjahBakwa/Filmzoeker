import Link from "next/link";
import { zoekLink } from "@/lib/filters";

// Paginanummers onder de resultaten: Vorige 1 … 4 5 [6] 7 8 … 20 Volgende
export default function Paginering({ filters, paginas }) {
  const huidige = filters.pagina;
  if (paginas <= 1) return null;

  // Welke nummers tonen we? De eerste, de laatste en twee aan elke kant van de huidige
  const nummers = [];
  for (let p = 1; p <= paginas; p++) {
    if (p === 1 || p === paginas || Math.abs(p - huidige) <= 2) {
      nummers.push(p);
    } else if (nummers[nummers.length - 1] !== "…") {
      nummers.push("…");
    }
  }

  return (
    <nav className="paginering" aria-label="Paginering">
      {huidige > 1 ? (
        <Link href={zoekLink(filters, { pagina: huidige - 1 })}>Vorige</Link>
      ) : (
        <span className="grijs">Vorige</span>
      )}

      {nummers.map((nummer, index) =>
        nummer === "…" ? (
          <span key={`puntjes-${index}`} className="grijs" aria-hidden="true">…</span>
        ) : nummer === huidige ? (
          <span key={nummer} aria-current="page">{nummer}</span>
        ) : (
          <Link key={nummer} href={zoekLink(filters, { pagina: nummer })} aria-label={`Pagina ${nummer}`}>
            {nummer}
          </Link>
        )
      )}

      {huidige < paginas ? (
        <Link href={zoekLink(filters, { pagina: huidige + 1 })}>Volgende</Link>
      ) : (
        <span className="grijs">Volgende</span>
      )}
    </nav>
  );
}
