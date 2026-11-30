import { useState } from "react";
import type { Pokemon } from "../lib/pokemon";
import { shortLabel } from "../lib/forms";
import { BATTLE_LEVEL, MAX_BASE, STAT_NAMES, statColor, statRange, statTotal } from "../lib/stats";
import { cssVars } from "../lib/css";

interface Props {
  /** Les formes de l'onglet affiché (souvent une seule ; Dracaufeu + Méga-Dracaufeu Y par exemple). */
  members: Pokemon[];
}

/** Le bloc des statistiques : stats de base (avec barres) et fourchette au niveau 50. */
export function StatsPanel({ members }: Props) {
  // Les formes d'un même onglet ont les mêmes types… mais pas forcément les mêmes stats.
  // On ne garde que celles qui ont des stats différentes, pour proposer un petit sélecteur.
  const choices = members.filter(
    (m, i) => members.findIndex((o) => o.stats.join() === m.stats.join()) === i,
  );
  const [chosen, setChosen] = useState(0);
  const pokemon = choices[chosen] ?? choices[0];

  return (
    <section className="panel stats" aria-label="Statistiques">
      <h2 className="section-label">Statistiques</h2>

      {choices.length > 1 && (
        <div className="stats-switch" role="group" aria-label="Forme">
          {choices.map((m, i) => (
            <button key={m.id} aria-pressed={i === chosen} onClick={() => setChosen(i)}>
              {i === 0 ? m.fr : shortLabel(m, choices[0])}
            </button>
          ))}
        </div>
      )}

      <table className="stats-table">
        <thead>
          <tr>
            <th scope="col"><span className="visually-hidden">Statistique</span></th>
            <th scope="col">Base</th>
            <th scope="col"><span className="visually-hidden">Barre</span></th>
            <th scope="col">Niv. {BATTLE_LEVEL}</th>
          </tr>
        </thead>
        <tbody>
          {pokemon.stats.map((base, i) => {
            const [min, max] = statRange(base, i);
            return (
              <tr key={STAT_NAMES[i]}>
                <th scope="row">{STAT_NAMES[i]}</th>
                <td className="stat-base">{base}</td>
                <td className="stat-bar" aria-hidden="true">
                  {/* --w : la longueur de la barre, --c : sa couleur */}
                  <span style={cssVars({ "--w": `${(base / MAX_BASE) * 100}%`, "--c": statColor(base) })} />
                </td>
                <td className="stat-range">{min === max ? min : `${min}–${max}`}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="stat-base">{statTotal(pokemon.stats)}</td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>

      <p className="stats-note">
        Niveau {BATTLE_LEVEL} : du pire cas (aucun entraînement, nature défavorable) au meilleur (IV 31, 252 EV, nature
        favorable).
      </p>
    </section>
  );
}
