import { useState } from "react";
import type { Pokemon } from "./lib/pokemon";
import { findBySlug } from "./lib/pokemon";
import { TYPE_INFO } from "./lib/types";
import { cssVars } from "./lib/css";
import { SearchBar } from "./components/SearchBar";
import { PokemonView } from "./components/PokemonView";

/** Quelques Pokémon à proposer sur l'écran d'accueil (dont certains avec des formes). */
const SUGGESTIONS = ["charizard", "pikachu", "garchomp", "rotom", "vulpix", "gengar"]
  .map(findBySlug)
  .filter((p): p is Pokemon => p !== undefined);

export function App() {
  // Le Pokémon affiché. « null » = personne, on montre l'écran d'accueil.
  const [selected, setSelected] = useState<Pokemon | null>(null);

  function select(p: Pokemon) {
    setSelected(p);
    window.scrollTo({ top: 0 });
  }

  // Les couleurs du halo suivent les types du Pokémon affiché.
  const [t1, t2] = selected?.types ?? [];
  const glow = cssVars({
    "--glow": t1 ? TYPE_INFO[t1].color : undefined,
    "--glow-2": t2 ? TYPE_INFO[t2].color : t1 ? TYPE_INFO[t1].color : undefined,
  });

  return (
    <div className="app" style={glow}>
      <div className="ambient" aria-hidden="true" />

      <main className="page">
        <header className="top">
          <button className="brand" onClick={() => setSelected(null)} aria-label="Sensidex, retour à l'accueil">
            <span className="brand-mark" aria-hidden="true" />
            Sensidex
          </button>
          <SearchBar onSelect={select} />
        </header>

        {selected ? (
          <PokemonView pokemon={selected} onSelect={select} />
        ) : (
          <section className="welcome">
            <h1>Qu'est-ce qui fait mal à ton Pokémon ?</h1>
            <p>Tape son nom ou son numéro dans la barre de recherche. Les fautes de frappe sont permises.</p>
            <div className="welcome-list">
              {SUGGESTIONS.map((p) => (
                <button key={p.id} className="welcome-chip" onClick={() => select(p)}>
                  {p.fr}
                </button>
              ))}
            </div>
          </section>
        )}

        <footer>
          <p>Données : PokéAPI. Cartes : TCGdex.</p>
          <p>
            Pokémon est © Nintendo, Creatures Inc., GAME FREAK et The Pokémon Company. Sensidex est un site de fan
            non officiel et gratuit.
          </p>
        </footer>
      </main>
    </div>
  );
}
