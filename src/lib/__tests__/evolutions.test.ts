import { describe, expect, it } from "vitest";
import { evolutionTree, evoName, type EvoNode } from "../evolutions";
import { POKEMON, findBySlug } from "../pokemon";

/** L'arbre en texte, pour comparer facilement : « Bulbizarre > Herbizarre (Niv. 16) > … ». */
const names = (n: EvoNode): string[] => [evoName(n.pokemon), ...n.children.flatMap(names)];
const how = (n: EvoNode, name: string): string | undefined =>
  evoName(n.pokemon) === name ? n.how : n.children.map((c) => how(c, name)).find(Boolean);

describe("arbre des évolutions", () => {
  it("Florizarre : la famille part de Bulbizarre", () => {
    const tree = evolutionTree(3)!;
    expect(names(tree)).toEqual(["Bulbizarre", "Herbizarre", "Florizarre"]);
    expect(tree.how).toBeUndefined();
    expect(how(tree, "Herbizarre")).toBe("Niv. 16");
    expect(how(tree, "Florizarre")).toBe("Niv. 32");
  });

  it("le même arbre, quel que soit le membre de la famille", () => {
    expect(names(evolutionTree(1)!)).toEqual(names(evolutionTree(2)!));
  });

  it("Évoli : 8 évolutions, chacune avec sa condition", () => {
    const tree = evolutionTree(133)!;
    expect(tree.children).toHaveLength(8);
    expect(how(tree, "Pyroli")).toBe("Pierre Feu");
    expect(how(tree, "Noctali")).toBe("Bonheur, Nuit");
    expect(how(tree, "Nymphali")).toBe("Capacité Fée, Bonheur");
  });

  it("les échanges et les cas particuliers", () => {
    expect(how(evolutionTree(65)!, "Alakazam")).toBe("Échange");
    expect(how(evolutionTree(208)!, "Steelix")).toBe("Échange (tient Peau Métal)");
    expect(how(evolutionTree(678)!, "Mistigrix")).toBe("Niv. 25"); // mâles et femelles évoluent tous les deux
    expect(how(evolutionTree(863)!, "Berserkatt")).toBe("Niv. 28, forme de Galar");
  });

  it("un Pokémon sans famille n'a pas d'arbre", () => {
    expect(evolutionTree(128)).toBeNull(); // Tauros
    expect(evolutionTree(150)).toBeNull(); // Mewtwo
  });

  it("les données : chaque évolution a une condition lisible", () => {
    for (const p of POKEMON.filter((p) => p.evoFrom)) {
      expect(p.evo, p.slug).toBeTruthy();
      expect(p.evo, p.slug).not.toMatch(/undefined/);
    }
  });

  it("nom court : Lougaroc plutôt que Lougaroc Forme Diurne", () => {
    expect(evoName(findBySlug("lycanroc-midday")!)).toBe("Lougaroc");
    expect(evoName(findBySlug("bulbasaur")!)).toBe("Bulbizarre");
  });
});
