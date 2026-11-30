import { useState } from "react";
import { cardImage, type Card } from "../lib/cards";

// Survol possible (souris) et animations autorisées ? Alors la carte s'incline sous la souris.
const canTilt =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Props {
  card: Card;
  /** Appelée si l'image ne se charge pas (Showcase essaie alors une autre carte). */
  onError: () => void;
}

/** Une carte Pokémon avec l'effet holographique. */
export function PokemonCard({ card, onError }: Props) {
  // L'image est-elle arrivée ? En attendant, la carte « respire » au lieu d'être un cadre vide.
  const [loaded, setLoaded] = useState(false);

  // Effet holo : on règle des variables CSS selon la position de la souris sur la carte.
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!canTilt) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;   // 0 = bord gauche, 1 = bord droit
    const y = (e.clientY - r.top) / r.height;   // 0 = haut, 1 = bas
    el.classList.add("is-tilting");
    el.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 22}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--o", "1");
  }

  // La souris s'en va : on remet la carte droite.
  function onPointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    el.classList.remove("is-tilting");
    for (const p of ["--rx", "--ry", "--mx", "--my", "--o"]) el.style.removeProperty(p);
  }

  return (
    <div className="card-frame">
      <div className={`card${loaded ? "" : " is-loading"}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        <img
          src={cardImage(card)}
          alt={`Carte ${card.name}`}
          width={600}
          height={825}
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={onError}
        />
      </div>
    </div>
  );
}
