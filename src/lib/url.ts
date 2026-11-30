import { POKEMON, findBySlug, type Pokemon } from "./pokemon";

/**
 * Transforme un texte en morceau d'adresse web : minuscules, sans accents, mots séparés par des tirets.
 * « Méga-Dracaufeu X » → « mega-dracaufeu-x », « Nidoran♀ » → « nidoran-f », « Type:0 » → « type-0 ».
 */
export function toUrlSlug(text: string): string {
  return text
    .replace(/♀/g, "-f")
    .replace(/♂/g, "-m")
    .normalize("NFD") // « é » devient « e » + un accent séparé…
    .replace(/[̀-ͯ]/g, "") // …et on supprime les accents séparés
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // tout ce qui n'est ni lettre ni chiffre devient un tiret
    .replace(/^-|-$/g, ""); // pas de tiret au début ni à la fin
}

/** Le morceau d'adresse d'un Pokémon, d'après son nom français. */
export const urlSlug = (p: Pokemon) => toUrlSlug(p.fr);

// Annuaire : morceau d'adresse → Pokémon. Chaque nom français est unique (un test le vérifie).
const byUrl = new Map(POKEMON.map((p) => [urlSlug(p), p]));

/** L'adresse de la page d'un Pokémon (« / » pour l'accueil). */
export const pathFor = (p: Pokemon | null) => (p ? `/${urlSlug(p)}` : "/");

/**
 * Le Pokémon qui correspond à une adresse.
 * - `null` : c'est l'accueil (« / ») ;
 * - `undefined` : aucun Pokémon ne correspond (adresse inconnue).
 * Tolérant : « /Dracaufeu », « /dracaufeu/ », « /évoli » et le nom anglais « /charizard » marchent aussi.
 */
export function pokemonFromPath(path: string): Pokemon | null | undefined {
  let text = path.replace(/^\/+|\/+$/g, "");
  if (text === "") return null;
  try {
    text = decodeURIComponent(text); // « %C3%A9voli » → « évoli »
  } catch {
    return undefined; // adresse mal formée
  }
  return byUrl.get(toUrlSlug(text)) ?? findBySlug(text.toLowerCase());
}
