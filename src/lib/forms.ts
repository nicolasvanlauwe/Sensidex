import { POKEMON, type Pokemon } from "./pokemon";
import type { TypeId } from "./types";

/**
 * Un groupe = les formes d'un Pokémon identiques en combat : mêmes types (donc mêmes faiblesses)
 * ET mêmes stats. Sur le site, un groupe = un onglet.
 * Méga-Alakazam garde le type Psy, mais ses stats changent : il a donc son propre onglet.
 */
export interface FormGroup {
  types: TypeId[];
  /** La 1re forme est celle qu'on affiche, les autres sont mentionnées dans la note. */
  members: Pokemon[];
}

// Annuaire : numéro de Pokédex → toutes ses formes (forme de base en premier).
const byDex = new Map<number, Pokemon[]>();
for (const p of POKEMON) {
  const list = byDex.get(p.dex) ?? [];
  list.push(p);
  byDex.set(p.dex, list);
}
for (const list of byDex.values()) {
  list.sort((a, b) => (a.alt ?? 0) - (b.alt ?? 0) || a.id - b.id);
}

/** « Feu + Vol » et « Vol + Feu » donnent les mêmes faiblesses : on trie pour comparer. */
const typeKey = (types: readonly TypeId[]) => [...types].sort().join("+");

/** Les onglets d'un Pokémon : un par combinaison de types et de stats, la forme de base en premier. */
export function formGroups(dex: number): FormGroup[] {
  const groups = new Map<string, FormGroup>();
  for (const p of byDex.get(dex) ?? []) {
    const key = `${typeKey(p.types)}|${p.stats.join()}`; // ex : « psychic|55,50,45,135,95,120 »
    const group = groups.get(key) ?? { types: p.types, members: [] };
    group.members.push(p);
    groups.set(key, group);
  }
  return [...groups.values()];
}

/** Dans quel onglet se trouve ce Pokémon ? (0 si on ne le trouve pas) */
export function groupIndexOf(groups: FormGroup[], p: Pokemon): number {
  return Math.max(0, groups.findIndex((g) => g.members.some((m) => m.id === p.id)));
}

/**
 * Nom court pour un onglet : on retire le nom de base.
 * « Méga-Dracaufeu X » → « Méga X », « Goupix d’Alola » → « Alola », « Motisma Lavage » → « Lavage ».
 */
export function shortLabel(form: Pokemon, base: Pokemon): string {
  if (form.id === base.id) return base.fr;
  // Le nom de l'espèce = les premiers mots communs (« Darumacho Normal » / « Darumacho de Galar » → « Darumacho »).
  // Pas de mot commun (« Dracaufeu » / « Méga-Dracaufeu X ») ? On prend le nom de base entier.
  const a = base.fr.split(" "), b = form.fr.split(" ");
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  const species = n > 0 ? a.slice(0, n).join(" ") : base.fr;
  const short = form.fr
    .replace(species, " ")
    .replace(/\s*-\s*/g, " ")               // « Méga- X » → « Méga X »
    .replace(/(^|\s)(de |d’|d')/g, "$1")    // « de Galar », « d’Alola »
    .replace(/\s+/g, " ")
    .trim();
  return short || form.fr;
}

/** Les types perdus et gagnés par rapport à la forme de base. */
export function typeChange(baseTypes: readonly TypeId[], formTypes: readonly TypeId[]) {
  return {
    lost: baseTypes.filter((t) => !formTypes.includes(t)),
    gained: formTypes.filter((t) => !baseTypes.includes(t)),
  };
}

/**
 * La forme qui représente l'onglet de ce Pokémon (la 1re de son groupe).
 * « Keldeo Décidé » → « Keldeo Normal » (identiques en combat, même onglet) ; « Méga-Alakazam » → lui-même.
 */
export function tabLeader(p: Pokemon): Pokemon {
  const groups = formGroups(p.dex);
  return groups[groupIndexOf(groups, p)]?.members[0] ?? p;
}
