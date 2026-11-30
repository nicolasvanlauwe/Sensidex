import { findBySlug, type Pokemon } from "./pokemon";

/** Combien de Pokémon récents on garde. */
export const MAX_RECENTS = 6;

/** Le nom du tiroir dans le localStorage du navigateur. */
const STORAGE_KEY = "sensidex:recents";

/**
 * Ajoute un Pokémon en tête de liste.
 * S'il y était déjà (même numéro de Pokédex, même avec une autre forme), l'ancienne entrée disparaît.
 * On garde au plus `max` Pokémon : le plus ancien sort de la liste.
 */
export function addRecent(list: Pokemon[], p: Pokemon, max = MAX_RECENTS): Pokemon[] {
  return [p, ...list.filter((r) => r.dex !== p.dex)].slice(0, max);
}

/** Liste → texte à ranger (on ne garde que les identifiants : « ["charizard","pikachu"] »). */
export const serializeRecents = (list: Pokemon[]) => JSON.stringify(list.map((p) => p.slug));

/**
 * Texte rangé → liste de Pokémon.
 * Prudent : si le texte est absent, abîmé ou contient un Pokémon inconnu, on l'ignore au lieu de planter.
 */
export function parseRecents(text: string | null): Pokemon[] {
  if (!text) return [];
  try {
    const slugs: unknown = JSON.parse(text);
    if (!Array.isArray(slugs)) return [];
    return slugs
      .map((s) => (typeof s === "string" ? findBySlug(s) : undefined))
      .filter((p): p is Pokemon => p !== undefined)
      .slice(0, MAX_RECENTS);
  } catch {
    return []; // texte qui n'est pas du JSON
  }
}

/**
 * Lit et écrit dans le localStorage.
 * try/catch : certains navigateurs l'interdisent (navigation privée, cookies bloqués).
 * Dans ce cas, le site marche quand même, il oublie juste les récents.
 */
export function loadRecents(): Pokemon[] {
  try {
    return parseRecents(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveRecents(list: Pokemon[]) {
  try {
    if (list.length) localStorage.setItem(STORAGE_KEY, serializeRecents(list));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // tant pis, on ne pourra pas s'en souvenir
  }
}
