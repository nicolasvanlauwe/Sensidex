export const TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground",
  "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
] as const;

export type TypeId = (typeof TYPES)[number];

export const TYPE_INFO: Record<TypeId, { fr: string; color: string; ink: string }> = {
  normal:   { fr: "Normal",   color: "#9a9da1", ink: "#2b2c2d" },
  fire:     { fr: "Feu",      color: "#f08a3c", ink: "#432711" },
  water:    { fr: "Eau",      color: "#3d8fe0", ink: "#0b1a28" },
  electric: { fr: "Électrik", color: "#f2c935", ink: "#44380f" },
  grass:    { fr: "Plante",   color: "#4fb35a", ink: "#163219" },
  ice:      { fr: "Glace",    color: "#5ccad0", ink: "#1a393a" },
  fighting: { fr: "Combat",   color: "#d33f61", ink: "#fff" },
  poison:   { fr: "Poison",   color: "#9a52c0", ink: "#fff" },
  ground:   { fr: "Sol",      color: "#d1773f", ink: "#321d0f" },
  flying:   { fr: "Vol",      color: "#7f9fe0", ink: "#242d3f" },
  psychic:  { fr: "Psy",      color: "#f2607a", ink: "#3d181f" },
  bug:      { fr: "Insecte",  color: "#92b827", ink: "#29340b" },
  rock:     { fr: "Roche",    color: "#b8a66e", ink: "#342e1f" },
  ghost:    { fr: "Spectre",  color: "#5a62b0", ink: "#fff" },
  dragon:   { fr: "Dragon",   color: "#3a66d6", ink: "#fff" },
  dark:     { fr: "Ténèbres", color: "#5b5260", ink: "#fff" },
  steel:    { fr: "Acier",    color: "#5a8fa3", ink: "#121d21" },
  fairy:    { fr: "Fée",      color: "#e486d8", ink: "#40263c" },
};

/** Efficacités non neutres : attaquant → défenseur → multiplicateur (génération 6+). */
const CHART: Partial<Record<TypeId, Partial<Record<TypeId, number>>>> = {
  normal:   { rock: 0.5, steel: 0.5, ghost: 0 },
  fire:     { grass: 2, ice: 2, bug: 2, steel: 2, fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, dragon: 0.5, ground: 0 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
  ice:      { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
  fighting: { normal: 2, ice: 2, rock: 2, dark: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5, ghost: 0 },
  poison:   { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
  ground:   { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0 },
  flying:   { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
  bug:      { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ghost:    { psychic: 2, ghost: 2, dark: 0.5, normal: 0 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  steel:    { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
  fairy:    { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 },
};

export function effectiveness(attacker: TypeId, defender: TypeId): number {
  return CHART[attacker]?.[defender] ?? 1;
}

export type Multiplier = 4 | 2 | 1 | 0.5 | 0.25 | 0;

export const MULTIPLIERS: Multiplier[] = [4, 2, 0.5, 0.25, 0, 1];

/** Pour chaque multiplicateur, la liste des types attaquants correspondants. */
export function defenseProfile(defTypes: readonly TypeId[]): Record<Multiplier, TypeId[]> {
  const groups: Record<Multiplier, TypeId[]> = { 4: [], 2: [], 1: [], 0.5: [], 0.25: [], 0: [] };
  for (const atk of TYPES) {
    // On multiplie l'efficacité contre chacun des types du Pokémon (1 ou 2 types).
    const m = defTypes.reduce<number>((acc, def) => acc * effectiveness(atk, def), 1) as Multiplier;
    groups[m].push(atk);
  }
  return groups;
}

/** 0.5 → « ½ », 0.25 → « ¼ », 1.5 → « 1,5 » (virgule à la française). */
export function formatMultiplier(m: number): string {
  if (m === 0.5) return "½";
  if (m === 0.25) return "¼";
  return String(m).replace(".", ",");
}
