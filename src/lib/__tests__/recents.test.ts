import { describe, expect, it } from "vitest";
import { MAX_RECENTS, addRecent, parseRecents, serializeRecents } from "../recents";
import { findBySlug } from "../pokemon";

const poke = (slug: string) => findBySlug(slug)!;
const slugs = (list: { slug: string }[]) => list.map((p) => p.slug);

describe("recherches récentes", () => {
  it("ajoute en tête de liste", () => {
    const list = addRecent([poke("pikachu")], poke("eevee"));
    expect(slugs(list)).toEqual(["eevee", "pikachu"]);
  });

  it("un Pokémon déjà présent remonte en tête, sans doublon", () => {
    const list = addRecent([poke("eevee"), poke("pikachu"), poke("mew")], poke("pikachu"));
    expect(slugs(list)).toEqual(["pikachu", "eevee", "mew"]);
  });

  it("une autre forme remplace l'ancienne (même numéro de Pokédex)", () => {
    const list = addRecent([poke("charizard"), poke("pikachu")], poke("charizard-mega-x"));
    expect(slugs(list)).toEqual(["charizard-mega-x", "pikachu"]);
  });

  it(`garde au plus ${MAX_RECENTS} Pokémon, le plus ancien sort`, () => {
    let list = [poke("bulbasaur")];
    for (const s of ["ivysaur", "venusaur", "charmander", "charmeleon", "charizard", "squirtle"]) {
      list = addRecent(list, poke(s));
    }
    expect(list).toHaveLength(MAX_RECENTS);
    expect(slugs(list)[0]).toBe("squirtle");
    expect(slugs(list)).not.toContain("bulbasaur");
  });

  it("aller-retour : ranger puis relire donne la même liste", () => {
    const list = [poke("pikachu"), poke("charizard-mega-x")];
    expect(serializeRecents(list)).toBe('["pikachu","charizard-mega-x"]');
    expect(parseRecents(serializeRecents(list))).toEqual(list);
  });

  it("ne plante pas sur un texte absent, abîmé ou bizarre", () => {
    expect(parseRecents(null)).toEqual([]);
    expect(parseRecents("pas du json")).toEqual([]);
    expect(parseRecents('{"a":1}')).toEqual([]);
    expect(slugs(parseRecents('["pikachu", 42, "pikachouille"]'))).toEqual(["pikachu"]);
  });
});
