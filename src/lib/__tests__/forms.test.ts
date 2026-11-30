import { describe, expect, it } from "vitest";
import { formGroups, groupIndexOf, shortLabel, tabLeader, typeChange } from "../forms";
import { findBySlug } from "../pokemon";

const slugs = (dex: number) => formGroups(dex).map((g) => g.members.map((p) => p.slug));

describe("regroupement des formes par types", () => {
  it("Pikachu n'a qu'un seul onglet", () => {
    expect(formGroups(25)).toHaveLength(1);
  });

  it("Dracaufeu : Méga Y rejoint la forme de base, Méga X a son propre onglet", () => {
    expect(slugs(6)).toEqual([
      ["charizard", "charizard-mega-y"],
      ["charizard-mega-x"],
    ]);
  });

  it("Motisma : 6 combinaisons de types, donc 6 onglets", () => {
    expect(formGroups(479)).toHaveLength(6);
  });

  it("la forme de base est toujours dans le premier onglet", () => {
    for (const dex of [6, 37, 128, 479, 555]) {
      expect(formGroups(dex)[0].members[0].alt).toBeUndefined();
    }
  });

  it("retrouve l'onglet d'une forme", () => {
    const groups = formGroups(6);
    expect(groupIndexOf(groups, findBySlug("charizard-mega-y")!)).toBe(0);
    expect(groupIndexOf(groups, findBySlug("charizard-mega-x")!)).toBe(1);
  });
});

describe("nom court des onglets", () => {
  const label = (form: string, base: string) => shortLabel(findBySlug(form)!, findBySlug(base)!);

  it("retire le nom de base", () => {
    expect(label("charizard", "charizard")).toBe("Dracaufeu");
    expect(label("charizard-mega-x", "charizard")).toBe("Méga X");
    expect(label("vulpix-alola", "vulpix")).toBe("Alola");
    expect(label("rotom-wash", "rotom")).toBe("Lavage");
    expect(label("darmanitan-galar-zen", "darmanitan-standard")).toBe("Galar Transe");
    expect(label("tauros-paldea-blaze-breed", "tauros")).toBe("Paldéa Race Flamboyante");
  });
});

describe("changement de types", () => {
  it("Méga-Dracaufeu X : perd Vol, gagne Dragon", () => {
    expect(typeChange(["fire", "flying"], ["fire", "dragon"])).toEqual({ lost: ["flying"], gained: ["dragon"] });
  });

  it("Goupix d'Alola : Feu devient Glace", () => {
    expect(typeChange(["fire"], ["ice"])).toEqual({ lost: ["fire"], gained: ["ice"] });
  });
});

describe("forme qui représente l'onglet", () => {
  it("Méga-Dracaufeu Y est représenté par Dracaufeu, Méga-Dracaufeu X par lui-même", () => {
    expect(tabLeader(findBySlug("charizard-mega-y")!).slug).toBe("charizard");
    expect(tabLeader(findBySlug("charizard-mega-x")!).slug).toBe("charizard-mega-x");
    expect(tabLeader(findBySlug("pikachu")!).slug).toBe("pikachu");
  });
});
