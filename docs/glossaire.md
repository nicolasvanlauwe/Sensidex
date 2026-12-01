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
| **Branche** | Une version parallèle du projet dans Git. `main` est la branche principale, celle du vrai site. |
| **Git** | Le logiciel qui garde l'historique du projet. |
| **Commit** | Une "photo" du projet enregistrée dans Git, à laquelle on peut revenir. |
| **Responsive** | Un site qui s'adapte à toutes les tailles d'écran (téléphone, tablette, ordinateur). |

## Données

| Mot | Explication |
|---|---|
| **API** | Un service qui fournit des données à d'autres programmes. PokéAPI fournit des données Pokémon, TCGdex les cartes. |
| **CSV** | Un fichier tableau en texte : une ligne par élément, des colonnes séparées par des virgules. |
| **JSON** | Un format texte pour stocker des données structurées : `{ "nom": "Pikachu", "types": ["electric"] }`. |
| **Requête** | Une demande envoyée à un serveur sur Internet (`fetch`), qui renvoie une réponse. |
| **Cache** | Une copie gardée en mémoire pour ne pas redemander la même chose (ex : les cartes déjà téléchargées). |
| **`localStorage`** | Un petit tiroir que le navigateur donne à chaque site pour ranger du texte, même après fermeture. Rien n'est envoyé sur Internet. |
| **Manifest** | Le fichier `manifest.webmanifest` : nom, icônes et couleurs du site quand on l'ajoute à l'écran d'accueil du téléphone. |
| **`robots.txt`** | Un fichier qui dit aux moteurs de recherche ce qu'ils ont le droit de visiter. |
| **Preconnect** | Prévenir le navigateur qu'on contactera un serveur, pour qu'il prépare la connexion en avance. |
| **Lighthouse** | L'outil de Google (dans Chrome, F12) qui note la vitesse, l'accessibilité et le référencement d'une page. |
| **Hébergeur** | Une entreprise dont les ordinateurs, allumés en permanence, envoient les fichiers du site aux visiteurs (Vercel). |
| **Déployer / mise en ligne** | Publier une nouvelle version du site chez l'hébergeur. |
| **Déploiement continu** | Chaque `git push` met le site en ligne automatiquement, après les tests. |
| **Logs (journal)** | Le compte rendu d'une commande, ligne par ligne : là où l'on trouve les erreurs. |
| **Preview** | Une copie du site à une adresse à part, créée pour une branche Git, pour tester sans toucher au vrai site. |
| **Nom de domaine** | L'adresse d'un site : `sensidex.vercel.app` (gratuit, chez Vercel) ou `sensidex.fr` (à acheter). |
| **Réécriture (rewrite)** | Une règle de l'hébergeur : « pour cette adresse, renvoie plutôt ce fichier » (`/dracaufeu` → `index.html`). |
| **`Cache-Control`** | Une consigne envoyée au navigateur : combien de temps il peut garder un fichier sans le redemander. |
| **Open Graph** | Les balises `og:` d'`index.html`, lues par WhatsApp, Discord… pour afficher l'aperçu d'un lien. |
| **Erreur 404** | La réponse d'un serveur quand l'adresse demandée n'existe pas. |
| **Talent** | Une capacité spéciale d'un Pokémon. Certains changent les dégâts reçus (Lévitation : immunisé au Sol). |
| **Stat de base** | La valeur de départ d'une statistique, la même pour tous les Pokémon d'une espèce (Dracaufeu : 109 en Atq. Spé.). |
| **Talent caché** | Un talent plus rare, obtenu dans des conditions spéciales. |
| **Slug** | Un identifiant lisible, sans espace ni accent : `mega-dracaufeu-x`. Pratique dans les adresses web. |
| **Adresse (URL)** | Ce qu'on tape dans la barre du navigateur : `https://site.fr/dracaufeu`. |
| **Chemin (pathname)** | La partie de l'adresse après le nom du site : `/dracaufeu`. Se lit avec `window.location.pathname`. |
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
| **Attribut `data-`** | Une information à nous, posée sur une balise : `<html data-theme="dark">`. En CSS : `[data-theme="dark"]` ; en JS : `element.dataset.theme`. |
| **SVG** | Un format d'image fait de formes décrites en texte : net à toutes les tailles (icônes, logo). |
| **Contraste** | L'écart de luminosité entre un texte et son fond. Il faut au moins 4,5 pour un texte normal (règle WCAG). |
| **WCAG** | Les règles internationales d'accessibilité du web. |
| **Favicon** | La petite icône du site dans l'onglet du navigateur. |
| **Mode sombre** | Une version de la page avec un fond foncé, choisie automatiquement selon les réglages du téléphone. |
| **Dégradé** | Un passage progressif d'une couleur à une autre (`linear-gradient`, `radial-gradient` en cercle). |
| **Carrousel** | Une rangée d'éléments qu'on fait défiler sur le côté (ici, les cartes). |
| **Scroll snap** | Le défilement qui « s'aimante » pour s'arrêter pile sur un élément. |
| **Marge négative** | Une marge en dessous de zéro, qui fait remonter un élément sur le précédent. C'est l'astuce du panneau qui chevauche. |
| **Pseudo-élément** | `::before` / `::after` : un élément « fantôme » créé par le CSS, utile pour ajouter une couche décorative. |
| **WebP / JPEG** | Deux formats d'image. WebP est plus léger, mais les vieux appareils ne savent pas l'afficher. |
| **Mobile d'abord** | On conçoit d'abord pour le téléphone, puis on adapte pour les grands écrans. |
| **Point de rupture** | La largeur d'écran où la mise en page change (ici 900 px : en dessous, une colonne ; au-dessus, deux). |
| **Grille CSS** | `display: grid` : on découpe un bloc en colonnes et en lignes, et on dit dans quelle case va chaque élément. |
| **`fr`** | Une « part » de l'espace qui reste dans une grille. `1fr` = « tout ce qui reste ». |
| **`position: sticky`** | Un élément qui défile normalement, puis reste collé en haut de l'écran (comme la carte sur PC). |

