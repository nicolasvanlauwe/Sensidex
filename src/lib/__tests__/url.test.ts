import { describe, expect, it } from "vitest";
import { pathFor, pokemonFromPath, toUrlSlug, urlSlug } from "../url";
import { POKEMON, findBySlug } from "../pokemon";

const poke = (slug: string) => findBySlug(slug)!;

describe("adresses des Pokémon", () => {
  it("transforme les noms français en adresses lisibles", () => {
    expect(toUrlSlug("Dracaufeu")).toBe("dracaufeu");
    expect(toUrlSlug("Méga-Dracaufeu X")).toBe("mega-dracaufeu-x");
    expect(toUrlSlug("Goupix d’Alola")).toBe("goupix-d-alola");
    expect(toUrlSlug("Nidoran♀")).toBe("nidoran-f");
    expect(toUrlSlug("Nidoran♂")).toBe("nidoran-m");
    expect(toUrlSlug("Type:0")).toBe("type-0");
    expect(toUrlSlug("Zygarde Forme 50 %")).toBe("zygarde-forme-50");
  });

  it("chaque Pokémon a une adresse unique", () => {
    const all = POKEMON.map(urlSlug);
    expect(new Set(all).size).toBe(POKEMON.length);
  });

  it("chaque adresse ramène au bon Pokémon (aller-retour)", () => {
    for (const p of POKEMON) expect(pokemonFromPath(pathFor(p))).toBe(p);
  });

  it("l'accueil, c'est « / »", () => {
    expect(pathFor(null)).toBe("/");
    expect(pokemonFromPath("/")).toBeNull();
    expect(pokemonFromPath("")).toBeNull();
  });

  it("tolère les majuscules, les accents, le / final et les noms anglais", () => {
    const evoli = poke("eevee");
    expect(pokemonFromPath("/Evoli")).toBe(evoli);
    expect(pokemonFromPath("/évoli/")).toBe(evoli);
    expect(pokemonFromPath("/%C3%89voli")).toBe(evoli);
    expect(pokemonFromPath("/eevee")).toBe(evoli);
  });

  it("une adresse inconnue ou mal formée ne donne rien", () => {
    expect(pokemonFromPath("/pikachouille")).toBeUndefined();
    expect(pokemonFromPath("/%E0%A4%A")).toBeUndefined();
  });
});
