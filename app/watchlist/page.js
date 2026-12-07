import WatchlistOverzicht from "@/components/WatchlistOverzicht";

export const metadata = { title: "Mijn watchlist" };

export default function WatchlistPagina() {
  return (
    <main className="container">
      <h1>Mijn watchlist</h1>
      <WatchlistOverzicht />
    </main>
  );
}
