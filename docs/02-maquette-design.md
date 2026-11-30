# Phase 2 : la maquette du design

> **Objectif de la phase :** décider à quoi ressemble Sensidex **avant** d'écrire le vrai code React.
> **Ce que tu vois à la fin :** une page HTML qui montre la fiche de Dracaufeu, avec sa carte et ses faiblesses. Elle ne fait encore aucune recherche.

Une **maquette**, c'est un brouillon visuel. On la fabrique vite, on la regarde sur un vrai téléphone, on change d'avis, on recommence. C'est beaucoup moins cher que de refaire toute une interface React parce que le design ne plaît pas.

La maquette est dans `docs/maquette/sensidex-maquette.html`. **Double-clique dessus** : elle s'ouvre dans ton navigateur. Il faut une connexion Internet, car les images des cartes et la police viennent d'Internet.

---

## 1. Les décisions prises ensemble

| Question | Décision | Pourquoi |
|---|---|---|
| Comment montrer le Pokémon ? | Une **vraie carte** du jeu de cartes Pokémon, avec un effet holographique | C'est beau, et on reconnaît le Pokémon au premier coup d'œil |
| Quelle carte afficher ? | Par défaut, **la plus chère** sur Cardmarket. On glisse le doigt pour voir les autres | Le prix sert seulement à trouver une carte « populaire ». **On ne l'affiche pas** : la carte sert juste à savoir sur quel Pokémon on est |
| Où mettre les faiblesses ? | Dans un **panneau qui remonte sur le bas de la carte** | La carte et les faiblesses sont visibles en même temps, même sur un petit écran |
| Et les Méga-évolutions ? | **Un onglet par combinaison de types différente** | Méga-Dracaufeu X (Feu, Dragon) a ses propres faiblesses, donc son propre onglet. Méga-Dracaufeu Y (Feu, Vol) a les mêmes types que Dracaufeu : il est rangé avec lui |

