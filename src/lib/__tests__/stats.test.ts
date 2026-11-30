import { describe, expect, it } from "vitest";
import { BEST, statAt, statColor, statRange, statTotal, WORST } from "../stats";
import { POKEMON, findBySlug } from "../pokemon";

const stats = (slug: string) => findBySlug(slug)!.stats;

describe("statistiques", () => {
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

  it("PV au niveau 50 : Leuphorie de 315 à 362 (valeurs connues des joueurs)", () => {
    expect(statRange(255, 0)).toEqual([315, 362]);
  });

  it("Dracaufeu au niveau 50", () => {
    const [hp, atk, def, spa, spd, spe] = stats("charizard");
    expect(statRange(hp, 0)).toEqual([138, 185]);
    expect(statRange(atk, 1)).toEqual([80, 149]);
    expect(statRange(def, 2)).toEqual([74, 143]);
    expect(statRange(spa, 3)).toEqual([102, 177]);
    expect(statRange(spd, 4)).toEqual([81, 150]);
    expect(statRange(spe, 5)).toEqual([94, 167]);
  });

  it("niveau 100 : la Vitesse max d'un Pokémon à 100 de base est 328", () => {
    expect(statAt(100, 5, 100, BEST)).toBe(328);
    expect(statAt(100, 5, 100, { iv: 31, ev: 0, nature: 1 })).toBe(236);
  });

  it("la nature ne change jamais les PV", () => {
    expect(statAt(80, 0, 50, { iv: 31, ev: 0, nature: 0.9 })).toBe(statAt(80, 0, 50, { iv: 31, ev: 0, nature: 1.1 }));
  });

  it("Munja a toujours 1 PV", () => {
    expect(stats("shedinja")[0]).toBe(1);
    expect(statRange(1, 0)).toEqual([1, 1]);
    expect(statAt(1, 0, 100, BEST)).toBe(1);
  });

  it("le minimum est toujours plus petit que le maximum", () => {
    for (const p of POKEMON) {
      p.stats.forEach((base, i) => {
        expect(statAt(base, i, 50, WORST)).toBeLessThanOrEqual(statAt(base, i, 50, BEST));
      });
    }
  });

  it("la couleur de la barre suit la valeur", () => {
    expect(statColor(10)).not.toBe(statColor(200));
    expect(statColor(60)).toBe(statColor(89));
  });
});
