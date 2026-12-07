import OpnieuwKnop from "./OpnieuwKnop";

// Melding als het ophalen bij TMDB niet lukt.
// soort is "geen-sleutel" (geen API-sleutel ingesteld) of "mislukt".
export default function Foutmelding({ soort }) {
  if (soort === "geen-sleutel") {
    return (
      <div className="leeg" role="alert">
        <h2 style={{ marginBottom: 8 }}>TMDB-sleutel ontbreekt</h2>
        <p style={{ margin: 0 }}>
          Kopieer <code>.env.example</code> naar <code>.env.local</code>, vul je <code>TMDB_API_KEY</code> in en
          start <code>npm run dev</code> opnieuw.
        </p>
      </div>
    );
  }

  return (
    <div className="leeg" role="alert">
      <h2 style={{ marginBottom: 8 }}>Het ophalen van films is mislukt</h2>
      <p className="grijs" style={{ margin: "0 0 16px" }}>
        Misschien is je internet even weg, of heeft TMDB een storing. Probeer het zo nog eens.
      </p>
      <OpnieuwKnop />
    </div>
  );
}
