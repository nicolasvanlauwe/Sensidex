// Génère src/data/pokemon.json à partir des CSV officiels de PokéAPI.
// Usage : npm run data        (ajoute --refresh pour re-télécharger les CSV)
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, ".cache", "csv");
const OUT = join(ROOT, "src", "data", "pokemon.json");
const BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv";
const FILES = ["pokemon", "pokemon_types", "pokemon_species", "pokemon_species_names", "pokemon_forms", "pokemon_form_names", "types", "pokemon_abilities", "abilities", "pokemon_stats", "pokemon_evolution", "item_names", "move_names"];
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
const [pokemon, pokemonTypes, species, speciesNames, forms, formNames, types, pokemonAbilities, abilities, pokemonStats,
  evolutions, itemNames, moveNames] =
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

// ---------- Évolutions ----------
// Pour chaque espèce : de qui elle évolue (evoFrom) et comment, en quelques mots (evo : « Niv. 16 », « Pierre Feu »…).
const frName = (rows, key) => Object.fromEntries(rows.filter((r) => r.local_language_id === LANG.fr).map((r) => [r[key], r.name]));
const itemFr = frName(itemNames, "item_id");
const moveFr = frName(moveNames, "move_id");
const speciesFr = (id) => speciesName[id]?.fr ?? `#${id}`;
const TYPE_FR = {
  normal: "Normal", fire: "Feu", water: "Eau", electric: "Électrik", grass: "Plante", ice: "Glace", fighting: "Combat",
  poison: "Poison", ground: "Sol", flying: "Vol", psychic: "Psy", bug: "Insecte", rock: "Roche", ghost: "Spectre",
  dragon: "Dragon", dark: "Ténèbres", steel: "Acier", fairy: "Fée",
};
const typeFr = (id) => TYPE_FR[typeById[id]];
const TIME_FR = { day: "Jour", night: "Nuit", dusk: "Crépuscule", evening: "Crépuscule", "full-moon": "Pleine lune" };
const REGION_FR = { alola: "d'Alola", galar: "de Galar", hisui: "d'Hisui", paldea: "de Paldea" };

const formById = Object.fromEntries(forms.map((f) => [f.id, f]));
const pokemonById = Object.fromEntries(pokemon.map((p) => [p.id, p]));
const speciesById = Object.fromEntries(species.map((s) => [s.id, s]));

/** La forme « normale » d'une espèce (pas Raichu d'Alola, pas Lougaroc Nocturne). Vide = pas de forme précisée. */
function isMainForm(formId) {
  if (!formId) return true;
  const f = formById[formId];
  return f?.is_default === "1" && pokemonById[f.pokemon_id]?.is_default === "1";
}

