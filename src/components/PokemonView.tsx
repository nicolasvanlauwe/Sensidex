import { dexLabel, type Pokemon } from "../lib/pokemon";
import { formGroups, groupIndexOf } from "../lib/forms";
import { FormTabs } from "./FormTabs";
import { Showcase } from "./Showcase";
import { StatsPanel } from "./StatsPanel";
import { TypeChip } from "./TypeChip";

interface Props {
  pokemon: Pokemon;
  /** Appelée quand on clique sur un onglet de forme. */
  onChangeForm: (p: Pokemon) => void;
}

/** La fiche d'un Pokémon : identité, onglets des formes, cartes et faiblesses. */
export function PokemonView({ pokemon, onChangeForm }: Props) {
  const groups = formGroups(pokemon.dex);
  const active = groupIndexOf(groups, pokemon);
  // On affiche toujours la 1re forme de l'onglet (ex : « Méga-Dracaufeu Y » → onglet « Dracaufeu »).
  const shown = groups[active].members[0];

  return (
    // Une colonne sur téléphone ; sur PC, deux colonnes (carte à gauche, le reste à droite) : voir wide.css
    <div className="pokemon">
      <section className="identity">
        <div>
          <span className="dex">{dexLabel(shown.dex)}</span>
          <h1>{shown.fr}</h1>
        </div>
        <div className="types">
          {shown.types.map((t) => <TypeChip key={t} type={t} size="lg" />)}
        </div>
      </section>

      {/* Les onglets, ou au moins la phrase « Comprend aussi… » quand des formes sont regroupées (Keldeo) */}
      {(groups.length > 1 || groups[active].members.length > 1) && (
        <FormTabs groups={groups} active={active} onChange={(i) => onChangeForm(groups[i].members[0])} />
      )}

      <Showcase key={shown.id} pokemon={shown} groups={groups} groupIndex={active} />

      <StatsPanel pokemon={shown} />
    </div>
  );
}
