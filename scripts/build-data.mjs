// Génère src/data/pokemon.json à partir des CSV officiels de PokéAPI.
// Usage : npm run data        (ajoute --refresh pour re-télécharger les CSV)
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, ".cache", "csv");
const OUT = join(ROOT, "src", "data", "pokemon.json");
const BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv";
const FILES = ["pokemon", "pokemon_types", "pokemon_species", "pokemon_species_names", "pokemon_forms", "pokemon_form_names", "types", "pokemon_abilities", "abilities", "pokemon_stats"];
const LANG = { fr: "5", en: "9" };
const refresh = process.argv.includes("--refresh");

// Les talents qui changent les dégâts selon le type. On ne garde que ceux-là pour que le fichier reste léger.
// ⚠️ Doit correspondre à la liste ABILITIES de src/lib/abilities.ts (un test le vérifie).
const USEFUL_ABILITIES = new Set([
  "levitate", "water-absorb", "storm-drain", "dry-skin", "volt-absorb", "lightning-rod", "motor-drive",
  "flash-fire", "well-baked-body", "sap-sipper", "earth-eater", "wonder-guard", "thick-fat", "heatproof",
  "water-bubble", "purifying-salt", "fluffy", "filter", "solid-rock", "prism-armor",
  "primordial-sea", "desolate-land", "delta-stream", "tera-shell",
]);

// Formes purement cosmétiques ou redondantes (appliqué uniquement aux formes non par défaut).
const SKIP = new RegExp(
  [
    "-gmax$", "-totem", "^pikachu-", "^eevee-starter$", "^minior-", "-power-construct$",
    "^greninja-battle-bond$", "-plumage$", "^(pumpkaboo|gourgeist)-", "^(koraidon|miraidon)-",
    "-family-of-three$", "-three-segment$", "^gimmighoul-roaming$", "^magearna-original$",
    "^(meowstic|indeedee|basculegion|oinkologne|pyroar|frillish|jellicent)-female$",
    "^rockruff-own-tempo$", "^cramorant-", "^zygarde-10$", "^basculin-", "^tatsugiri-(droopy|stretchy)$",
    "^zarude-dada$", "^mimikyu-busted$",
  ].join("|"),
);

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

async function load(name) {
  const file = join(CACHE, `${name}.csv`);
  let exists = true;
  try { await access(file); } catch { exists = false; }
  if (refresh || !exists) {
    const res = await fetch(`${BASE}/${name}.csv`);
    if (!res.ok) throw new Error(`${name}.csv : HTTP ${res.status}`);
    await writeFile(file, await res.text());
    console.log(`↓ ${name}.csv`);
  }
  return parseCsv(await readFile(file, "utf8"));
}

await mkdir(CACHE, { recursive: true });
const [pokemon, pokemonTypes, species, speciesNames, forms, formNames, types, pokemonAbilities, abilities, pokemonStats] =
  await Promise.all(FILES.map(load));

const typeById = Object.fromEntries(types.map((t) => [t.id, t.identifier]));
const genBySpecies = Object.fromEntries(species.map((s) => [s.id, Number(s.generation_id)]));

const speciesName = {};
for (const r of speciesNames) {
  for (const [lang, id] of Object.entries(LANG)) {
    if (r.local_language_id === id) (speciesName[r.pokemon_species_id] ??= {})[lang] = r.name;
  }
}

const typesByPokemon = {};
for (const r of pokemonTypes) (typesByPokemon[r.pokemon_id] ??= [])[Number(r.slot) - 1] = typeById[r.type_id];

// Talents : numéro de talent → identifiant (« 26 » → « levitate »), puis la liste des talents de chaque Pokémon.
const abilityById = Object.fromEntries(abilities.map((a) => [a.id, a.identifier]));
const abilitiesByPokemon = {};
for (const r of pokemonAbilities) {
  (abilitiesByPokemon[r.pokemon_id] ??= []).push({ id: abilityById[r.ability_id], hidden: r.is_hidden === "1" });
}

// Stats de base : une ligne par Pokémon et par stat. stat_id 1 à 6 = PV, Attaque, Défense, Atq. Spé., Déf. Spé., Vitesse.
const statsByPokemon = {};
for (const r of pokemonStats) {
  const i = Number(r.stat_id) - 1;
  if (i >= 0 && i < 6) (statsByPokemon[r.pokemon_id] ??= [])[i] = Number(r.base_stat);
}

const defaultFormByPokemon = {};
for (const f of forms) if (f.is_default === "1") defaultFormByPokemon[f.pokemon_id] = f;

const formNameById = {};
for (const r of formNames) {
  for (const [lang, id] of Object.entries(LANG)) {
    if (r.local_language_id === id) (formNameById[r.pokemon_form_id] ??= {})[lang] = r;
  }
}

const out = [];
const seen = new Set();
for (const p of pokemon) {
  const isDefault = p.is_default === "1";
  if (!isDefault && SKIP.test(p.identifier)) continue;

  const sp = speciesName[p.species_id] ?? {};
  const form = defaultFormByPokemon[p.id];
  const fn = form ? formNameById[form.id] ?? {} : {};

  const entry = { id: Number(p.id), dex: Number(p.species_id), slug: p.identifier };
  for (const lang of ["fr", "en"]) {
    const full = fn[lang]?.pokemon_name?.trim();
    const formLabel = fn[lang]?.form_name?.trim();
    entry[lang] = full || sp[lang] || sp.en || p.identifier;
    if (!full && formLabel) entry[`${lang}Form`] = formLabel;
  }
  entry.types = typesByPokemon[p.id].filter(Boolean);
  entry.gen = genBySpecies[p.species_id];
  // Les 6 stats de base, toujours dans le même ordre : [PV, Attaque, Défense, Atq. Spé., Déf. Spé., Vitesse].
  entry.stats = statsByPokemon[p.id];
  if (!isDefault) entry.alt = 1;
  if (form?.is_mega === "1") entry.mega = 1;

  // Talents utiles. « only » = c'est le seul talent possible de ce Pokémon (donc toujours actif).
  const all = abilitiesByPokemon[p.id] ?? [];
  const distinct = new Set(all.map((a) => a.id));
  const useful = all.filter((a) => USEFUL_ABILITIES.has(a.id));
  if (useful.length) {
    entry.abilities = useful.map((a) => ({
      id: a.id,
      ...(a.hidden ? { hidden: 1 } : {}),
      ...(distinct.size === 1 ? { only: 1 } : {}),
    }));
  }

  // Évite les doublons stricts (même nom FR + même forme + mêmes types).
  const key = `${entry.fr}|${entry.frForm ?? ""}|${entry.types.join("/")}`;
  if (seen.has(key)) continue;
  seen.add(key);
  out.push(entry);
}

out.sort((a, b) => a.dex - b.dex || (a.alt ?? 0) - (b.alt ?? 0) || a.id - b.id);
await writeFile(OUT, JSON.stringify(out));
console.log(`✓ ${out.length} Pokémon → ${OUT}`);
