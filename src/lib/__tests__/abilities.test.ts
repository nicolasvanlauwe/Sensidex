import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ABILITIES, abilityChanges, defenseMap, groupByMultiplier, type AbilityId } from "../abilities";
import { POKEMON, findBySlug } from "../pokemon";

describe("liste des talents", () => {
  it("tous les talents de pokemon.json sont connus", () => {
    for (const p of POKEMON) {
      for (const a of p.abilities ?? []) expect(ABILITIES[a.id], `${p.slug} : ${a.id}`).toBeDefined();
    }
  });

  it("le script de données garde exactement les mêmes talents", () => {
    const script = readFileSync("scripts/build-data.mjs", "utf8");
    const list = /USEFUL_ABILITIES = new Set\(\[([\s\S]*?)\]\)/.exec(script)![1];
    const ids = [...list.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]).sort();
    expect(ids).toEqual(Object.keys(ABILITIES).sort());
  });
});

describe("effet des talents", () => {
  it("Lévitation : immunisé au Sol", () => {
    // Motisma Lavage (Électrik/Eau) : Sol ×2 normalement, ×0 avec Lévitation
    expect(defenseMap(["electric", "water"]).ground).toBe(2);
    expect(defenseMap(["electric", "water"], "levitate").ground).toBe(0);
  });

  it("Peau Sèche : immunisé à l'Eau, mais Feu ×1,25", () => {
    const m = defenseMap(["poison", "fighting"], "dry-skin"); // Coatox
    expect(m.water).toBe(0);
    expect(m.fire).toBe(1.25);
  });

  it("Garde Mystik : seuls les types super efficaces touchent Munja", () => {
    const m = defenseMap(["bug", "ghost"], "wonder-guard");
    const touching = Object.entries(m).filter(([, v]) => v > 0).map(([t]) => t).sort();
    expect(touching).toEqual(["dark", "fire", "flying", "ghost", "rock"]);
  });

  it("Prisme-Armure : les super efficaces font 25 % de moins", () => {
    const m = defenseMap(["psychic", "steel"], "prism-armor"); // Necrozma Crinière du Couchant
    expect(m.fire).toBe(1.5);
    expect(m.psychic).toBe(0.25); // une résistance n'est pas touchée
  });
});

describe("talents des légendaires (Primo, Méga-Rayquaza, Terapagos)", () => {
  it("Mer Primaire : Primo-Kyogre ne craint plus le Feu", () => {
    expect(defenseMap(["water"], "primordial-sea").fire).toBe(0);
  });

  it("Terre Finale : Primo-Groudon passe de ×4 à ×0 contre l'Eau", () => {
    expect(defenseMap(["ground", "fire"]).water).toBe(4);
    expect(defenseMap(["ground", "fire"], "desolate-land").water).toBe(0);
  });

  it("Courant Delta : seules les faiblesses du type Vol disparaissent", () => {
    const m = defenseMap(["dragon", "flying"], "delta-stream"); // Méga-Rayquaza
    expect(m.ice).toBe(2);        // ×4 → ×2 : la faiblesse du type Dragon reste
    expect(m.rock).toBe(1);       // ×2 → ×1
    expect(m.electric).toBe(0.5); // ×2 → ×½ : le type Dragon résiste à l'Électrik
    expect(m.dragon).toBe(2);     // faiblesse du Dragon : pas touchée
    expect(m.fairy).toBe(2);
    expect(m.ground).toBe(0);     // l'immunité reste
  });

  it("Carapace Téra : tout fait ×½, sauf ce qui ne le touchait pas", () => {
    const m = defenseMap(["normal"], "tera-shell"); // Terapagos
    expect(m.fighting).toBe(0.5);
    expect(m.fire).toBe(0.5);
    expect(m.ghost).toBe(0);
  });

  it("Carapace Téra est sous condition : jamais appliquée d'office", () => {
    expect(ABILITIES["tera-shell"].condition).toBeDefined();
    expect(findBySlug("terapagos-terastal")!.abilities).toEqual([{ id: "tera-shell", only: 1 }]);
  });

  it("les données : chaque Primo et Méga-Rayquaza ont leur talent", () => {
    expect(findBySlug("kyogre-primal")!.abilities).toEqual([{ id: "primordial-sea", only: 1 }]);
    expect(findBySlug("groudon-primal")!.abilities).toEqual([{ id: "desolate-land", only: 1 }]);
    expect(findBySlug("rayquaza-mega")!.abilities).toEqual([{ id: "delta-stream", only: 1 }]);
  });
});

describe("regroupement et changements", () => {
  it("regroupe du plus dangereux au moins dangereux", () => {
    const groups = groupByMultiplier(defenseMap(["fire", "flying"]));
    expect(groups.map((g) => g.m)).toEqual([4, 2, 1, 0.5, 0.25, 0]);
    expect(groups[0].types).toEqual(["rock"]);
  });

  it("décrit ce que change un talent", () => {
    expect(abilityChanges(["bug", "steel"], "flash-fire" as AbilityId)).toEqual([
      { from: 4, to: 0, types: ["fire"] },
    ]);
  });

  it("les données : Motisma Lavage a Lévitation comme seul talent", () => {
    expect(findBySlug("rotom-wash")!.abilities).toEqual([{ id: "levitate", only: 1 }]);
  });
});
