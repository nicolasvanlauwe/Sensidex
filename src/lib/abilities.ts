import { TYPES, effectiveness, type TypeId } from "./types";

/**
 * Les talents qui changent les dégâts reçus selon le type.
 * ⚠️ La liste doit correspondre à USEFUL_ABILITIES dans scripts/build-data.mjs (un test le vérifie).
 */
export type AbilityId =
  | "levitate" | "water-absorb" | "storm-drain" | "dry-skin" | "volt-absorb" | "lightning-rod" | "motor-drive"
  | "flash-fire" | "well-baked-body" | "sap-sipper" | "earth-eater" | "wonder-guard" | "thick-fat" | "heatproof"
  | "water-bubble" | "purifying-salt" | "fluffy" | "filter" | "solid-rock" | "prism-armor"
  | "primordial-sea" | "desolate-land" | "delta-stream" | "tera-shell";

/** Le talent tel qu'il est rangé dans pokemon.json. */
export interface PokemonAbility {
  id: AbilityId;
  hidden?: 1; // talent caché
  only?: 1;   // seul talent possible : toujours actif
}

interface AbilityInfo {
  fr: string;
  /**
   * Reçoit le type de l'attaque, le multiplicateur normal et les types du Pokémon qui défend,
   * et renvoie le multiplicateur avec le talent.
   */
  apply: (type: TypeId, m: number, defTypes: readonly TypeId[]) => number;
  /** Si le talent ne marche que dans certains cas : jamais appliqué d'office au tableau, même si c'est le seul. */
  condition?: string;
}

/** Un talent qui multiplie les dégâts de certains types : { ground: 0 } = immunisé au Sol. */
const factors = (f: Partial<Record<TypeId, number>>) => (type: TypeId, m: number) => m * (f[type] ?? 1);

/** Filtre, Solide Roc, Prisme-Armure : les attaques super efficaces font 25 % de dégâts en moins. */
const softenSuperEffective = (_type: TypeId, m: number) => (m > 1 ? m * 0.75 : m);

export const ABILITIES: Record<AbilityId, AbilityInfo> = {
  "levitate":        { fr: "Lévitation",       apply: factors({ ground: 0 }) },
  "earth-eater":     { fr: "Absorbe-Terre",    apply: factors({ ground: 0 }) },
  "water-absorb":    { fr: "Absorbe-Eau",      apply: factors({ water: 0 }) },
  "storm-drain":     { fr: "Lavabo",           apply: factors({ water: 0 }) },
  "dry-skin":        { fr: "Peau Sèche",       apply: factors({ water: 0, fire: 1.25 }) },
  "volt-absorb":     { fr: "Absorbe-Volt",     apply: factors({ electric: 0 }) },
  "lightning-rod":   { fr: "Paratonnerre",     apply: factors({ electric: 0 }) },
  "motor-drive":     { fr: "Motorisé",         apply: factors({ electric: 0 }) },
  "flash-fire":      { fr: "Torche",           apply: factors({ fire: 0 }) },
  "well-baked-body": { fr: "Bien Cuit",        apply: factors({ fire: 0 }) },
  "sap-sipper":      { fr: "Herbivore",        apply: factors({ grass: 0 }) },
  "thick-fat":       { fr: "Isograisse",       apply: factors({ fire: 0.5, ice: 0.5 }) },
  "heatproof":       { fr: "Ignifugé",         apply: factors({ fire: 0.5 }) },
  "water-bubble":    { fr: "Aquabulle",        apply: factors({ fire: 0.5 }) },
  "purifying-salt":  { fr: "Sel Purificateur", apply: factors({ ghost: 0.5 }) },
  "fluffy":          { fr: "Boule de Poils",   apply: factors({ fire: 2 }) },
  // Garde Mystik : seules les attaques super efficaces le touchent.
  "wonder-guard":    { fr: "Garde Mystik",     apply: (_type, m) => (m > 1 ? m : 0) },
  "filter":          { fr: "Filtre",           apply: softenSuperEffective },
  "solid-rock":      { fr: "Solide Roc",       apply: softenSuperEffective },
  "prism-armor":     { fr: "Prisme-Armure",    apply: softenSuperEffective },
  // Mer Primaire (Primo-Kyogre) : il pleut si fort que les attaques Feu échouent.
  "primordial-sea":  { fr: "Mer Primaire",     apply: factors({ fire: 0 }) },
  // Terre Finale (Primo-Groudon) : le soleil est si fort que les attaques Eau s'évaporent.
  "desolate-land":   { fr: "Terre Finale",     apply: factors({ water: 0 }) },
  // Courant Delta (Méga-Rayquaza) : le vent annule les faiblesses du type Vol, et seulement celles-là.
  "delta-stream":    {
    fr: "Courant Delta",
    apply: (type, m, defTypes) => {
      const onFlying = effectiveness(type, "flying");
      return defTypes.includes("flying") && onFlying > 1 ? m / onFlying : m;
    },
  },
  // Carapace Téra (Terapagos) : PV au max, tout lui fait ×½ (sauf ce qui ne le touche pas du tout).
  "tera-shell":      { fr: "Carapace Téra",    apply: (_type, m) => (m === 0 ? 0 : 0.5), condition: "si ses PV sont au max" },
};

/**
 * Le talent toujours actif d'un Pokémon : son seul talent possible,
 * sauf s'il ne marche que dans certains cas (Carapace Téra). Sinon undefined.
 */
export function alwaysActive(abilities: readonly PokemonAbility[] = []): PokemonAbility | undefined {
  return abilities.find((a) => a.only && !ABILITIES[a.id].condition);
}

export type DefenseMap = Record<TypeId, number>;

/** Pour chaque type d'attaque, le multiplicateur de dégâts, avec ou sans talent. */
export function defenseMap(defTypes: readonly TypeId[], ability?: AbilityId): DefenseMap {
  const map = {} as DefenseMap;
  for (const atk of TYPES) {
    const m = defTypes.reduce((acc, def) => acc * effectiveness(atk, def), 1);
    map[atk] = ability ? ABILITIES[ability].apply(atk, m, defTypes) : m;
  }
  return map;
}

/** Regroupe les types par multiplicateur, du plus dangereux au moins dangereux. */
export function groupByMultiplier(map: DefenseMap): { m: number; types: TypeId[] }[] {
  const groups = new Map<number, TypeId[]>();
  for (const t of TYPES) groups.set(map[t], [...(groups.get(map[t]) ?? []), t]);
  return [...groups.entries()]
    .map(([m, types]) => ({ m, types }))
    .sort((a, b) => b.m - a.m);
}

/** Ce qu'un talent change : les types concernés, regroupés par « avant → après ». */
export function abilityChanges(defTypes: readonly TypeId[], ability: AbilityId) {
  const before = defenseMap(defTypes);
  const after = defenseMap(defTypes, ability);
  const changes = new Map<string, { from: number; to: number; types: TypeId[] }>();
  for (const t of TYPES) {
    if (before[t] === after[t]) continue;
    const key = `${before[t]}>${after[t]}`;
    const c = changes.get(key) ?? { from: before[t], to: after[t], types: [] };
    c.types.push(t);
    changes.set(key, c);
  }
  return [...changes.values()].sort((a, b) => b.from - a.from);
}
