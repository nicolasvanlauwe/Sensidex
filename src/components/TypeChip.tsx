import { TYPE_INFO, type TypeId } from "../lib/types";
import { cssVars } from "../lib/css";

interface Props {
  type: TypeId;
  size?: "sm" | "md" | "lg";
}

/** Une pastille de type : « Feu » sur fond orange. */
export function TypeChip({ type, size = "md" }: Props) {
  const info = TYPE_INFO[type];
  return (
    <span className={`chip chip-${size}`} style={cssVars({ "--c": info.color, "--ink": info.ink })}>
      {info.fr}
    </span>
  );
}