/** Une ligne de pokemon_evolution.csv → « Niv. 16 », « Échange (tient Peau Métal) », « Bonheur, Nuit »… */
function evoText(r) {
  const parts = [];
  // Les conditions qui peuvent s'ajouter (au niveau, à l'objet…), dans l'ordre où on les affiche.
  const conditions = () => {
    if (r.known_move_id) parts.push(`Connaît ${moveFr[r.known_move_id]}`);
    if (r.known_move_type_id) parts.push(`Capacité ${typeFr(r.known_move_type_id)}`);
    if (r.minimum_happiness) parts.push("Bonheur");
    if (r.minimum_affection) parts.push("Affection");
    if (r.minimum_beauty) parts.push("Beauté");
    if (r.held_item_id) parts.push(`Tient ${itemFr[r.held_item_id]}`);
    if (r.location_id || r.near_special_rock === "1") parts.push("Lieu spécial");
    if (r.party_species_id) parts.push(`Avec ${speciesFr(r.party_species_id)}`);
    if (r.party_type_id) parts.push(`Avec un Pokémon ${typeFr(r.party_type_id)}`);
    if (r.relative_physical_stats) parts.push({ "1": "Atq > Déf", "-1": "Atq < Déf", "0": "Atq = Déf" }[r.relative_physical_stats]);
    if (r.needs_overworld_rain === "1") parts.push("Sous la pluie");
    if (r.turn_upside_down === "1") parts.push("Console à l'envers");
    if (r.minimum_steps) parts.push(`${r.minimum_steps} pas`);
    if (r.time_of_day) parts.push(TIME_FR[r.time_of_day] ?? r.time_of_day);
    if (r.gender_id) parts.push(r.gender_id === "1" ? "♀" : "♂");
  };
  switch (r.evolution_trigger_id) {
    case "1": case "10": // monter de niveau
      if (r.minimum_level) parts.push(`Niv. ${r.minimum_level}`);
      conditions();
      if (!parts.length) parts.push("Gagner un niveau");
      break;
    case "2": // échange
      parts.push("Échange"
        + (r.held_item_id ? ` (tient ${itemFr[r.held_item_id]})` : "")
        + (r.trade_species_id ? ` contre ${speciesFr(r.trade_species_id)}` : ""));
      break;
    case "3": parts.push(itemFr[r.trigger_item_id]); conditions(); break; // utiliser un objet (Pierre Feu…)
    case "4": parts.push("Place libre dans l'équipe"); break; // Munja
    case "5": parts.push("Tourner sur soi"); break; // Charmilly
    case "6": parts.push("Tour des Ténèbres"); break;
    case "7": parts.push("Tour des Eaux"); break;
    case "8": parts.push("3 coups critiques"); break;
    case "9": parts.push("Subir des dégâts"); break;
    case "11": parts.push(`Style Rapide : ${moveFr[r.used_move_id || r.known_move_id]}`); break;
    case "12": parts.push(`Style Puissant : ${moveFr[r.used_move_id || r.known_move_id]}`); break;
    case "13": parts.push("Subir du recul"); break;
    case "14": parts.push(`${moveFr[r.used_move_id]} ×${r.minimum_move_count}`); break;
    case "15": parts.push("Vaincre 3 Scalproie"); break;
    case "16": parts.push("999 pièces"); break;
    case "17": parts.push("400 Bonbons Meltan"); break;
    default: parts.push("Condition spéciale");
  }
  return parts.filter(Boolean).join(", ");
}

const evoRowsBySpecies = {};
for (const r of evolutions) (evoRowsBySpecies[r.evolved_species_id] ??= []).push(r);

/** Parmi toutes les façons d'évoluer (selon les jeux, les formes…), celle qu'on affiche. */
function evolutionOf(speciesId) {
  const rows = evoRowsBySpecies[speciesId] ?? [];
  if (!rows.length) return undefined;
  // 1. D'abord les formes normales (pas Raichu d'Alola, pas Lougaroc Nocturne).
  let c = rows.filter((r) => !r.region_id && isMainForm(r.evolved_pokemon_form_id) && isMainForm(r.required_pokemon_form_id));
  if (!c.length) c = rows; // l'évolution n'existe que pour une forme régionale (Berserkatt)
  // 2. La méthode principale selon PokéAPI (is_default), puis celle du jeu le plus récent.
  const main = c.filter((r) => r.is_default === "1");
  if (main.length) c = main;
  const r = { ...[...c].sort((a, b) => Number(b.version_group_id) - Number(a.version_group_id))[0] };
  // 3. Mâles et femelles évoluent tous les deux (Mistigrix ♂ et ♀) : le sexe ne compte pas.
  if (new Set(rows.map((x) => x.gender_id).filter(Boolean)).size > 1) r.gender_id = "";
  let text = evoText(r);
  // 4. Seule une forme régionale évolue (Miaouss de Galar → Berserkatt) : on le précise.
  if (!isMainForm(r.required_pokemon_form_id)) {
    const region = REGION_FR[formById[r.required_pokemon_form_id]?.form_identifier];
    if (region) text += `, forme ${region}`;
  }
  return text;
}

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
  // Évolution : seulement sur la forme principale de chaque espèce (inutile de la répéter sur chaque forme).
  const from = speciesById[p.species_id]?.evolves_from_species_id;
  if (isDefault && from) {
    entry.evoFrom = Number(from);
    entry.evo = evolutionOf(p.species_id);
  }
  // Le nom simple de l'espèce, quand le nom complet est plus long (« Lougaroc » pour « Lougaroc Forme Diurne »).
  if (isDefault && sp.fr && entry.fr !== sp.fr) entry.frBase = sp.fr;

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
