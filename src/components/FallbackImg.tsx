import { useState } from "react";

interface Props {
  /** Plusieurs adresses, par ordre de préférence. */
  srcs: string[];
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Une image qui essaie l'adresse suivante si la précédente ne marche pas.
 * Si aucune ne marche, elle laisse un emplacement vide plutôt qu'une icône cassée.
 * Astuce : le parent lui donne une « key » différente par Pokémon pour repartir de zéro.
 */
export function FallbackImg({ srcs, alt, className, width, height }: Props) {
  const [index, setIndex] = useState(0);

  if (index >= srcs.length) {
    return <span className={`${className ?? ""} img-missing`} role="img" aria-label={alt} />;
  }

  return (
    <img
      src={srcs[index]}
      alt={alt}
      className={className}
      width={width}
      height={height}
      onError={() => setIndex(index + 1)}
      draggable={false}
    />
  );
}
