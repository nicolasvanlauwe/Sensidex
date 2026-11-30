import raw from "../data/pokemon.json";
import type { TypeId } from "./types";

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
  alt?: 1;
  mega?: 1;
}

export const POKEMON = raw as Pokemon[];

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

export const dexLabel = (n: number) => `#${String(n).padStart(4, "0")}`;
