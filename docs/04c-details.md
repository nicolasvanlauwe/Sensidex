# Phase 4c : les petits détails

> **Objectif :** peaufiner le site avant de le mettre en ligne.
> **Ce que tu vois à la fin :** un bouton soleil/lune en haut à droite, une icône Sensidex dans l'onglet du navigateur et sur l'écran d'accueil du téléphone, des pastilles de type plus lisibles, et des onglets de formes utilisables avec les flèches du clavier.

---

## 1. Le bouton clair/sombre

### Avant

Le site suivait seulement le réglage du téléphone, avec une **media query** dans `theme.css` :

```css
@media (prefers-color-scheme: dark) { :root { --bg: #0d0f14; … } }
```

Le problème : impossible de choisir autre chose que le réglage du téléphone.

### Maintenant : un attribut sur la page

Le mode sombre s'active quand la balise `<html>` porte l'attribut `data-theme="dark"` :

```css
/* theme.css, ligne 36 */
:root[data-theme="dark"] {
  --bg: #0d0f14;
  …
}
```

`:root` désigne la balise `<html>`, et `[data-theme="dark"]` veut dire « seulement si elle a cet attribut ». Les attributs qui commencent par `data-` sont faits pour ranger nos propres informations. En JavaScript, on les lit et on les écrit avec `element.dataset` :

```js
document.documentElement.dataset.theme = "dark";   // <html data-theme="dark">
```

### Qui choisit ? Le petit script d'`index.html`

Dans le `<head>` d'`index.html`, un petit script tourne **avant** l'affichage de la page :

1. si tu as déjà cliqué sur le bouton, il reprend ton choix (rangé dans le `localStorage`, comme les récents) ;
2. sinon, il suit le réglage du téléphone (`matchMedia("(prefers-color-scheme: dark)")`).

**Pourquoi ne pas faire ça dans React ?** React démarre seulement une fois tout le code téléchargé. En attendant, la page s'afficherait en clair, puis passerait en sombre : un **flash** blanc désagréable, surtout la nuit. Le script dans le `<head>` s'exécute avant le premier affichage, donc il n'y a pas de flash.

### Le hook `useTheme` (`src/hooks/useTheme.ts`)

```ts
const [theme, toggle] = useTheme();
```

- **Au démarrage** (ligne 30), il lit le thème déjà choisi par le script d'`index.html`.
- **`toggle`** (ligne 48) bascule, applique le thème à la page et range ton choix.
- **Un `useEffect`** (ligne 36) écoute les changements du réglage du téléphone : tant que tu n'as jamais cliqué sur le bouton, le site suit le mode sombre automatique du soir, même s'il est déjà ouvert.

`applyTheme` (ligne 10) change aussi la balise `<meta name="theme-color">` : c'est la couleur de la barre du navigateur sur téléphone, qui doit suivre le thème.

### Le bouton (`src/components/ThemeToggle.tsx`)

Il montre **où on va** : une lune en mode clair (« passer en sombre »), un soleil en mode sombre. Les icônes sont dessinées en **SVG**, un format d'image fait de formes (ronds, traits) décrites en texte, net à toutes les tailles.

`aria-label="Passer en mode sombre"` donne un nom au bouton pour les lecteurs d'écran, puisqu'il ne contient pas de texte visible.

---

## 2. Les icônes : le dossier `public/`

Les fichiers du dossier `public/` sont copiés tels quels sur le site : `public/favicon.svg` devient `sensidex.fr/favicon.svg`.

| Fichier | Où il apparaît |
|---|---|
| `favicon.svg` | L'onglet du navigateur. En SVG, avec une version sombre intégrée. |
| `apple-touch-icon.png` (180 × 180) | L'écran d'accueil d'un iPhone, après « Sur l'écran d'accueil ». |
| `icon-192.png`, `icon-512.png` | L'écran d'accueil d'Android. |
| `manifest.webmanifest` | La « fiche d'identité » du site comme application : nom, icônes, couleurs. Ouvert depuis l'écran d'accueil, le site s'affiche en plein écran (`"display": "standalone"`), sans la barre d'adresse. |
| `robots.txt` | Dit aux moteurs de recherche (Google…) qu'ils peuvent visiter le site. |

Les icônes PNG ont un fond plein : iOS remplit la transparence en noir, et Android découpe l'icône en rond ou en carré arrondi selon le téléphone. Le logo est donc centré, avec de la marge (c'est le sens de `"purpose": "maskable"` dans le manifest).

Dans `index.html`, des balises `<link>` indiquent ces fichiers au navigateur. Il y a aussi deux `<link rel="preconnect">` : ils préviennent le navigateur qu'on contactera TCGdex, pour qu'il prépare la connexion en avance. La carte s'affiche ainsi un peu plus vite.

---

## 3. L'audit : vérifier avec des outils

J'ai fait passer le site dans deux outils de vérification automatique :

- **axe** : il cherche les problèmes d'**accessibilité**, ce qui empêche quelqu'un d'utiliser le site (lecteur d'écran pour les malvoyants, navigation au clavier, couleurs trop pâles…) ;
- **Lighthouse** (de Google, intégré à Chrome) : il donne une note sur 100 pour la **vitesse**, l'accessibilité, les bonnes pratiques et le référencement.

Tu peux lancer Lighthouse toi-même : F12 → onglet **Lighthouse** → **Analyser**.

### Ce qu'ils ont trouvé, et ce qu'on a corrigé

