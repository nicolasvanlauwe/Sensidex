import { describe, expect, it } from "vitest";
import { search, normalize } from "../search";

const first = (q: string) => search(q)[0]?.slug;
const names = (q: string, n = 5) => search(q, n).map((p) => p.fr);

describe("normalize", () => {
  it("retire accents, ponctuation et casse", () => {
    expect(normalize("Méga-Dracaufeu X")).toBe("mega dracaufeu x");
    expect(normalize("Raichu d’Alola")).toBe("raichu d alola");
    expect(normalize("Nidoran♀")).toBe("nidoran f");
  });
});

describe("search", () => {
  it("trouve par nom français, anglais, préfixe", () => {
    expect(first("pikachu")).toBe("pikachu");
    expect(first("pika")).toBe("pikachu");
    expect(first("Dracaufeu")).toBe("charizard");
    expect(first("charizard")).toBe("charizard");
    expect(first("carcha")).toBe("garchomp");
    expect(first("électhor")).toBe("zapdos");
    expect(first("electhor")).toBe("zapdos");
  });

  it("met la forme de base avant les formes alternatives", () => {
    expect(names("dracaufeu", 3)).toEqual(["Dracaufeu", "Méga-Dracaufeu X", "Méga-Dracaufeu Y"]);
  });

  it("gère les mots dans le désordre et les formes", () => {
    expect(first("mega dracaufeu y")).toBe("charizard-mega-y");
    expect(first("dracaufeu mega x")).toBe("charizard-mega-x");
    expect(first("raichu alola")).toBe("raichu-alola");
    expect(first("motisma lav")).toBe("rotom-wash");
  });

  it("tolère les fautes de frappe", () => {
    expect(first("pikatchu")).toBe("pikachu");
    expect(first("pikahcu")).toBe("pikachu");
    expect(first("dracofeu")).toBe("charizard");
    expect(first("lucraio")).toBe("lucario");
  });

  it("ignore espaces et points dans les noms composés", () => {
    expect(first("mr mime")).toBe("mr-mime");
    expect(first("m. mime")).toBe("mr-mime");
    expect(first("mmime")).toBe("mr-mime");
  });

  it("cherche par numéro de Pokédex", () => {
    expect(first("25")).toBe("pikachu");
    expect(first("#6")).toBe("charizard");
    expect(first("#0445")).toBe("garchomp");
  });

  it("renvoie une liste vide pour une saisie vide ou absurde", () => {
    expect(search("   ")).toEqual([]);
    expect(search("zzzzzzzz")).toEqual([]);
  });
});
