import { useState } from "react";
import { dexLabel, type Pokemon } from "../lib/pokemon";
import { TYPE_INFO, type TypeId } from "../lib/types";
import { typeItem } from "../lib/heldItem";
import { cssVars } from "../lib/css";
import { formGroups, groupIndexOf } from "../lib/forms";
import { FormTabs } from "./FormTabs";
import { HeldTypePicker } from "./HeldTypePicker";
import { Showcase } from "./Showcase";
import { StatsPanel } from "./StatsPanel";
import { EvolutionPanel } from "./EvolutionPanel";
import { TypeChip } from "./TypeChip";

interface Props {
  pokemon: Pokemon;
  /** Appelée quand on clique sur un onglet de forme. */
  onChangeForm: (p: Pokemon) => void;
  /** Appelée quand on clique sur un Pokémon de la famille (bloc Évolutions). */
  onSelect: (p: Pokemon) => void;
}

/** La fiche d'un Pokémon : identité, onglets des formes, cartes et faiblesses. */
export function PokemonView({ pokemon, onChangeForm, onSelect }: Props) {
  const groups = formGroups(pokemon.dex);
  const active = groupIndexOf(groups, pokemon);
  // On affiche toujours la 1re forme de l'onglet (ex : « Méga-Dracaufeu Y » → onglet « Dracaufeu »).
  const base = groups[active].members[0];

  // Arceus, Silvallié : le type choisi avec le sélecteur. On retient aussi le n° du Pokémon,
  // pour revenir à Normal quand on passe d'Arceus à Silvallié.
  const itemInfo = typeItem(base.dex);
  const [held, setHeld] = useState<{ dex: number; type: TypeId } | null>(null);
  const heldType = itemInfo && held?.dex === base.dex ? held.type : null;
  // Le Pokémon tel qu'on l'affiche : avec le nom simple (« Arceus ») et le type de l'objet choisi.
  const shown = itemInfo ? { ...base, fr: itemInfo.name, types: heldType ? [heldType] : base.types } : base;
  // Les lignes du panneau prennent la couleur du type choisi.
  const glow = heldType ? cssVars({ "--glow": TYPE_INFO[heldType].color, "--glow-2": TYPE_INFO[heldType].color }) : undefined;

  return (
    // Une colonne sur téléphone ; sur PC, deux colonnes (carte à gauche, le reste à droite) : voir wide.css
    <div className="pokemon" style={glow}>
      <section className="identity">
        <div>
          <span className="dex">{dexLabel(shown.dex)}</span>
          <h1>{shown.fr}</h1>
        </div>
        <div className="types">
          {shown.types.map((t) => <TypeChip key={t} type={t} size="lg" />)}
        </div>
      </section>

      {itemInfo && (
        <HeldTypePicker item={itemInfo.item} value={shown.types[0]} onChange={(type) => setHeld({ dex: base.dex, type })} />
      )}

      {/* Les onglets, ou au moins la phrase « Comprend aussi… » quand des formes sont regroupées (Keldeo) */}
      {(groups.length > 1 || groups[active].members.length > 1) && (
        <FormTabs groups={groups} active={active} onChange={(i) => onChangeForm(groups[i].members[0])} />
      )}

      <Showcase key={shown.id} pokemon={shown} groups={groups} groupIndex={active} />

      <StatsPanel pokemon={shown} />

      <EvolutionPanel pokemon={shown} onSelect={onSelect} />
    </div>
  );
}
