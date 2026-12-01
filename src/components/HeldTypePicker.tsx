import { TYPES, type TypeId } from "../lib/types";
import { TypeChip } from "./TypeChip";

interface Props {
  /** Le nom de l'objet : « Plaque » pour Arceus, « ROM » pour Silvallié. */
  item: string;
  value: TypeId;
  onChange: (t: TypeId) => void;
}

/** Pour Arceus et Silvallié : une pastille par type, pour choisir l'objet tenu. */
export function HeldTypePicker({ item, value, onChange }: Props) {
  return (
    <section className="held-type" aria-label={`Type selon la ${item} tenue`}>
      <p className="forms-note">Son type dépend de la {item} qu'il tient. Choisis-en un :</p>
      <div className="held-type-list">
        {TYPES.map((t) => (
          // aria-pressed : un lecteur d'écran annonce « bouton enfoncé » pour le type choisi
          <button key={t} className="held-type-btn" aria-pressed={t === value} onClick={() => onChange(t)}>
            <TypeChip type={t} size="sm" />
          </button>
        ))}
      </div>
    </section>
  );
}
