# Glossaire

Les mots techniques du projet, expliqués simplement. Il sera complété à chaque phase.

## Outils et concepts

| Mot | Explication |
|---|---|
| **Site statique** | Un site sans serveur qui calcule : le navigateur reçoit des fichiers et fait tout lui-même. Gratuit et rapide à héberger. |
| **Navigateur** | Le logiciel qui affiche les sites : Chrome, Safari, Firefox, Edge… |
| **Terminal** | La fenêtre où l'on tape des commandes texte (`npm test`…). Dans VS Code : *Terminal → Nouveau terminal*. |
| **Node.js** | Permet d'exécuter du JavaScript sur ton ordinateur, hors du navigateur. |
| **npm** | Le gestionnaire de paquets de Node : il télécharge et installe du code réutilisable. |
| **Paquet / dépendance** | Du code écrit par d'autres qu'on utilise dans notre projet (React, Vite…). |
| **`node_modules/`** | Le dossier où npm range les paquets. Énorme, re-créable, on n'y touche jamais. |
| **Script** | Un programme qu'on lance pour faire une tâche (ex : `build-data.mjs` prépare les données). |
| **TypeScript (TS)** | JavaScript + des types. Détecte les erreurs avant de lancer le code. |
| **Type (TypeScript)** | La description de ce que contient une donnée : du texte, un nombre, une liste… |
| **React** | Bibliothèque pour construire une interface en composants. |
| **Composant** | Une brique d'interface réutilisable (un badge de type, une barre de recherche…). |
| **Vite** | L'outil qui lance le site en local et le prépare pour la mise en ligne. |
| **Build** | La transformation du code en fichiers optimisés prêts à mettre en ligne. |
| **Test automatique** | Un petit programme qui vérifie que le code fait ce qu'on attend. |
| **Git** | Le logiciel qui garde l'historique du projet. |
| **Commit** | Une "photo" du projet enregistrée dans Git, à laquelle on peut revenir. |
| **Responsive** | Un site qui s'adapte à toutes les tailles d'écran (téléphone, tablette, ordinateur). |

## Données

| Mot | Explication |
|---|---|
| **API** | Un service qui fournit des données à d'autres programmes. PokéAPI fournit des données Pokémon, TCGdex les cartes. |
| **CSV** | Un fichier tableau en texte : une ligne par élément, des colonnes séparées par des virgules. |
| **JSON** | Un format texte pour stocker des données structurées : `{ "nom": "Pikachu", "types": ["electric"] }`. |
| **Slug** | Un identifiant lisible, sans espace ni accent : `charizard-mega-x`. Pratique dans les adresses web. |
| **Normaliser** | Mettre un texte sous une forme standard pour comparer facilement (minuscules, sans accents). |
| **Distance d'édition** | Le nombre minimum de corrections pour passer d'un mot à un autre. Sert à tolérer les fautes de frappe. |

## Design et CSS

| Mot | Explication |
|---|---|
| **Maquette** | Un brouillon visuel du site, fait vite pour valider l'apparence avant de coder pour de vrai. |
| **HTML** | Le langage du **contenu** d'une page : titres, textes, images, boutons. |
| **CSS** | Le langage de l'**apparence** : couleurs, tailles, positions, animations. |
| **Variable CSS** | Une valeur nommée, comme `--bg: #eceef3;`, réutilisée avec `var(--bg)`. On la change à un seul endroit. |
| **Media query** | Une règle CSS conditionnelle : `@media (prefers-color-scheme: dark)` = « si le téléphone est en mode sombre ». |
| **Mode sombre** | Une version de la page avec un fond foncé, choisie automatiquement selon les réglages du téléphone. |
| **Dégradé** | Un passage progressif d'une couleur à une autre (`linear-gradient`, `radial-gradient` en cercle). |
| **Carrousel** | Une rangée d'éléments qu'on fait défiler sur le côté (ici, les cartes). |
| **Scroll snap** | Le défilement qui « s'aimante » pour s'arrêter pile sur un élément. |
| **Marge négative** | Une marge en dessous de zéro, qui fait remonter un élément sur le précédent. C'est l'astuce du panneau qui chevauche. |
| **Pseudo-élément** | `::before` / `::after` : un élément « fantôme » créé par le CSS, utile pour ajouter une couche décorative. |
| **WebP / JPEG** | Deux formats d'image. WebP est plus léger, mais les vieux appareils ne savent pas l'afficher. |
| **Mobile d'abord** | On conçoit d'abord pour le téléphone, puis on adapte pour les grands écrans. |

## Syntaxe TypeScript / JavaScript rencontrée

| Code | Signification |
|---|---|
| `const x = 5;` | Crée une **constante** nommée `x` qui vaut 5. |
| `"texte"` | Une **chaîne de caractères** (du texte). |
| `[1, 2, 3]` | Un **tableau** (une liste). |
| `{ nom: "Pikachu", dex: 25 }` | Un **objet** : des paires nom → valeur. |
| `function f(a) { ... }` | Une **fonction** : un bloc de code réutilisable qui prend des paramètres. |
| `(a) => a * 2` | Une **fonction fléchée** : une façon courte d'écrire une fonction. |
| `return x;` | Ce que la fonction **renvoie** comme résultat. |
| `a ?? b` | « `a`, ou `b` si `a` n'existe pas ». |
| `objet?.cle` | « Lis `cle` si `objet` existe, sinon ne plante pas ». |
| `for (const x of liste) { ... }` | Répète le bloc pour **chaque élément** de la liste. |
| `if (condition) { ... }` | Exécute le bloc **seulement si** la condition est vraie. |
| `export` | Rend une fonction ou une valeur utilisable dans **d'autres fichiers**. |
| `import { x } from "./fichier"` | **Récupère** `x` depuis un autre fichier. |
| `interface Pokemon { ... }` | Décrit la **forme** d'un objet pour TypeScript. |
| `// texte` | Un **commentaire** : ignoré par l'ordinateur, il sert aux humains. |
