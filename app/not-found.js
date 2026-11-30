import Link from "next/link";

export const metadata = { title: "Pagina niet gevonden" };

export default function NietGevonden() {
  return (
    <main className="container">
      <h1>Pagina niet gevonden</h1>
      <p className="grijs">Deze pagina bestaat niet (of nog niet).</p>
      <p>
        <Link href="/">Terug naar zoeken</Link>
      </p>
    </main>
  );
}
