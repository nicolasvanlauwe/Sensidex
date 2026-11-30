import type { Pokemon } from "../lib/pokemon";
import { MAX_BASE, STAT_NAMES, statColor, statTotal } from "../lib/stats";
import { cssVars } from "../lib/css";

interface Props {
  pokemon: Pokemon;
}

/** Le bloc des statistiques de base, avec une barre de couleur pour chacune. */
export function StatsPanel({ pokemon }: Props) {
  return (
    <section className="panel stats" aria-label="Statistiques">
      <h2 className="section-label">Statistiques de base</h2>

      <table className="stats-table">
        <tbody>
          {pokemon.stats.map((base, i) => (
            <tr key={STAT_NAMES[i]}>
              <th scope="row">{STAT_NAMES[i]}</th>
              <td className="stat-base">{base}</td>
              <td className="stat-bar" aria-hidden="true">
                {/* --w : la longueur de la barre, --c : sa couleur */}
                <span style={cssVars({ "--w": `${(base / MAX_BASE) * 100}%`, "--c": statColor(base) })} />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="stat-base">{statTotal(pokemon.stats)}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
