import { POKEMON, type Pokemon } from "./pokemon";

/** Minuscules, sans accents ni ponctuation : « Méga-Dracaufeu X » → « mega dracaufeu x ». */
export function normalize(s: string): string {
  return s
    .replace(/♀/g, " f").replace(/♂/g, " m")
    .normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

interface Field { text: string; compact: string; words: string[] }

const field = (s: string): Field => {
  const text = normalize(s);
  return { text, compact: text.replace(/ /g, ""), words: text.split(" ") };
};

const INDEX = POKEMON.map((p) => ({
  p,
  fr: field([p.fr, p.frForm].filter(Boolean).join(" ")),
  en: field([p.en, p.enForm].filter(Boolean).join(" ")),
}));

/** Distance d'édition avec transpositions (« pikahcu » ≈ « pikachu »). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Plus petite distance entre le mot tapé et le début d'un mot (tolère la saisie en cours). */
function prefixDistance(token: string, word: string): number {
  let best = Infinity;
  for (const len of [token.length - 1, token.length, token.length + 1]) {
    if (len > 0 && len <= word.length) best = Math.min(best, distance(token, word.slice(0, len)));
  }
  return Math.min(best, distance(token, word));
}

function scoreField(q: string, qCompact: string, tokens: string[], f: Field): number {
  if (f.text === q || f.compact === qCompact) return 1000;
  if (f.text.startsWith(q)) return 900 - (f.text.length - q.length);
  if (f.compact.startsWith(qCompact)) return 850 - (f.compact.length - qCompact.length);
  if (tokens.every((t) => f.words.some((w) => w.startsWith(t)))) return 700 - f.words.length;
  if (f.text.includes(q) || f.compact.includes(qCompact)) return 500;
  if (tokens.every((t) => f.words.some((w) => w.startsWith(t)) || f.text.includes(t))) return 400;

  // Tolérance aux fautes de frappe, uniquement sur des mots assez longs.
  let total = 0;
  for (const t of tokens) {
    if (t.length < 4) {
      if (!f.words.some((w) => w.startsWith(t))) return 0;
      continue;
    }
    const allowed = t.length >= 7 ? 2 : 1;
    const best = Math.min(...f.words.map((w) => prefixDistance(t, w)));
    if (best > allowed) return 0;
    total += best;
  }
  return 250 - total * 40;
}

export function search(query: string, limit = 8): Pokemon[] {
  const q = normalize(query);
  if (!q) return [];

  const num = /^#?\s*(\d+)$/.exec(query.trim());
  if (num) {
    const n = Number(num[1]);
    return POKEMON
      .filter((p) => String(p.dex).startsWith(String(n)))
      .sort((a, b) => Number(b.dex === n) - Number(a.dex === n) || a.dex - b.dex || (a.alt ?? 0) - (b.alt ?? 0))
      .slice(0, limit);
  }

  const qCompact = q.replace(/ /g, "");
  const tokens = q.split(" ");
  const scored: { p: Pokemon; s: number }[] = [];
  for (const e of INDEX) {
    const s = Math.max(scoreField(q, qCompact, tokens, e.fr) + 2, scoreField(q, qCompact, tokens, e.en));
    if (s > 2) scored.push({ p: e.p, s: s - (e.p.alt ? 5 : 0) });
  }
  scored.sort((a, b) => b.s - a.s || a.p.dex - b.p.dex || a.p.id - b.p.id);
  return scored.slice(0, limit).map((x) => x.p);
}
