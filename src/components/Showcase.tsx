import { useEffect, useState } from "react";
import { artworkUrls, type Pokemon } from "../lib/pokemon";
import { cachedCards, cardForGroup, fetchCards, type Card } from "../lib/cards";
import type { FormGroup } from "../lib/forms";
import { FallbackImg } from "./FallbackImg";
import { PokemonCard } from "./PokemonCard";
import { WeaknessPanel } from "./WeaknessPanel";

interface Props {
  pokemon: Pokemon;
  groups: FormGroup[];
  groupIndex: number;
}

/** Va chercher les cartes d'un Pokémon sur TCGdex (null = pas encore arrivées). */
function useCards(dex: number): Card[] | null {
  const [cards, setCards] = useState<Card[] | null>(() => cachedCards(dex) ?? null);

  useEffect(() => {
    let stillHere = true; // si on change de Pokémon avant la réponse, on ignore la réponse
    fetchCards(dex).then((c) => stillHere && setCards(c));
    return () => {
      stillHere = false;
    };
  }, [dex]);

  return cards;
}

/**
 * La « vitrine » d'un Pokémon : sa carte (ou son illustration) + le panneau des faiblesses.
 * PokemonView lui donne une key par forme : en changeant d'onglet, tout repart de zéro (panneau remonté).
 */
export function Showcase({ pokemon, groups, groupIndex }: Props) {
  const allCards = useCards(pokemon.dex);
  const loading = allCards === null;
  // Les cartes dont l'image n'a pas pu se charger : on les écarte et on passe à la suivante.
  // Après 3 échecs, TCGdex a sans doute un souci : on abandonne et on montre l'illustration.
  const [broken, setBroken] = useState<string[]>([]);
  const usable = allCards?.filter((c) => !broken.includes(c.id)) ?? null;
  const card = usable && broken.length < 3 ? cardForGroup(usable, groups, groupIndex) : null;
  const [lowered, setLowered] = useState(false);

  return (
    <>
      <div className="stage">
        {card ? (
          <PokemonCard key={card.id} card={card} onError={() => setBroken((b) => [...b, card.id])} />
        ) : loading ? (
          <div className="card-placeholder" aria-label="Chargement de la carte" />
        ) : (
          <FallbackImg srcs={artworkUrls(pokemon)} alt={`Illustration de ${pokemon.fr}`}
            className="artwork" width={475} height={475} />
        )}
        {/* Le nom de la carte sous la carte : seulement sur PC (sur téléphone, il est en haut du panneau) */}
        {card && <p className="card-caption">{card.name}</p>}
      </div>

      <WeaknessPanel
        types={pokemon.types}
        abilities={pokemon.abilities}
        className={card || loading ? `over-card${lowered ? " is-lowered" : ""}` : "over-art"}
        header={card && (
          <div className="card-info">
            <div className="card-meta">
              <strong>{card.name}</strong>
            </div>
            <button className="toggle" onClick={() => setLowered(!lowered)} aria-expanded={!lowered}
              aria-label={lowered ? "Remonter le panneau sur la carte" : "Baisser le panneau pour voir toute la carte"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </div>
        )}
      />
    </>
  );
}
