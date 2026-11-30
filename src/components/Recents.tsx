import { iconUrls, type Pokemon } from "../lib/pokemon";
import { TYPE_INFO } from "../lib/types";
import { cssVars } from "../lib/css";
import { FallbackImg } from "./FallbackImg";

interface Props {
  recents: Pokemon[];
  onSelect: (p: Pokemon) => void;
  onClear: () => void;
}

/** Les derniers Pokémon consultés, sur l'écran d'accueil. Rien du tout si la liste est vide. */
export function Recents({ recents, onSelect, onClear }: Props) {
  if (recents.length === 0) return null;

  return (
    <section className="recents" aria-label="Récemment consultés">
      <div className="recents-head">
        <h2 className="section-label">Récemment consultés</h2>
        <button className="recents-clear" onClick={onClear}>
          Effacer
        </button>
      </div>
      <ul className="recents-list">
        {recents.map((p) => (
          <li key={p.id}>
            {/* --c : la couleur du 1er type, utilisée pour la bordure au survol */}
            <button className="recent" onClick={() => onSelect(p)} style={cssVars({ "--c": TYPE_INFO[p.types[0]].color })}>
              <FallbackImg key={p.id} srcs={iconUrls(p)} alt="" className="recent-sprite" width={32} height={32} />
              {p.fr}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
