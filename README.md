# Sensidex

Un site pour retrouver en un instant les **faiblesses et résistances** de n'importe quel Pokémon : on tape son nom dans la barre de recherche et on voit ce qui lui fait mal.

Inspiré de [pkmn.help](https://www.pkmn.help). Pensé d'abord pour le **téléphone**.

**👉 En ligne : [sensidex.vercel.app](https://sensidex.vercel.app)**

> Projet perso, non officiel. Pokémon © Nintendo / Game Freak / The Pokémon Company. Données : [PokéAPI](https://pokeapi.co). Cartes : [TCGdex](https://tcgdex.dev).

---

## Où en est-on ?

| Phase | Contenu | État |
|---|---|---|
| 0 | Outils et installation | ✅ Fait, voir [docs/00-outils-et-installation.md](docs/00-outils-et-installation.md) |
| 1 | Données + logique (types, recherche) | ✅ Fait, voir [docs/01-donnees-et-logique.md](docs/01-donnees-et-logique.md) |
| 2 | Maquette du design | ✅ Fait, voir [docs/02-maquette-design.md](docs/02-maquette-design.md) |
| 3a | Recherche + fiche Pokémon (l'interface React) | ✅ Fait, voir [docs/03a-interface-react.md](docs/03a-interface-react.md) |
| 3b | Les cartes Pokémon (TCGdex) | ✅ Fait, voir [docs/03b-cartes.md](docs/03b-cartes.md) |
| 3c | Les talents qui changent les faiblesses (Lévitation…) | ✅ Fait, voir [docs/03c-talents.md](docs/03c-talents.md) |
| 4a | Un lien pour chaque Pokémon (`/dracaufeu`) | ✅ Fait, voir [docs/04a-liens.md](docs/04a-liens.md) |
| 4b | Les recherches récentes | ✅ Fait, voir [docs/04b-recents.md](docs/04b-recents.md) |
| 4c | Petits détails (bouton clair/sombre, icônes, accessibilité) | ✅ Fait, voir [docs/04c-details.md](docs/04c-details.md) |
| 5 | Mise en ligne (Vercel, à chaque `git push`) | ✅ Fait, voir [docs/05-mise-en-ligne.md](docs/05-mise-en-ligne.md) |
| 6 | Les statistiques de base, un onglet par forme | ✅ Fait, voir [docs/06-statistiques.md](docs/06-statistiques.md) |
| 7 | L'affichage sur PC (deux colonnes) | ✅ Fait, voir [docs/07-affichage-pc.md](docs/07-affichage-pc.md) |
| 8 | Les cas particuliers (Primo, Méga-Rayquaza, Arceus…) | ✅ Fait, voir [docs/08-cas-particuliers.md](docs/08-cas-particuliers.md) |
| 9 | Les évolutions (famille, conditions) | ✅ Fait, voir [docs/09-evolutions.md](docs/09-evolutions.md) |

Tu ne connais pas un mot ? Regarde le [glossaire](docs/glossaire.md).

---

## Les commandes

Tape-les dans un terminal ouvert dans le dossier `D:\pokesite` :

| Commande | Ce qu'elle fait |
|---|---|
| `npm install` | Télécharge les outils du projet (à faire une fois, ou après avoir récupéré le projet sur un autre PC) |
| `npm test` | Lance les tests automatiques : vérifie que le calcul des types et la recherche marchent |
| `npm run data` | Regénère la liste des Pokémon depuis PokéAPI (`npm run data -- --refresh` pour forcer le re-téléchargement) |
| `npm run dev` | Lance le site en local. L'adresse « Network » permet de l'ouvrir sur ton téléphone (même Wi-Fi) |
| `npm run build` | Prépare la version finale dans `dist/` (Vercel la lance tout seul à chaque `git push`) |
| `npm run preview` | Affiche en local la version finale préparée par `npm run build` |

---

## Organisation des fichiers

```
pokesite/
├── docs/                 ← les explications de chaque phase (à lire !)
│   └── maquette/         ← la maquette du design (double-clic pour l'ouvrir)
├── scripts/
│   └── build-data.mjs    ← télécharge et prépare les données Pokémon
├── index.html            ← la page de départ (presque vide, React remplit le reste)
├── public/               ← copié tel quel sur le site : icônes, manifest, robots.txt
├── src/                  ← le code du site
│   ├── main.tsx          ← allume React
│   ├── App.tsx           ← le composant principal
│   ├── data/
│   │   └── pokemon.json  ← la liste des 1 237 Pokémon (générée, ne pas modifier à la main)
│   ├── lib/              ← la "logique" (aucun affichage ici)
│   │   ├── types.ts      ← la table des types et le calcul des faiblesses
│   │   ├── pokemon.ts    ← accès aux données Pokémon + adresses des images
│   │   ├── search.ts     ← la recherche intelligente
│   │   ├── forms.ts      ← le regroupement des formes en onglets
│   │   ├── cards.ts      ← les cartes : téléchargement (TCGdex) et rangement par onglet
│   │   ├── abilities.ts  ← les talents qui changent les dégâts (Lévitation, Absorbe-Eau…)
│   │   ├── url.ts        ← les adresses des Pokémon (« Méga-Dracaufeu X » → /mega-dracaufeu-x)
│   │   ├── recents.ts    ← les derniers Pokémon consultés (rangés dans le navigateur)
│   │   ├── stats.ts      ← les statistiques de base (total, couleur des barres)
│   │   └── __tests__/    ← les tests automatiques
│   ├── hooks/            ← les hooks maison (useUrlPokemon : le Pokémon lu dans l'adresse, useRecents)
│   ├── components/       ← les morceaux d'interface (recherche, fiche, panneau…)
│   └── styles/           ← le design (theme.css = toutes les couleurs)
├── package.json          ← la fiche d'identité du projet
├── vercel.json           ← les réglages de l'hébergeur (tests avant mise en ligne, adresses, cache)
├── tsconfig.json         ← les réglages de TypeScript
└── vite.config.ts        ← les réglages de Vite
```
