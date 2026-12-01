/**
 * Les Pokémon dont le type change selon l'objet qu'ils tiennent.
 * Les données de PokéAPI ne donnent que leur type de base (Normal) : on ajoute l'info à la main.
 */
interface TypeItem {
  /** Le nom de l'objet : « Plaque », « ROM ». */
  item: string;
  /** Le nom à afficher (PokéAPI dit « Arceus Normal », faux dès qu'on choisit un autre type). */
  name: string;
}

const TYPE_ITEMS: Record<number, TypeItem> = {
  493: { item: "Plaque", name: "Arceus" },  // Plaque Flamme → Feu, Plaque Hydro → Eau…
  773: { item: "ROM", name: "Silvallié" },  // ROM Feu → Feu, ROM Eau → Eau…
};

/** L'objet qui change le type de ce Pokémon, ou undefined s'il n'y en a pas. */
export function typeItem(dex: number): TypeItem | undefined {
  return TYPE_ITEMS[dex];
}
