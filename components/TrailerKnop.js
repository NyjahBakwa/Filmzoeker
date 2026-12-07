"use client";

import { useRef, useState } from "react";

// Knop die de trailer in een venster afspeelt (YouTube).
// We gebruiken het gewone HTML-element <dialog>: Esc sluit hem vanzelf.
// De video wordt pas geladen als je op de knop klikt.
export default function TrailerKnop({ trailer, titel }) {
  const venster = useRef(null);
  const [speelt, setSpeelt] = useState(false);

  if (!trailer) {
    return (
      <button type="button" className="knop knop-neutraal knop-groot" disabled>
        Geen trailer beschikbaar
      </button>
    );
  }

  function openen() {
    setSpeelt(true);
    venster.current.showModal();
  }

  function sluiten() {
    venster.current.close();
  }

  return (
    <>
      <button type="button" className="knop knop-groot" onClick={openen}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
        Trailer afspelen
      </button>

      {/* onClose: als het venster dichtgaat stoppen we de video */}
      <dialog ref={venster} className="trailer-venster" aria-label={`Trailer van ${titel}`} onClose={() => setSpeelt(false)}>
        <div className="trailer-kop">
          <p>{trailer.naam}</p>
          <button type="button" className="knop knop-neutraal" onClick={sluiten}>
            Sluiten
          </button>
        </div>
        <div className="trailer-video">
          {speelt && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
              title={`Trailer van ${titel}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
        </div>
      </dialog>
    </>
  );
}
