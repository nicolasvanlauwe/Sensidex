import type { KeyboardEvent } from "react";
import { shortLabel, typeChange, type FormGroup } from "../lib/forms";
import { TYPE_INFO, type TypeId } from "../lib/types";
import { ABILITIES, alwaysActive } from "../lib/abilities";

interface Props {
  groups: FormGroup[];
  active: number;
  onChange: (index: number) => void;
}

const names = (types: TypeId[]) => types.map((t) => TYPE_INFO[t].fr).join(" et ");

/** « que Dracaufeu » mais « qu'Alakazam » : devant une voyelle, on élide. */
const que = (name: string) => (/^[aeiouyàâéèêëîïôûü]/i.test(name) ? `qu’${name}` : `que ${name}`);

/** Les onglets des formes, et la petite phrase qui explique ce qui change. */
export function FormTabs({ groups, active, onChange }: Props) {
  const base = groups[0].members[0];
  const group = groups[active];

  // La phrase sous les onglets.
  const notes: string[] = [];
  if (active > 0) {
    const { lost, gained } = typeChange(groups[0].types, group.types);
    const same = group.types.length > 1 ? "Mêmes types" : "Même type";
    // Un nouveau talent toujours actif (Méga-Rayquaza, Primo-Kyogre…) change aussi les faiblesses.
    const ability = alwaysActive(group.members[0].abilities);
    const newAbility = ability && ability.id !== alwaysActive(base.abilities)?.id ? ABILITIES[ability.id].fr : null;

    if (lost.length && gained.length) notes.push(`Les types changent : ${names(lost)} devient ${names(gained)}.`);
    else if (gained.length) notes.push(`Gagne le type ${names(gained)}.`);
    else if (lost.length) notes.push(`Perd le type ${names(lost)}.`);
    else if (newAbility) notes.push(`${same} ${que(base.fr)}, mais son talent ${newAbility} change ses faiblesses.`);
    // Mêmes types (Méga-Alakazam reste Psy) : on le dit clairement, sinon on se demande ce qui change.
    else notes.push(`${same} ${que(base.fr)} : les faiblesses ne changent pas, seules les stats changent.`);

    // Le type change ET un talent arrive (Primo-Groudon) : on le précise après.
    if (newAbility && (lost.length || gained.length)) notes.push(`Son talent ${newAbility} change aussi ses faiblesses.`);
  }
  const others = group.members.slice(1).map((p) => p.fr);
  if (others.length) {
    notes.push(`Comprend aussi ${others.join(", ")}, ${others.length > 1 ? "identiques" : "identique"} en combat (mêmes types et mêmes stats).`);
  }

  // Au clavier, comme de vrais onglets : les flèches ← → passent à l'onglet voisin (et Début/Fin aux extrémités).
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const last = groups.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1) :
      e.key === "ArrowLeft" ? (active === 0 ? last : active - 1) :
      e.key === "Home" ? 0 :
      e.key === "End" ? last :
      null;
    if (next === null) return; // une autre touche : on ne fait rien
    e.preventDefault();
    onChange(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <section className="forms" aria-label="Formes">
      {groups.length > 1 && (
        <div className="forms-tabs" role="tablist" aria-label="Formes" onKeyDown={onKeyDown}>
          {groups.map((g, i) => (
            <button
              key={g.members[0].id}
              role="tab"
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1} // Tab entre dans la liste sur l'onglet actif, les flèches font le reste
              onClick={() => onChange(i)}
            >
              {i === 0 ? base.fr : shortLabel(g.members[0], base)}
            </button>
          ))}
        </div>
      )}
      {notes.length > 0 && <p className="forms-note">{notes.join(" ")}</p>}
    </section>
  );
}