**1. Des pastilles de type peu lisibles.** Le texte blanc sur l'orange de Feu avait un **contraste** de 2,5. Les règles d'accessibilité (WCAG) demandent au moins 4,5 pour du texte de cette taille. Correction dans `lib/types.ts` :

- fond foncé (Combat, Spectre, Dragon, Ténèbres, Poison) → texte blanc ;
- fond clair → texte **foncé de la même teinte** (brun foncé sur Feu, bleu nuit sur Eau…), plus joli qu'un noir pur.

Poison a été un peu assombri (`#a95ccb` → `#9a52c0`), car ni le blanc ni le foncé ne passaient.

Un test vérifie désormais les 18 types (`types.test.ts`). `it.each(TYPES)` fabrique **un test par type** : 18 tests en 3 lignes. Le calcul du contraste compare la **luminance** (la luminosité perçue) des deux couleurs. La formule vient des règles WCAG, pas besoin de la retenir.

**2. Du texte trop petit.** Le pied de page et les petits titres (« DÉGÂTS SUBIS ») faisaient 11 px. Lighthouse demande au moins 12 px sur téléphone. Ils passent à `0.75rem` (12 px).

**3. Pas de `robots.txt`.** Lighthouse recevait la page du site à la place. Fichier ajouté.

**4. Les onglets au clavier** (vérifié à la main, les outils ne le voient pas). Sur de vrais onglets, la touche Tab entre dans la liste, puis les **flèches ← →** passent d'un onglet à l'autre. C'est ce que fait maintenant `onKeyDown` dans `FormTabs.tsx` (ligne 32). `tabIndex={-1}` retire les onglets inactifs du parcours avec Tab.

**5. Le texte de la recherche coupé.** Avec le nouveau bouton, « Rechercher un Pokémon… » ne tenait plus sur un petit téléphone. Il devient « Nom ou n°… ». Le nom donné aux lecteurs d'écran (`aria-label`) reste « Rechercher un Pokémon ».

**6. Correction après coup : la liste de suggestions décalée.** Tu l'as remarqué sur ton téléphone après la mise en ligne. La liste était placée par rapport au **champ** de recherche : `right: 0` (collée à son bord droit) et une largeur égale à celle de l'écran. Ça marchait tant que le champ allait jusqu'au bord droit de l'écran. En ajoutant le bouton soleil/lune à sa droite, le bord droit du champ s'est déplacé de 54 px, et la liste avec : elle dépassait à gauche de l'écran.

La correction (`search.css`) : la liste se place maintenant par rapport à l'**en-tête entier** (`.top`), avec `left: 0; right: 0`. Un élément en `position: absolute` se place par rapport au premier parent qui a une `position` (ici `.top`, en `position: relative`). Le formulaire n'en a plus, et la loupe est rangée dans un nouveau `<span className="search-field">`. Résultat : la liste fait toujours la largeur de l'en-tête, quels que soient les boutons qu'on ajoute autour du champ.

La leçon : en ajoutant un élément, il faut revérifier ce qui était placé « à côté ». Les outils d'audit ne l'avaient pas vu, parce que la liste n'apparaît que quand on tape quelque chose.

### Les notes finales (simulation d'un téléphone en 4G lente)

| | Accueil | Fiche Archéodong |
|---|---|---|
| Performance | 84 | 93 |
| Accessibilité | 100 | 100 |
| Bonnes pratiques | 100 | 100 |
| Référencement | 100 | 100 |

### Ce qui limite encore la vitesse

- **Les données sont dans le code.** `pokemon.json` (les 1 237 Pokémon) fait partie du fichier JavaScript : il faut tout télécharger avant d'afficher la page. On pourrait le charger à part, mais ça compliquerait le code pour un gain modeste.
- **Les icônes des récents** (images de Pokémon HOME) font 50 à 150 Ko chacune pour un affichage en 30 px. C'est le prix d'icônes bien cadrées.
- **Le cache et la compression** des fichiers sont signalés, mais c'est le rôle de l'hébergeur : ce sera réglé en phase 5.

---

## ✋ À toi de jouer

**Exercice 1 : ton propre Lighthouse (facile)**

Lance `npm run build` puis `npm run preview`, et ouvre l'adresse affichée dans Chrome. F12 → **Lighthouse** → coche « Mobile » → **Analyser**. Retrouves-tu des notes proches ? Clique sur une remarque pour voir son explication.

**Exercice 2 : casser le contraste (facile)**

Dans `lib/types.ts`, remets `ink: "#fff"` pour Feu. Lance `npm test` : que dit le test ? Remets comme avant.

<details>
<summary>Réponse</summary>

Le test « fire : le texte contraste assez avec le fond » échoue : il attendait au moins 4,5 et a obtenu environ 2,5.
</details>

**Exercice 3 : un thème à ta couleur (moyen)**

Dans `theme.css`, change `--accent` (la couleur par défaut, quand aucun Pokémon n'est affiché) dans le bloc clair et dans le bloc sombre. Regarde l'accueil dans les deux modes avec le bouton soleil/lune.

<details>
<summary>Indice</summary>

`--accent` apparaît deux fois : ligne 14 (clair) et dans le bloc `:root[data-theme="dark"]` (sombre). Le halo de l'accueil et le logo l'utilisent.
</details>

---

⬅️ Précédent : [Phase 4b, les recherches récentes](04b-recents.md) · ➡️ Suite : [Phase 5, la mise en ligne](05-mise-en-ligne.md)
