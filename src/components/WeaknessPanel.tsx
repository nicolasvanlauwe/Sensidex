import type { ReactNode } from "react";
import { formatMultiplier, type TypeId } from "../lib/types";
import { ABILITIES, abilityChanges, alwaysActive, defenseMap, groupByMultiplier, type PokemonAbility } from "../lib/abilities";
import { cssVars } from "../lib/css";
import { TypeChip } from "./TypeChip";

/** Le titre et la couleur d'une ligne, selon le multiplicateur. La couleur dit tout de suite si c'est dangereux. */
function rowStyle(m: number) {
  if (m >= 3) return { title: "Très vulnérable", color: "var(--x4)" };
  if (m > 1) return { title: "Vulnérable", color: "var(--x2)" };
  if (m === 1) return { title: "Dégâts normaux", color: "var(--fg)" };
  if (m === 0) return { title: "Immunisé", color: "var(--x0)" };
  if (m <= 0.25) return { title: "Résiste fortement", color: "var(--x025)" };
  return { title: "Résiste", color: "var(--x05)" };
}

interface Props {
  types: TypeId[];
  abilities?: PokemonAbility[];
  /** Ce qui s'affiche en haut du panneau (le nom de la carte, le bouton…). */
  header?: ReactNode;
  className?: string;
}

/** Le panneau des faiblesses : calculées d'après les types, et les talents qui les changent. */
export function WeaknessPanel({ types, abilities = [], header, className }: Props) {
  // Un talent unique est toujours actif : on l'applique directement au tableau
  // (sauf s'il ne marche que dans certains cas, comme Carapace Téra).
  const always = alwaysActive(abilities);
  // Les autres sont seulement possibles : on les montre à part, dans « Selon le talent ».
  const maybe = abilities.filter((a) => a !== always);

  const groups = groupByMultiplier(defenseMap(types, always?.id));
  const neutral = groups.find((g) => g.m === 1)?.types ?? [];

  return (
    <section className={`panel ${className ?? ""}`} aria-label="Faiblesses et résistances">
      {header}
      <h2 className="section-label">Dégâts subis</h2>

      {always && (
        <p className="ability-always">
          Avec <strong>{ABILITIES[always.id].fr}</strong>, son seul talent, donc toujours actif.
        </p>
      )}

      <div className="rows">
        {groups.filter((g) => g.m !== 1).map((g) => {
          const style = rowStyle(g.m);
          return (
            <div key={g.m} className="row" style={cssVars({ "--m": style.color })}>
              <div className="mult">×{formatMultiplier(g.m)}</div>
              <div className="row-body">
                <div className="row-title">{style.title}</div>
                <div className="row-chips">
                  {g.types.map((t) => <TypeChip key={t} type={t} />)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {maybe.length > 0 && (
        <div className="abilities">
          <h3 className="section-label">Selon le talent</h3>
          {maybe.map((a) => (
            <div key={a.id} className="ability">
              <div className="ability-name">
                {ABILITIES[a.id].fr}
                {a.hidden && <small>talent caché</small>}
                {ABILITIES[a.id].condition && <small>{ABILITIES[a.id].condition}</small>}
              </div>
              <div className="ability-changes">
                {abilityChanges(types, a.id).map((c) => (
                  <div key={`${c.from}-${c.to}`} className="ability-change">
                    <span className="row-chips">{c.types.map((t) => <TypeChip key={t} type={t} size="sm" />)}</span>
                    <span className="ability-arrow" style={cssVars({ "--m": rowStyle(c.to).color })}>
                      ×{formatMultiplier(c.from)} → <b>×{formatMultiplier(c.to)}</b>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <details className="neutral">
        <summary>Dégâts normaux ×1 ({neutral.length} types)</summary>
        <div className="row-chips">
          {neutral.map((t) => <TypeChip key={t} type={t} />)}
        </div>
      </details>
    </section>
  );
}