## React

| Mot | Explication |
|---|---|
| **JSX** | Le code qui ressemble à du HTML au milieu du TypeScript : `<TypeChip type="fire" />`. Fichiers `.tsx`. |
| **Props** | Ce qu'on donne à un composant, comme les paramètres d'une fonction : `type="fire"`. |
| **État (state)** | La mémoire d'un composant (le texte tapé, le Pokémon choisi). Quand il change, React redessine. |
| **`useState`** | Crée un état : `const [valeur, setValeur] = useState(départ)`. |
| **`useMemo`** | Garde un calcul en mémoire et ne le refait que si ses ingrédients changent. |
| **`key`** | Un identifiant unique donné à chaque élément d'une liste, pour que React s'y retrouve. Changer la `key` recrée le composant de zéro. |
| **Événement** | Une action de l'utilisateur : clic (`onClick`), frappe (`onChange`), touche (`onKeyDown`)… |
| **Focus** | L'élément « actif » de la page, celui qui reçoit le clavier. `blur()` retire le focus. |
| **Serveur de développement** | Ce que lance `npm run dev` : le site tourne sur ton PC et se recharge à chaque modification. |
| **`useEffect`** | Fait quelque chose **après** l'affichage (lancer une requête…). Se relance quand ses « dépendances » changent. |
| **Hook** | Une fonction React qui commence par `use` (`useState`, `useEffect`, ou une maison comme `useCards`). |
| **Remonter l'état** | Ranger une mémoire dans le parent commun de deux composants qui en ont besoin. |
| **SPA** | *Single Page Application* : une seule page HTML, et React affiche le bon contenu selon l'adresse. |
| **Historique** | La pile des pages visitées, que parcourent les boutons retour et suivant. |
| **`pushState` / `replaceState`** | Changent l'adresse sans recharger la page : `push` ajoute une étape à l'historique, `replace` remplace l'étape actuelle. |
| **`popstate`** | L'événement déclenché quand on appuie sur retour ou suivant. |
| **Hook maison** | Un hook qu'on écrit soi-même pour ranger une logique (`useUrlPokemon`, `useCards`). |
| **`setX((prev) => …)`** | Changer un état à partir de sa valeur précédente (`prev`). |
| **Renvoyer `null`** | Un composant qui renvoie `null` n'affiche rien. |
| **`aria-label`** | Un nom lu par les lecteurs d'écran, pour un bouton sans texte visible (le soleil/lune). |
| **`tabIndex`** | Règle le passage avec la touche Tab : `-1` = sauté, `0` = dans l'ordre normal. |
| **`useRef`** | Une mémoire qui ne redessine pas le composant quand elle change (`ref.current`). Pratique pour une info qui ne sert que dans les événements. |
| **Accessibilité** | Rendre le site utilisable par tout le monde, y compris avec un lecteur d'écran ou au clavier. |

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
| `condition ? a : b` | « Si la condition est vraie, `a`, sinon `b` ». |
| `[a, b] = liste` | Range le 1er élément dans `a` et le 2e dans `b`. |
| `async` / `await` | Une fonction `async` peut **attendre** (`await`) une réponse, par exemple d'Internet. |
| `promesse.then(f)` | « Quand la réponse arrive, exécute `f` ». |
| `try { … } catch { … }` | « Essaie ce bloc ; s'il plante, fais plutôt ça ». |
| `/[^a-z0-9]+/g` | Une **expression régulière** : un motif de texte à chercher (ici : tout ce qui n'est ni lettre ni chiffre, partout). |
| `null` / `undefined` | Deux façons de dire « rien ». |
| `new Set(liste)` | Une collection **sans doublons**. |
| `[a, ...liste]` | Une nouvelle liste : `a`, puis tous les éléments de `liste` (les `...` les « déversent »). |
| `liste.slice(0, 6)` | Les 6 premiers éléments de la liste. |
| `JSON.stringify(x)` / `JSON.parse(texte)` | Transforme une valeur en texte JSON, et l'inverse. |
| `it.each(liste)("%s …", (x) => …)` | Fabrique un test pour **chaque** élément de la liste (`%s` est remplacé par l'élément). |
| `<table>`, `<tr>`, `<th>`, `<td>` | Un **tableau** HTML : une ligne (`tr`), une case de titre (`th`), une case de données (`td`). |
| `liste.join()` | Colle les éléments en un texte : `[78, 84].join()` = `"78,84"`. |
| `// texte` | Un **commentaire** : ignoré par l'ordinateur, il sert aux humains. |
| `switch (x) { case "1": … break; }` | « Selon la valeur de `x` » : on saute au `case` qui correspond ; `break` sort du `switch`. |
| **Fonction récursive** | Une fonction qui s'appelle elle-même, utile pour les arbres (une évolution a ses propres évolutions…). Il faut un cas où elle s'arrête. |
| **Arbre** | Des données rangées comme un arbre généalogique : un départ, des « enfants », qui ont leurs propres enfants. |
