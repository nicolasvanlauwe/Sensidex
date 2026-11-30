import { useEffect, useState } from "react";
import type { Pokemon } from "../lib/pokemon";
import { addRecent, loadRecents, saveRecents } from "../lib/recents";

/**
 * Les derniers Pokémon consultés, gardés dans le navigateur même après l'avoir fermé.
 * On lui donne le Pokémon affiché : à chaque changement, il l'ajoute en tête de liste.
 * Renvoie [la liste, la fonction pour tout effacer].
 */
export function useRecents(current: Pokemon | null) {
  // Au démarrage, on relit ce qui a été rangé lors des visites précédentes.
  const [recents, setRecents] = useState(loadRecents);

  // Un nouveau Pokémon est affiché : on l'ajoute.
  // setRecents((prev) => …) : on calcule la nouvelle liste à partir de la précédente.
  useEffect(() => {
    if (current) setRecents((prev) => addRecent(prev, current));
  }, [current]);

  // La liste a changé : on la range dans le navigateur.
  useEffect(() => {
    saveRecents(recents);
  }, [recents]);

  const clear = () => setRecents([]);

  return [recents, clear] as const;
}
