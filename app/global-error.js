"use client"; // Foutpagina's moeten client-componenten zijn

// Laatste vangnet: als zelfs de layout (header/footer) kapot gaat.
// Deze pagina vervangt dan alles, dus hij heeft zijn eigen <html> en <body>
// en kan globals.css niet gebruiken. Daarom staat de opmaak hier in de code.
export default function GlobaleFout({ retry }) {
  return (
    <html lang="nl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#121418",
          color: "#f1f2f4",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        }}
      >
        <title>Er ging iets mis – Filmzoeker</title>
        <div style={{ maxWidth: 480, padding: 24, textAlign: "center" }} role="alert">
          <h1 style={{ fontSize: 32, margin: "0 0 8px" }}>Er ging iets mis</h1>
          <p style={{ color: "#9aa1ad", margin: "0 0 24px" }}>
            Filmzoeker kon niet geladen worden. Probeer het over een momentje opnieuw.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              minHeight: 48,
              padding: "0 28px",
              border: 0,
              borderRadius: 6,
              background: "#e0262d",
              color: "#ffffff",
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Opnieuw proberen
          </button>
        </div>
      </body>
    </html>
  );
}
