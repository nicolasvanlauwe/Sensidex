import raw from "../data/pokemon.json";
import type { TypeId } from "./types";
import type { PokemonAbility } from "./abilities";
import type { Stats } from "./stats";

export interface Pokemon {
  id: number;
  dex: number;
  slug: string;
  fr: string;
  en: string;
  frForm?: string;
  enForm?: string;
  types: TypeId[];
  gen: number;
  /** Les 6 stats de base : [PV, Attaque, Défense, Atq. Spé., Déf. Spé., Vitesse]. */
  stats: Stats;
  alt?: 1;
  mega?: 1;
  /** Seulement les talents qui changent les dégâts selon le type (voir lib/abilities.ts). */
  abilities?: PokemonAbility[];
}

export const POKEMON = raw as unknown as Pokemon[];

const bySlug = new Map(POKEMON.map((p) => [p.slug, p]));
export const findBySlug = (slug: string) => bySlug.get(slug);

export const displayName = (p: Pokemon) => (p.frForm ? `${p.fr} (${p.frForm})` : p.fr);

const SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

/** Images par ordre de préférence (la suivante sert de secours si la précédente manque). */
export const artworkUrls = (p: Pokemon) => [
  `${SPRITES}/other/official-artwork/${p.id}.png`,
  `${SPRITES}/other/home/${p.id}.png`,
  `${SPRITES}/${p.id}.png`,
];

export const spriteUrls = (p: Pokemon) => [
  `${SPRITES}/${p.id}.png`,
  `${SPRITES}/other/home/${p.id}.png`,
];

/** Petite icône bien cadrée (images de Pokémon HOME) : toutes les icônes ont la même taille. */
export const iconUrls = (p: Pokemon) => [
  `${SPRITES}/other/home/${p.id}.png`,
  `${SPRITES}/${p.id}.png`,
];

export const dexLabel = (n: number) => `#${String(n).padStart(4, "0")}`;
