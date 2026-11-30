import { normalize } from "./search";
import type { FormGroup } from "./forms";

/** Une carte du jeu de cartes Pokémon, telle que TCGdex la décrit. */
export interface Card {
  id: string;     // ex : "ex6-105"
  name: string;   // ex : "Dracaufeu ex"
  image: string;  // adresse de base, sans la taille ni le format
}

const API = "https://api.tcgdex.net/v2/fr/cards";

/** L'image en JPEG : un peu plus lourde que le WebP, mais lisible par tous les téléphones. */
export const cardImage = (card: Card) => `${card.image}/high.jpg`;

/**
 * Séries dont les scans de TCGdex sont mal cadrés : la série e-Card (Expedition, Aquapolis, Skyridge, 2002-2003)
 * a toutes ses images décalées (bord jaune trop large à gauche, bord droit coupé). On ne les montre pas.
 */
const BAD_SCAN_SERIES = ["/ecard/"];

/** Une carte qu'on peut afficher : elle a un nom, une image, et l'image est bien cadrée. */
export function isDisplayable(c: Partial<Card>): c is Card {
  return Boolean(c.id && c.name && c.image) && !BAD_SCAN_SERIES.some((s) => c.image!.includes(s));
}

/** Mots qui signalent une forme particulière sur une carte. */
const FORM_MARKERS = ["mega", "alola", "galar", "hisui", "paldea", "primo"];

/** Entoure d'espaces pour chercher des mots entiers (« mega » ne doit pas trouver « meganium »). */
const words = (s: string) => ` ${normalize(s)} `;

/**
 * Dans quel onglet ranger une carte, d'après son nom ?
 * Renvoie -1 si la carte montre une forme qu'on ne sait pas placer : on ne l'affiche pas,
 * plutôt que de risquer un « Tauros de Paldea » sur l'onglet du Tauros normal.
 */
export function groupIndexForCard(cardName: string, groups: FormGroup[]): number {
  const base = words(groups[0].members[0].fr);
  let name = words(cardName);
  // Les cartes Méga de l'époque XY s'appellent « M-Alakazam EX » : ce « M » veut dire « Méga ».
  // Sauf pour les Pokémon dont le nom commence vraiment par M (« M. Mime »).
  if (!base.startsWith(" m ")) name = name.replace(/^ m /, " mega ");

  // 1. On cherche le nom d'une forme alternative dans le nom de la carte,
  //    en testant les noms les plus longs d'abord (« Méga-Dracaufeu X » avant « Dracaufeu »).
  const alts = groups
    .flatMap((g, i) => g.members.filter((p) => p.alt).map((p) => ({ i, key: words(p.fr) })))
    .sort((a, b) => b.key.length - a.key.length);
  for (const a of alts) {
    if (name.includes(a.key)) return a.i;
  }

  // 2. Aucune forme reconnue, mais la carte parle de Méga, d'Alola… ? On l'écarte.
  if (FORM_MARKERS.some((m) => name.includes(` ${m} `) && !base.includes(` ${m} `))) return -1;

  // 3. Sinon, c'est la forme de base.
  return 0;
}

/** Mélange une liste au hasard (algorithme de Fisher-Yates). */
function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Les cartes déjà téléchargées, par numéro de Pokédex : on ne redemande pas deux fois.
const cache = new Map<number, Card[]>();

/** Les cartes déjà en mémoire (ou undefined si on ne les a pas encore). */
export const cachedCards = (dex: number) => cache.get(dex);

/** Toutes les cartes affichables d'un Pokémon (voir isDisplayable), dans un ordre aléatoire. */
export async function fetchCards(dex: number): Promise<Card[]> {
  const known = cache.get(dex);
  if (known) return known;
  try {
    const res = await fetch(`${API}?dexId=eq:${dex}`);
    if (!res.ok) return [];
    const list: Partial<Card>[] = await res.json();
    const cards = shuffle(list.filter(isDisplayable));
    cache.set(dex, cards);
    return cards;
  } catch {
    return []; // pas de réseau, TCGdex en panne… on gardera l'illustration
  }
}

/**
 * LA carte à montrer dans un onglet : la première qui lui correspond.
 * Comme la liste a été mélangée, c'est une carte au hasard (la même tant qu'on reste sur le site).
 */
export function cardForGroup(cards: Card[], groups: FormGroup[], index: number): Card | null {
  return cards.find((c) => groupIndexForCard(c.name, groups) === index) ?? null;
}
