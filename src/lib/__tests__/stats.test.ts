import { describe, expect, it } from "vitest";
import { statColor, statTotal } from "../stats";
import { POKEMON, findBySlug } from "../pokemon";

const stats = (slug: string) => findBySlug(slug)!.stats;

describe("statistiques de base", () => {
  it("chaque Pokémon a 6 stats de base valides", () => {
    for (const p of POKEMON) {
      expect(p.stats).toHaveLength(6);
      for (const s of p.stats) expect(s).toBeGreaterThanOrEqual(1);
    }
  });

  it("Dracaufeu : les stats de base de PokéAPI", () => {
    expect(stats("charizard")).toEqual([78, 84, 78, 109, 85, 100]);
    expect(statTotal(stats("charizard"))).toBe(534);
  });

  it("Méga-Dracaufeu Y a des stats différentes de Dracaufeu, malgré les mêmes types", () => {
    expect(stats("charizard-mega-y")).not.toEqual(stats("charizard"));
    expect(statTotal(stats("charizard-mega-y"))).toBe(634);
  });

  it("Munja a 1 PV de base, Leuphorie 255 (le record)", () => {
    expect(stats("shedinja")[0]).toBe(1);
    expect(stats("blissey")[0]).toBe(255);
  });

  it("aucune stat ne dépasse 255 (la barre pleine)", () => {
    for (const p of POKEMON) for (const s of p.stats) expect(s).toBeLessThanOrEqual(255);
  });

  it("la couleur de la barre suit la valeur", () => {
    expect(statColor(10)).not.toBe(statColor(200));
    expect(statColor(60)).toBe(statColor(89));
  });
});
