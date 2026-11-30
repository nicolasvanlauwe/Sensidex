/**
 * Les statistiques de base des Pokémon.
 * Les 6 stats sont toujours rangées dans le même ordre (comme dans pokemon.json).
 */
export type Stats = [hp: number, atk: number, def: number, spa: number, spd: number, spe: number];

export const STAT_NAMES = ["PV", "Attaque", "Défense", "Atq. Spé.", "Déf. Spé.", "Vitesse"] as const;

/** La somme des 6 stats de base : une idée de la puissance globale du Pokémon. */
export const statTotal = (stats: Stats) => stats.reduce((sum, s) => sum + s, 0);

/** La plus grande stat de base possible (Leuphorie a 255 PV) : une barre pleine. */
export const MAX_BASE = 255;

/**
 * La couleur de la barre selon la stat de base : rouge = faible, vert = fort, bleu = exceptionnel.
 * On change de couleur tous les 30 points (comme sur les wikis Pokémon).
 */
export function statColor(base: number): string {
  if (base < 30) return "#e5534b";
  if (base < 60) return "#ee8a3a";
  if (base < 90) return "#e8c33a";
  if (base < 120) return "#9ccc3d";
  if (base < 150) return "#3fb76a";
  return "#2bb3c0";
}
