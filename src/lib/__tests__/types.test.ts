import { describe, expect, it } from "vitest";
import { defenseProfile, effectiveness, TYPES } from "../types";
import { POKEMON } from "../pokemon";

describe("table des types", () => {
  it("contient les cas classiques", () => {
    expect(effectiveness("water", "fire")).toBe(2);
    expect(effectiveness("electric", "ground")).toBe(0);
    expect(effectiveness("dragon", "fairy")).toBe(0);
    expect(effectiveness("fire", "fire")).toBe(0.5);
    expect(effectiveness("normal", "normal")).toBe(1);
  });

  it("chaque type a exactement 18 entrées réparties dans le profil", () => {
    for (const t of TYPES) {
      const g = defenseProfile([t]);
      expect(Object.values(g).flat()).toHaveLength(18);
    }
  });
});

describe("profil défensif", () => {
  it("Bulbizarre (Plante/Poison)", () => {
    const g = defenseProfile(["grass", "poison"]);
    expect(g[2].sort()).toEqual(["fire", "flying", "ice", "psychic"].sort());
    expect(g[0.25].sort()).toEqual(["grass"]);
    expect(g[0.5].sort()).toEqual(["electric", "fairy", "fighting", "water"].sort());
  });

  it("Cizayox (Insecte/Acier) : faiblesse ×4 au Feu, immunité Poison", () => {
    const g = defenseProfile(["bug", "steel"]);
    expect(g[4]).toEqual(["fire"]);
    expect(g[0]).toEqual(["poison"]);
  });

  it("Ténéfix (Ténèbres/Spectre) : faiblesse unique Fée", () => {
    const g = defenseProfile(["dark", "ghost"]);
    expect(g[2]).toEqual(["fairy"]);
    expect(g[0].sort()).toEqual(["fighting", "normal", "psychic"].sort());
  });
});

describe("données", () => {
  it("couvre les 1025 espèces avec des types valides", () => {
    expect(new Set(POKEMON.map((p) => p.dex)).size).toBe(1025);
    for (const p of POKEMON) {
      expect(p.types.length).toBeGreaterThanOrEqual(1);
      expect(p.types.length).toBeLessThanOrEqual(2);
      for (const t of p.types) expect(TYPES).toContain(t);
      expect(p.fr).toBeTruthy();
    }
  });

  it("a des slugs uniques", () => {
    expect(new Set(POKEMON.map((p) => p.slug)).size).toBe(POKEMON.length);
  });
});
