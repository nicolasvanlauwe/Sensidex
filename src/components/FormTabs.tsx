import { shortLabel, typeChange, type FormGroup } from "../lib/forms";
import { TYPE_INFO, type TypeId } from "../lib/types";

interface Props {
  groups: FormGroup[];
  active: number;
  onChange: (index: number) => void;
}

const names = (types: TypeId[]) => types.map((t) => TYPE_INFO[t].fr).join(" et ");

/** Les onglets des formes, et la petite phrase qui explique ce qui change. */
export function FormTabs({ groups, active, onChange }: Props) {
  const base = groups[0].members[0];
  const group = groups[active];

  // La phrase sous les onglets.
  const notes: string[] = [];
  if (active > 0) {
    const { lost, gained } = typeChange(groups[0].types, group.types);
    if (lost.length && gained.length) notes.push(`Les types changent : ${names(lost)} devient ${names(gained)}.`);
    else if (gained.length) notes.push(`Gagne le type ${names(gained)}.`);
    else if (lost.length) notes.push(`Perd le type ${names(lost)}.`);
  }
  const others = group.members.slice(1).map((p) => p.fr);
  if (others.length) {
    notes.push(`Comprend aussi ${others.join(", ")}, ${others.length > 1 ? "qui gardent" : "qui garde"} les mêmes types.`);
  }

  return (
    <section className="forms" aria-label="Formes">
      <div className="forms-tabs" role="tablist">
        {groups.map((g, i) => (
          <button
            key={g.members[0].id}
            role="tab"
            aria-selected={i === active}
            onClick={() => onChange(i)}
          >
            {i === 0 ? base.fr : shortLabel(g.members[0], base)}
          </button>
        ))}
      </div>
      {notes.length > 0 && <p className="forms-note">{notes.join(" ")}</p>}
    </section>
  );
}
