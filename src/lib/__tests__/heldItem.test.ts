import { describe, expect, it } from "vitest";
import { typeItem } from "../heldItem";

describe("type selon l'objet tenu", () => {
  it("Arceus : la Plaque, Silvallié : la ROM", () => {
    expect(typeItem(493)).toEqual({ item: "Plaque", name: "Arceus" });
    expect(typeItem(773)).toEqual({ item: "ROM", name: "Silvallié" });
  });

  it("les autres Pokémon n'ont rien", () => {
    expect(typeItem(6)).toBeUndefined(); // Dracaufeu
  });
});
