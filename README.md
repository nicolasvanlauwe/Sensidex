# Sensidex

Un site pour retrouver en un instant les **faiblesses et résistances** de n'importe quel Pokémon : on tape son nom dans la barre de recherche et on voit ce qui lui fait mal.

Inspiré de [pkmn.help](https://www.pkmn.help). Pensé d'abord pour le **téléphone**.

> Projet perso, non officiel. Pokémon © Nintendo / Game Freak / The Pokémon Company. Données : [PokéAPI](https://pokeapi.co). Cartes : [TCGdex](https://tcgdex.dev).

---

## Où en est-on ?

| Phase | Contenu | État |
|---|---|---|
| 0 | Outils et installation | ✅ Fait, voir [docs/00-outils-et-installation.md](docs/00-outils-et-installation.md) |
| 1 | Données + logique (types, recherche) | ✅ Fait, voir [docs/01-donnees-et-logique.md](docs/01-donnees-et-logique.md) |
| 2 | Maquette du design | ✅ Fait, voir [docs/02-maquette-design.md](docs/02-maquette-design.md) |
| 3 | Recherche + fiche Pokémon (l'interface) | ⏳ Prochaine étape |
| 4 | Finitions (mode sombre, recherches récentes, lien partageable…) | — |
| 5 | Mise en ligne | — |

Tu ne connais pas un mot ? Regarde le [glossaire](docs/glossaire.md).

---

## Les commandes

Tape-les dans un terminal ouvert dans le dossier `D:\pokesite` :

| Commande | Ce qu'elle fait |
|---|---|
| `npm install` | Télécharge les outils du projet (à faire une fois, ou après avoir récupéré le projet sur un autre PC) |
| `npm test` | Lance les tests automatiques : vérifie que le calcul des types et la recherche marchent |
| `npm run data` | Regénère la liste des Pokémon depuis PokéAPI (`npm run data -- --refresh` pour forcer le re-téléchargement) |
| `npm run dev` | Lance le site en local (utile à partir de la phase 3) |
| `npm run build` | Prépare la version finale à mettre en ligne (phase 5) |

---

## Organisation des fichiers

```
pokesite/
├── docs/                 ← les explications de chaque phase (à lire !)
│   └── maquette/         ← la maquette du design (double-clic pour l'ouvrir)
├── scripts/
│   └── build-data.mjs    ← télécharge et prépare les données Pokémon
├── src/                  ← le code du site
│   ├── data/
│   │   └── pokemon.json  ← la liste des 1 237 Pokémon (générée, ne pas modifier à la main)
│   ├── lib/              ← la "logique" (aucun affichage ici)
│   │   ├── types.ts      ← la table des types et le calcul des faiblesses
│   │   ├── pokemon.ts    ← accès aux données Pokémon + adresses des images
│   │   ├── search.ts     ← la recherche intelligente
│   │   └── __tests__/    ← les tests automatiques
│   ├── components/       ← (phase 3) les morceaux d'interface
│   └── styles/           ← (phase 2-3) le design
├── package.json          ← la fiche d'identité du projet
├── tsconfig.json         ← les réglages de TypeScript
└── vite.config.ts        ← les réglages de Vite
```