La règle des onglets vaut aussi pour les formes régionales (Goupix d'Alola…) et toutes les formes alternatives.

### D'où viennent les cartes : TCGdex

[TCGdex](https://tcgdex.dev) est une API gratuite qui connaît toutes les cartes Pokémon, **en français**. On peut lui demander par exemple toutes les cartes du Pokémon n°6 :

```
https://api.tcgdex.net/v2/fr/cards?dexId=eq:6
```

Elle répond une liste (112 cartes pour Dracaufeu !) :

```json
[
  { "id": "ex6-105", "name": "Dracaufeu ex", "image": "https://assets.tcgdex.net/fr/ex/ex6/105" },
  ...
]
```

Pour avoir l'image, on ajoute `/high.webp` (grande taille) ou `/low.webp` (petite taille) au bout de l'adresse `image`.

Deux pièges découverts en testant :

- **Toutes les cartes n'ont pas d'image** : 90 sur 112 pour Dracaufeu en français. On ignorera celles qui n'en ont pas.
- **Le prix n'est pas dans la liste**, seulement dans le détail de chaque carte. Il faudra donc préparer les données à l'avance avec un script, comme on l'a fait pour PokéAPI en phase 1.

---

## 2. Comment la page est construite

Une page web, c'est trois langages qui travaillent ensemble :

| Langage | Rôle | Dans la maquette |
|---|---|---|
| **HTML** | Le contenu : titres, boutons, images | Le milieu du fichier (`<main>`…) |
| **CSS** | L'apparence : couleurs, tailles, positions | Entre `<style>` et `</style>` |
| **JavaScript** | Le comportement : ce qui se passe quand on clique ou glisse | Entre `<script>` et `</script>` |

De haut en bas, la page contient :

```
┌────────────────────────────┐
│ ● Sensidex  [ 🔍 Recherche ]│  ← en-tête
│                            │
│ N° 0006                    │
│ Dracaufeu       [Feu][Vol] │  ← identité
│ [ Dracaufeu | Méga X ]     │  ← onglets des formes
│                            │
│   ┌──┐  ╭──────────╮  ┌──┐ │
│   │  │  │  CARTE   │  │  │ │  ← carrousel
│   │  │  │          │  │  │ │
│ ╭─┴──┴──┴──────────┴──┴──┴╮│
│ │ Dracaufeu ex      1 / 5 ││  ← panneau
│ │ ×4  Très vulnérable     ││
│ │ ×2  Vulnérable          ││
│ │ …                       ││
│ ╰─────────────────────────╯│
└────────────────────────────┘
```

### Les variables CSS : le « nuancier » du site (ligne 12)

Au lieu d'écrire la même couleur à 20 endroits, on lui donne un nom une seule fois :

```css
:root {
  --bg: #eceef3;        /* le fond de la page */
  --fg: #151821;        /* la couleur du texte */
  --glow: #f08a3c;      /* couleur du type principal (Feu) */
  --x4: #c92f45;        /* rouge pour les faiblesses ×4 */
}
```

Ensuite on s'en sert avec `var(--nom)` :

```css
body { background: var(--bg); color: var(--fg); }
```

L'avantage : pour changer une couleur partout, on la change **à un seul endroit**.

### Le mode sombre automatique (ligne 35)

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0d0f14;
    --fg: #eef0f5;
  }
}
```

`@media (prefers-color-scheme: dark)` veut dire « si le téléphone est réglé en mode sombre ». Dans ce cas, on **redéfinit les variables**. Comme tout le reste du CSS utilise ces variables, la page entière passe en sombre sans rien toucher d'autre. C'est la grande force des variables.

### Le halo coloré (ligne 75)

Derrière la carte, une lueur reprend les couleurs des types du Pokémon. C'est un `radial-gradient`, un dégradé en cercle qui part d'une couleur et devient transparent :

```css
radial-gradient(60% 40% at 50% 34%, var(--glow), transparent 70%)
```

Quand on change de forme, le JavaScript remplace `--glow` par la couleur du nouveau type (ligne 462). Pour Méga-Dracaufeu X, le halo passe de l'orange et bleu clair (Feu, Vol) à l'orange et bleu foncé (Feu, Dragon).

### Le carrousel de cartes (ligne 142)

Pas besoin de bibliothèque : le CSS sait faire un carrousel tout seul.

```css
.track {
  display: flex;                    /* les cartes sont côte à côte */
  overflow-x: auto;                 /* on peut faire défiler horizontalement */
  scroll-snap-type: x mandatory;    /* le défilement « s'aimante » sur une carte */
}
.slide { scroll-snap-align: center; } /* la carte s'arrête au centre */
```

`scroll-snap` est ce qui donne l'effet « une carte à la fois » quand on glisse le doigt. Les cartes voisines dépassent un peu sur les côtés, pour montrer qu'il y en a d'autres.

La carte du centre est en grand, les autres sont plus petites et plus pâles (ligne 148) :

```css
.slide { transform: scale(0.88); opacity: 0.55; }
.slide.is-active { transform: scale(1); opacity: 1; }
```

Le JavaScript (ligne 510) regarde quelle carte est la plus proche du centre pendant qu'on fait défiler, et lui donne la classe `is-active`.

### L'effet holographique (ligne 169)

Deux couches transparentes sont posées par-dessus l'image de la carte, avec `::before` et `::after` (des éléments « fantômes » que le CSS peut créer) :

- `::before` : un **dégradé arc-en-ciel** (rose, jaune, vert, bleu) qui donne l'effet holo ;
- `::after` : une **tache de lumière blanche** qui fait le reflet.

Leur position dépend de deux variables, `--mx` et `--my` (la position de la souris en %).

**Sur ordinateur** (ligne 537), le JavaScript suit la souris :

```js
const px = (e.clientX - r.left) / r.width;   // 0 = bord gauche, 1 = bord droit
card.style.setProperty("--ry", `${(px - 0.5) * 22}deg`);  // la carte s'incline
card.style.setProperty("--mx", `${px * 100}%`);           // le reflet suit
```

**Sur téléphone** (ligne 185), il n'y a pas de souris, et le doigt sert déjà à faire défiler. Le reflet balaie donc la carte tout seul grâce à une animation :

```css
@media (hover: none) {               /* « écran sans survol » = écran tactile */
  .slide.is-active .card { animation: sheen 5s ease-in-out infinite; }
}
```

### Le panneau qui chevauche (ligne 208)

L'astuce tient en une ligne : une **marge négative**.

```css
.panel {
  margin-top: calc(-1 * var(--card-w) * 0.42);
}
```

Normalement, un élément se place **sous** le précédent. Avec une marge du haut négative, il **remonte** et recouvre le bas de la carte. `calc()` fait un calcul : ici, on remonte de 42 % de la largeur de la carte, donc la hauteur recouverte suit toujours la taille de la carte.

Le panneau est semi-transparent avec un flou derrière lui (`backdrop-filter: blur(22px)`), l'effet « verre dépoli ».

Le bouton flèche ajoute la classe `is-lowered`, qui remet la marge à 0 (ligne 219) : le panneau redescend et on voit toute la carte.

### Les faiblesses (ligne 431)

Chaque ligne a un multiplicateur, un titre et une couleur :

```js
const ROWS = [
  { m: 4,    label: "×4", title: "Très vulnérable",   color: "var(--x4)" },
  { m: 2,    label: "×2", title: "Vulnérable",        color: "var(--x2)" },
  { m: 0.5,  label: "×½", title: "Résiste",           color: "var(--x05)" },
  { m: 0.25, label: "×¼", title: "Résiste fortement", color: "var(--x025)" },
  { m: 0,    label: "×0", title: "Immunisé",          color: "var(--x0)" },
];
```

Les couleurs ont un **sens** : rouge et orange = danger, vert = protégé, gris = immunisé. On comprend la situation avant même de lire les mots.

Une ligne vide (par exemple aucun type ×4) n'est pas affichée. Les types à dégâts normaux (×1) sont repliés dans un `<details>`, une balise HTML qui s'ouvre et se ferme toute seule au clic.

### Les formes (ligne 406)

```js
const FORMS = [
  {
    tab: "Dracaufeu",
    types: ["fire", "flying"],
    note: "Comprend aussi Méga-Dracaufeu Y, qui garde les mêmes types.",
    sensi: { rock: 4, water: 2, electric: 2, ... },
    cards: [ ... ],
  },
  {
    tab: "Méga-Dracaufeu X",
    types: ["fire", "dragon"],
    note: "Les types changent : Vol devient Dragon.",
    ...
  },
];
```

Dans la maquette, les faiblesses (`sensi`) sont **écrites à la main**. Dans le vrai site, elles seront **calculées** par la fonction de `src/lib/types.ts` (phase 1). C'est tout l'intérêt d'avoir séparé la logique de l'affichage.

La fonction `showForm` (ligne 456) redessine tout quand on change d'onglet : nom, types, halo, faiblesses et cartes.

### Le responsive

- **Mobile d'abord** : le CSS de base est fait pour un téléphone. La largeur de la carte s'adapte à l'écran : `--card-w: min(64vw, 280px)` veut dire « 64 % de la largeur de l'écran, mais jamais plus de 280 pixels ».
- **Sur grand écran** (ligne 304, `@media (min-width: 720px)`), on agrandit un peu la carte et on ajoute les flèches.
- **Animations réduites** (ligne 309) : si quelqu'un a désactivé les animations dans les réglages de son téléphone (ça peut donner mal au cœur à certaines personnes), on les coupe toutes.

---

## 3. Le bug des cartes invisibles sur téléphone

Dans la première version, les cartes s'affichaient sur ordinateur mais **pas sur ton téléphone**. Deux suspects :

1. **Le format d'image WebP.** Les vieux iPhone (avant iOS 14) ne savent pas l'afficher.
2. **Un bug connu de Safari** : une carte qui combine coins arrondis + `overflow: hidden` + effet 3D (`transform-style: preserve-3d`) peut faire disparaître son contenu.

On a corrigé les deux à la fois : on a retiré l'effet 3D (inutile ici) et converti les images en JPEG dans la version publiée. Résultat : ça marche. On ne sait pas lequel des deux était le coupable, et c'est une leçon utile : **quand on ne peut pas tester sur l'appareil, on corrige les causes probables une par une ou ensemble, puis on vérifie avec la personne qui a l'appareil.**

À retenir pour la phase 3 : tester régulièrement sur un **vrai téléphone**, pas seulement sur l'ordinateur.

---

## 4. Ce qui change en phase 3

La maquette est un seul gros fichier avec des données écrites à la main. En phase 3, on va :

- **découper** la page en composants React (`<SearchBar>`, `<CardCarousel>`, `<WeaknessPanel>`, `<FormTabs>`…) dans `src/components/` ;
- **déplacer le CSS** dans `src/styles/`, en gardant les mêmes variables ;
- **brancher** la vraie recherche (`search.ts`) et le vrai calcul des faiblesses (`types.ts`) ;
- **écrire un script** qui va chercher les cartes de chaque Pokémon sur TCGdex, les trie par prix et garde les meilleures.

---

## ✋ À toi de jouer

Ouvre `docs/maquette/sensidex-maquette.html` dans VS Code **et** dans ton navigateur. Après chaque modification, enregistre (`Ctrl+S`) puis recharge la page du navigateur (`F5`).

**Exercice 1 : changer une couleur (facile)**

Ligne 24, la couleur des faiblesses ×4 est `--x4: #c92f45;`. Remplace-la par `#8e24aa` (violet). Recharge. Qu'est-ce qui a changé ?

