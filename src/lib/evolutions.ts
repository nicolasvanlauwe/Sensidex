import { POKEMON, type Pokemon } from "./pokemon";

/** Un Pokémon dans l'arbre des évolutions, avec ses évolutions à lui. */
export interface EvoNode {
  pokemon: Pokemon;
  /** Comment on y arrive depuis le Pokémon d'avant (« Niv. 16 ») ; vide pour le premier de la famille. */
  how?: string;
  children: EvoNode[];
}

// La forme principale de chaque espèce (Dracaufeu, pas Méga-Dracaufeu X), rangée par n°.
const mainByDex = new Map<number, Pokemon>();
for (const p of POKEMON) if (!p.alt && !mainByDex.has(p.dex)) mainByDex.set(p.dex, p);

// Pour chaque n°, ses évolutions directes : 133 (Évoli) → [Aquali, Voltali, Pyroli…].
const childrenOf = new Map<number, Pokemon[]>();
for (const p of mainByDex.values()) {
  if (p.evoFrom) childrenOf.set(p.evoFrom, [...(childrenOf.get(p.evoFrom) ?? []), p]);
}

/** Construit l'arbre à partir d'un Pokémon, en descendant vers ses évolutions. */
function grow(p: Pokemon): EvoNode {
  return {
    pokemon: p,
    how: p.evo,
    children: (childrenOf.get(p.dex) ?? []).map(grow),
  };
}

/**
 * L'arbre des évolutions de la famille d'un Pokémon, depuis le tout premier (Bulbizarre pour Florizarre).
 * null si le Pokémon n'évolue pas et n'est l'évolution de personne (Tauros, Mewtwo…).
 */
export function evolutionTree(dex: number): EvoNode | null {
  let root = mainByDex.get(dex);
  if (!root) return null;
  // On remonte jusqu'au premier de la famille : Florizarre → Herbizarre → Bulbizarre.
  while (root.evoFrom && mainByDex.has(root.evoFrom)) root = mainByDex.get(root.evoFrom)!;
  const tree = grow(root);
  return tree.children.length ? tree : null;
}

/** Le nom court à afficher sous l'icône (« Lougaroc » plutôt que « Lougaroc Forme Diurne »). */
export const evoName = (p: Pokemon) => p.frBase ?? p.fr;
