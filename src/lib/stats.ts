/**
 * Les statistiques des Pokémon : stats de base, et stats réelles au niveau 50.
 * Les 6 stats sont toujours rangées dans le même ordre (comme dans pokemon.json).
 */
export type Stats = [hp: number, atk: number, def: number, spa: number, spd: number, spe: number];

export const STAT_NAMES = ["PV", "Attaque", "Défense", "Atq. Spé.", "Déf. Spé.", "Vitesse"] as const;

/** Le niveau des combats officiels : celui qu'on affiche. */
export const BATTLE_LEVEL = 50;

/** Ce qui fait varier une stat d'un Pokémon à l'autre, en plus de la stat de base. */
export interface Training {
  iv: number;      // « gènes » : de 0 à 31
  ev: number;      // entraînement : de 0 à 252 pour une stat
  nature: number;  // 0.9 (défavorable), 1 (neutre) ou 1.1 (favorable)
}

/** Le pire cas : pas de chance aux gènes, aucun entraînement, nature défavorable. */
export const WORST: Training = { iv: 0, ev: 0, nature: 0.9 };
/** Le meilleur cas : gènes parfaits, entraînement maximal, nature favorable. */
export const BEST: Training = { iv: 31, ev: 252, nature: 1.1 };

/**
 * La formule officielle des jeux (depuis la 3e génération).
 * `index` = 0 pour les PV (formule à part), 1 à 5 pour les autres stats.
 * Math.floor arrondit vers le bas, comme le jeu à chaque étape.
 */
export function statAt(base: number, index: number, level: number, t: Training): number {
  const core = Math.floor(((2 * base + t.iv + Math.floor(t.ev / 4)) * level) / 100);
  if (index === 0) {
    if (base === 1) return 1; // Munja : toujours 1 PV, quoi qu'il arrive
    return core + level + 10; // la nature ne touche jamais les PV
  }
  return Math.floor((core + 5) * t.nature);
}

/** La fourchette [minimum, maximum] d'une stat à un niveau donné. */
export function statRange(base: number, index: number, level = BATTLE_LEVEL): [number, number] {
  return [statAt(base, index, level, WORST), statAt(base, index, level, BEST)];
}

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
