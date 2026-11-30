import { describe, expect, it } from "vitest";
import { cardForGroup, groupIndexForCard, type Card, isDisplayable } from "../cards";
import { formGroups } from "../forms";

describe("ranger les cartes dans le bon onglet", () => {
  const dracaufeu = formGroups(6); // 0 = Dracaufeu, 1 = Méga X, 2 = Méga Y

  it("Dracaufeu", () => {
    expect(groupIndexForCard("Dracaufeu ex", dracaufeu)).toBe(0);
    expect(groupIndexForCard("Dracaufeu VMAX", dracaufeu)).toBe(0);
    expect(groupIndexForCard("Dracaufeu de Blaine", dracaufeu)).toBe(0);
    expect(groupIndexForCard("Méga-Dracaufeu X-ex", dracaufeu)).toBe(1);
    expect(groupIndexForCard("Méga-Dracaufeu Y-ex", dracaufeu)).toBe(2);
  });

  it("les cartes « M-… EX » de l'époque XY sont des Méga", () => {
    expect(groupIndexForCard("M-Alakazam EX", formGroups(65))).toBe(1);
    // Méga-Dracaufeu X ou Y ? Le nom ne le dit pas : on écarte la carte plutôt que de se tromper.
    expect(groupIndexForCard("M-Dracaufeu-EX", dracaufeu)).toBe(-1);
  });

  it("M. Mime n'est pas une Méga !", () => {
    expect(groupIndexForCard("M. Mime", formGroups(122))).toBe(0);
  });

  it("Goupix : les deux sortes d'apostrophes", () => {
    const goupix = formGroups(37);
    expect(groupIndexForCard("Goupix", goupix)).toBe(0);
    expect(groupIndexForCard("Goupix d’Alola", goupix)).toBe(1);
    expect(groupIndexForCard("Goupix d'Alola VSTAR", goupix)).toBe(1);
  });

  it("Motisma : chaque appareil dans son onglet", () => {
    const motisma = formGroups(479);
    const lavage = motisma.findIndex((g) => g.members[0].slug === "rotom-wash");
    expect(groupIndexForCard("Motisma Lavage", motisma)).toBe(lavage);
    expect(groupIndexForCard("Motisma Lavage Niv. 46", motisma)).toBe(lavage);
    expect(groupIndexForCard("Motisma-ex", motisma)).toBe(0);
  });

  it("écarte une forme qu'on ne sait pas placer", () => {
    // Nos données disent « Tauros de Paldéa Race Combative », la carte dit juste « Tauros de Paldea ».
    expect(groupIndexForCard("Tauros de Paldea", formGroups(128))).toBe(-1);
  });

  it("« Méga » doit être un mot entier", () => {
    expect(groupIndexForCard("Méganium", formGroups(154))).toBe(0);
  });
});

describe("la carte d'un onglet", () => {
  const cards: Card[] = [
    { id: "a", name: "Dracaufeu ex", image: "img-a" },
    { id: "b", name: "Méga-Dracaufeu X-ex", image: "img-b" },
    { id: "c", name: "Dracaufeu VMAX", image: "img-c" },
  ];

  it("prend la première carte qui correspond à l'onglet", () => {
    expect(cardForGroup(cards, formGroups(6), 0)?.id).toBe("a");
    expect(cardForGroup(cards, formGroups(6), 1)?.id).toBe("b");
  });

  it("renvoie null quand aucune carte ne correspond", () => {
    expect(cardForGroup(cards.slice(0, 1), formGroups(6), 1)).toBeNull();
  });
});

describe("cartes affichables", () => {
  const base = "https://assets.tcgdex.net/fr";
  it("garde une carte normale", () => {
    expect(isDisplayable({ id: "base1-43", name: "Abra", image: `${base}/base/base1/43` })).toBe(true);
  });
  it("écarte une carte sans image", () => {
    expect(isDisplayable({ id: "dp2-69", name: "Abra" })).toBe(false);
  });
  it("écarte la série e-Card, dont les scans sont décalés", () => {
    expect(isDisplayable({ id: "ecard1-93", name: "Abra", image: `${base}/ecard/ecard1/93` })).toBe(false);
  });
});
