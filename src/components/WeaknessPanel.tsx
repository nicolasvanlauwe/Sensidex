import type { ReactNode } from "react";
import { defenseProfile, type Multiplier, type TypeId } from "../lib/types";
import { cssVars } from "../lib/css";
import { TypeChip } from "./TypeChip";

/** Une ligne par multiplicateur. La couleur dit tout de suite si c'est dangereux ou non. */
const ROWS: { m: Multiplier; label: string; title: string; color: string }[] = [
  { m: 4, label: "×4", title: "Très vulnérable", color: "var(--x4)" },
  { m: 2, label: "×2", title: "Vulnérable", color: "var(--x2)" },
  { m: 0.5, label: "×½", title: "Résiste", color: "var(--x05)" },
  { m: 0.25, label: "×¼", title: "Résiste fortement", color: "var(--x025)" },
  { m: 0, label: "×0", title: "Immunisé", color: "var(--x0)" },
];

interface Props {
  types: TypeId[];
  /** Ce qui s'affiche en haut du panneau (le nom de la carte, les points…). */
  header?: ReactNode;
  className?: string;
}

/** Le panneau des faiblesses, calculées par defenseProfile (src/lib/types.ts). */
export function WeaknessPanel({ types, header, className }: Props) {
  const profile = defenseProfile(types);
  const neutral = profile[1];

  return (
    <section className={`panel ${className ?? ""}`} aria-label="Faiblesses et résistances">
      {header}
      <h2 className="section-label">Dégâts subis</h2>

      <div className="rows">
        {ROWS.filter((r) => profile[r.m].length > 0).map((r) => (
          <div key={r.m} className="row" style={cssVars({ "--m": r.color })}>
            <div className="mult">{r.label}</div>
            <div className="row-body">
              <div className="row-title">{r.title}</div>
              <div className="row-chips">
                {profile[r.m].map((t) => <TypeChip key={t} type={t} />)}
              </div>
            </div>
          </div>
        ))}
      </div>

      <details className="neutral">
        <summary>Dégâts normaux ×1 ({neutral.length} types)</summary>
        <div className="row-chips">
          {neutral.map((t) => <TypeChip key={t} type={t} />)}
        </div>
      </details>
    </section>
  );
}
