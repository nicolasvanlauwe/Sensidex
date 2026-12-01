import type { Pokemon } from "./lib/pokemon";
import { TYPE_INFO } from "./lib/types";
import { cssVars } from "./lib/css";
import { SearchBar } from "./components/SearchBar";
import { PokemonView } from "./components/PokemonView";
import { Recents } from "./components/Recents";
import { ThemeToggle } from "./components/ThemeToggle";
import { useUrlPokemon } from "./hooks/useUrlPokemon";
import { useRecents } from "./hooks/useRecents";

export function App() {
  // Le Pokémon affiché, lu dans l'adresse (« /dracaufeu »). « null » = l'accueil.
  const [selected, go] = useUrlPokemon();
  // Les derniers Pokémon consultés (le Pokémon affiché y est ajouté automatiquement).
  const [recents, clearRecents] = useRecents(selected);

  function select(p: Pokemon) {
    go(p);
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
          <button className="brand" onClick={() => go(null)} aria-label="Sensidex, retour à l'accueil">
            <span className="brand-mark" aria-hidden="true" />
            Sensidex
          </button>
          <SearchBar onSelect={select} />
          <ThemeToggle />
        </header>

        {selected ? (
          <PokemonView pokemon={selected} onChangeForm={(p) => go(p, { replace: true })} onSelect={select} />
        ) : (
          <section className="welcome">
            <h1>Qu'est-ce qui fait mal à ton Pokémon ?</h1>
            <p>Tape son nom ou son numéro dans la barre de recherche. Les fautes de frappe sont permises.</p>
            <Recents recents={recents} onSelect={select} onClear={clearRecents} />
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
