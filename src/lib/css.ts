import type { CSSProperties } from "react";

/**
 * Transforme { "--c": "#f08a3c" } en style React.
 * React ne connaît pas nos variables CSS maison, ce petit outil lui dit de les accepter.
 * Les valeurs « undefined » sont ignorées.
 */
export function cssVars(vars: Record<`--${string}`, string | undefined>): CSSProperties {
  const style: Record<string, string> = {};
  for (const [name, value] of Object.entries(vars)) {
    if (value !== undefined) style[name] = value;
  }
  return style as CSSProperties;
}
