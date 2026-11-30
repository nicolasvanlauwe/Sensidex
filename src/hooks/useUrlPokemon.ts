import { useEffect, useState } from "react";
import type { Pokemon } from "../lib/pokemon";
import { tabLeader } from "../lib/forms";
import { pathFor, pokemonFromPath } from "../lib/url";

/**
 * Lit le Pokémon dans l'adresse de la page, et corrige l'adresse si besoin :
 * - adresse inconnue (« /pikachouille ») → retour à l'accueil « / » ;
 * - forme regroupée (« /mega-dracaufeu-y ») → adresse de son onglet (« /dracaufeu »).
 */
function readUrl(): Pokemon | null {
  const found = pokemonFromPath(window.location.pathname);
  const pokemon = found ? tabLeader(found) : null;
  const path = pathFor(pokemon);
  // replaceState remplace l'adresse actuelle sans ajouter d'étape dans l'historique.
  if (path !== window.location.pathname) window.history.replaceState(null, "", path);
  return pokemon;
}

/**
 * Le Pokémon affiché, synchronisé avec l'adresse de la page.
 * Renvoie [le Pokémon (ou null pour l'accueil), la fonction pour en changer].
 */
export function useUrlPokemon() {
  // La fonction donnée à useState n'est appelée qu'une fois, au chargement de la page.
  const [pokemon, setPokemon] = useState(readUrl);

  // Boutons précédent/suivant du navigateur : l'adresse a changé, on relit le Pokémon.
  useEffect(() => {
    const onPopState = () => setPokemon(readUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState); // ménage si le composant disparaît
  }, []);

  // Le titre de l'onglet du navigateur.
  useEffect(() => {
    document.title = pokemon ? `${pokemon.fr} · Sensidex` : "Sensidex";
  }, [pokemon]);

  /**
   * Affiche un Pokémon (ou l'accueil avec null) et met l'adresse à jour.
   * Avec `replace: true`, on remplace l'étape actuelle de l'historique au lieu d'en ajouter une
   * (pour les onglets de formes : le bouton retour ramène au Pokémon précédent, pas à l'onglet précédent).
   */
  function go(next: Pokemon | null, { replace = false } = {}) {
    const leader = next && tabLeader(next);
    const path = pathFor(leader);
    if (path !== window.location.pathname) {
      if (replace) window.history.replaceState(null, "", path);
      else window.history.pushState(null, "", path); // pushState ajoute une étape dans l'historique
    }
    setPokemon(leader);
  }

  return [pokemon, go] as const;
}
