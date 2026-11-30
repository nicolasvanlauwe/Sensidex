import { describe, expect, it } from "vitest";
import { formGroups, groupIndexOf, shortLabel, tabLeader, typeChange } from "../forms";
import { findBySlug } from "../pokemon";

const slugs = (dex: number) => formGroups(dex).map((g) => g.members.map((p) => p.slug));

describe("regroupement des formes (mêmes types et mêmes stats)", () => {
  it("Pikachu n'a qu'un seul onglet", () => {
    expect(formGroups(25)).toHaveLength(1);
  });

  it("Dracaufeu : chaque Méga a son onglet (Méga Y garde les types, mais pas les stats)", () => {
    expect(slugs(6)).toEqual([["charizard"], ["charizard-mega-x"], ["charizard-mega-y"]]);
  });

  it("Alakazam : Méga-Alakazam a son onglet, même s'il reste de type Psy", () => {
    expect(slugs(65)).toEqual([["alakazam"], ["alakazam-mega"]]);
  });

  it("des formes identiques en combat (mêmes types, mêmes stats) restent ensemble", () => {
    expect(slugs(647)).toEqual([["keldeo-ordinary", "keldeo-resolute"]]);
    expect(slugs(877)).toEqual([["morpeko-full-belly", "morpeko-hangry"]]);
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
    expect(groupIndexOf(groups, findBySlug("charizard")!)).toBe(0);
    expect(groupIndexOf(groups, findBySlug("charizard-mega-x")!)).toBe(1);
    expect(groupIndexOf(groups, findBySlug("charizard-mega-y")!)).toBe(2);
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
  it("une forme regroupée est représentée par la 1re de son onglet, les autres par elles-mêmes", () => {
    expect(tabLeader(findBySlug("keldeo-resolute")!).slug).toBe("keldeo-ordinary");
    expect(tabLeader(findBySlug("charizard-mega-y")!).slug).toBe("charizard-mega-y");
    expect(tabLeader(findBySlug("pikachu")!).slug).toBe("pikachu");
  });
});
