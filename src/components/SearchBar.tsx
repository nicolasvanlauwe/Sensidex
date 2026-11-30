import { useEffect, useId, useMemo, useRef, useState } from "react";
import { search } from "../lib/search";
import { dexLabel, spriteUrls, type Pokemon } from "../lib/pokemon";
import { FallbackImg } from "./FallbackImg";
import { TypeChip } from "./TypeChip";

interface Props {
  onSelect: (p: Pokemon) => void;
}

/** La barre de recherche, avec la liste de suggestions qui s'ouvre pendant la frappe. */
export function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0); // la suggestion surlignée (clavier)
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Vrai pendant qu'un doigt (ou la souris) appuie sur la liste : il ne faut surtout pas la fermer à ce moment-là.
  const pressingList = useRef(false);
  const listId = useId();

  // On relance la recherche seulement quand le texte change.
  const results = useMemo(() => search(query, 8), [query]);
  const showList = open && results.length > 0;

  // La liste est ouverte : un toucher ou un clic AILLEURS sur la page la referme.
  useEffect(() => {
    if (!showList) {
      pressingList.current = false; // liste fermée : plus d'appui en cours
      return;
    }
    function onPointerDown(e: PointerEvent) {
      if (!formRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showList]);

  function choose(p: Pokemon) {
    pressingList.current = false;
    onSelect(p);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur(); // sur téléphone : referme le clavier
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && results[highlight]) {
      e.preventDefault();
      choose(results[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form ref={formRef} className="search" role="search" onSubmit={(e) => e.preventDefault()}>
      <span className="search-field">
        <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          id="recherche"
          type="search"
          placeholder="Nom ou n°…"
          aria-label="Rechercher un Pokémon"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList ? `${listId}-${highlight}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
          // Sur téléphone, toucher une suggestion retire d'abord le focus du champ (le clavier se ferme).
          // Si on fermait la liste à ce moment-là, le toucher tomberait dans le vide : le choix serait perdu.
          if (!pressingList.current) setOpen(false);
        }}
          onKeyDown={onKeyDown}
        />
      </span>

      {showList && (
        <ul
          className="suggestions"
          id={listId}
          role="listbox"
          onPointerDown={() => (pressingList.current = true)}
          // Le doigt glisse pour faire défiler la liste : ce n'est pas un choix, on oublie l'appui.
          onPointerCancel={() => (pressingList.current = false)}
        >
          {results.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === highlight}
              className="suggestion"
              // « preventDefault » empêche le champ de perdre le focus avant le clic
              onPointerDown={(e) => e.preventDefault()}
              onPointerEnter={() => setHighlight(i)}
              onClick={() => choose(p)}
            >
              <FallbackImg key={p.id} srcs={spriteUrls(p)} alt="" className="suggestion-sprite" width={40} height={40} />
              <span className="suggestion-name">
                {p.fr}
                <small>{dexLabel(p.dex)}</small>
              </span>
              <span className="suggestion-types">
                {p.types.map((t) => <TypeChip key={t} type={t} size="sm" />)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
