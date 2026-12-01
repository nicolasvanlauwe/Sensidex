import { iconUrls, type Pokemon } from "../lib/pokemon";
import { evolutionTree, evoName, type EvoNode } from "../lib/evolutions";
import { FallbackImg } from "./FallbackImg";

interface Props {
  pokemon: Pokemon;
  /** Appelée quand on clique sur un Pokémon de la famille : on va sur sa fiche. */
  onSelect: (p: Pokemon) => void;
}

/** Le bloc « Évolutions » : toute la famille du Pokémon, avec comment chacun évolue. */
export function EvolutionPanel({ pokemon, onSelect }: Props) {
  const tree = evolutionTree(pokemon.dex);
  if (!tree) return null; // pas de famille (Tauros, Mewtwo…) : pas de bloc

  return (
    <section className="panel evos" aria-label="Évolutions">
      <h2 className="section-label">Évolutions</h2>
      {/* Si la famille est trop large pour un petit écran, on peut la faire défiler sur le côté */}
      <div className="evo-scroll">
        <Branch node={tree} current={pokemon.dex} onSelect={onSelect} />
      </div>
    </section>
  );
}

interface BranchProps {
  node: EvoNode;
  current: number;
  onSelect: (p: Pokemon) => void;
}

/**
 * Un Pokémon, suivi de ses évolutions (chacune avec sa flèche et sa condition).
 * Branch s'appelle elle-même pour les évolutions : c'est ce qu'on appelle une fonction « récursive ».
 */
function Branch({ node, current, onSelect }: BranchProps) {
  const { pokemon: p, children } = node;
  const isCurrent = p.dex === current;

  return (
    <div className="evo-branch">
      <button className="evo-mon" onClick={() => !isCurrent && onSelect(p)} aria-current={isCurrent ? "page" : undefined}>
        <FallbackImg srcs={iconUrls(p)} alt="" className="evo-icon" width={48} height={48} />
        <span className="evo-name">{evoName(p)}</span>
      </button>

      {children.length > 3 ? (
        // Beaucoup d'évolutions (Évoli) : une seule flèche vers une grille, chaque condition au-dessus de son Pokémon.
        // (Avec une flèche par évolution sur deux colonnes, on croyait qu'Aquali évoluait en Voltali.)
        <>
          <span className="evo-arrow" aria-hidden="true"><span className="evo-line" /></span>
          <ul className="evo-children is-many">
            {children.map((c) => (
              <li key={c.pokemon.id} className="evo-step">
                <span className="evo-how">{c.how}</span>
                <Branch node={c} current={current} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        </>
      ) : children.length > 0 && (
        <ul className="evo-children">
          {children.map((c) => (
            <li key={c.pokemon.id} className="evo-step">
              <span className="evo-arrow">
                <span className="evo-how">{c.how}</span>
                <span className="evo-line" aria-hidden="true" />
              </span>
              <Branch node={c} current={current} onSelect={onSelect} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