<details>
<summary>Réponse</summary>

Le badge « ×4 » de Roche est devenu violet. Une seule ligne modifiée, et partout où `var(--x4)` est utilisé, la couleur suit. Pense à remettre `#c92f45`.

Ton ordinateur est en mode sombre ? Alors c'est la ligne 42 qui compte (la version sombre de `--x4`).
</details>

**Exercice 2 : le panneau qui chevauche (facile)**

Ligne 210, change `0.42` en `0.7`, puis en `0.1`. Que se passe-t-il ? Quelle valeur préfères-tu ?

<details>
<summary>Réponse</summary>

Avec `0.7`, le panneau remonte beaucoup plus haut et cache presque la moitié de la carte. Avec `0.1`, il touche à peine la carte. Le nombre est la part de la largeur de la carte dont le panneau remonte. Si tu trouves une valeur qui te plaît mieux, dis-le : on la gardera pour la phase 3.
</details>

**Exercice 3 : ajouter une forme (moyen)**

Dans `FORMS` (ligne 406), copie tout le bloc de Méga-Dracaufeu X (de `{` à `},`) et colle-le juste après. Modifie la copie pour inventer une forme « Dracaufeu de test » de types `["fire", "water"]`. Recharge : un troisième onglet apparaît-il ? Pourquoi les cartes restent-elles celles de Méga-Dracaufeu X ?

<details>
<summary>Réponse</summary>

Oui, l'onglet apparaît : la fonction qui crée les onglets parcourt toute la liste `FORMS`, donc ajouter un élément suffit. Les cartes ne changent pas, car tu as copié la liste `cards` sans la modifier. Les faiblesses non plus : `sensi` est écrit à la main. C'est exactement pour ça qu'en phase 3, on les **calculera** au lieu de les écrire.
</details>

**Exercice 4 : la vitesse du reflet (facile)**

Ligne 186, l'animation dure `5s`. Mets `1.5s`. Pour voir le résultat sur ordinateur, ouvre les outils de développement (`F12`), clique sur l'icône téléphone en haut à gauche (« mode appareil ») et recharge.

---

⬅️ Précédent : [Phase 1, données et logique](01-donnees-et-logique.md) · ➡️ Suite : [Phase 3a, l'interface React](03a-interface-react.md)
