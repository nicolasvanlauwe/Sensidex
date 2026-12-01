# Phase 7 : l'affichage sur PC (deux colonnes)

> **Objectif :** sur un grand écran, profiter de la largeur au lieu d'empiler tout dans une bande étroite.
> **Ce que tu vois à la fin :** sur PC, la carte est à gauche (plus grande) et reste visible quand tu fais défiler. À droite : le nom, les onglets, les faiblesses puis les stats. Sur téléphone, **rien ne change**.

---

## 1. Le problème

Le site est conçu « mobile d'abord » : une seule colonne, pas plus large que **460 px** (`.page` dans `base.css`). Parfait sur téléphone. Mais sur un écran de PC de 1 440 px, ça laisse une bande au milieu avec du vide de chaque côté, et il faut faire défiler pour voir les stats.

On a comparé deux idées :

| Idée | Pour | Contre |
|---|---|---|
| **2 colonnes** : carte \| tout le reste | Marche dès 900 px (petits portables inclus) | Les stats restent sous les faiblesses |
| **3 colonnes** : carte \| faiblesses \| stats | Tout visible d'un coup | Demande un écran très large (~1 200 px) |

Tu as choisi **2 colonnes**.

---

## 2. Un fichier rien que pour le PC : `src/styles/wide.css`

Tout ce qui concerne les grands écrans est rangé dans **un seul fichier**, entouré d'une *media query* :

```css
@media (min-width: 900px) {
  /* … tout le reste du fichier … */
}
```

Ça veut dire : « applique ces règles **seulement** si l'écran fait au moins 900 px de large ». 900 px, c'est notre **point de rupture** : en dessous, une colonne ; au-dessus, deux.

Deux avantages :
- le téléphone ne peut pas être cassé par ces règles : il ne les lit même pas ;
- si tu veux changer quelque chose sur PC, tu sais où chercher.

### Pourquoi il est importé en dernier

Dans `src/main.tsx` :

```ts
import "./styles/cards.css";
import "./styles/wide.css"; // en dernier
```

Quand deux règles CSS ont la même « force » et disent des choses différentes, **la dernière lue gagne**. Par exemple, `cards.css` dit que le panneau remonte sur la carte (marge négative). `wide.css` dit le contraire (`margin-top: 0`). Comme `wide.css` est lu après, c'est lui qui gagne sur PC.

---

## 3. La page s'élargit, la recherche se centre

```css
.page { max-width: 1000px; }

.search {
  max-width: 520px;
  margin-inline: auto;
  position: relative;
}
```

- La page passe de 460 à **1 000 px** maximum.
- La barre de recherche ne dépasse pas 520 px (un champ de 900 px de long, c'est bizarre). Les marges `auto` la centrent entre le logo et le bouton soleil/lune.
- `position: relative` : la liste des suggestions se place par rapport à **ce qu'il y a de plus proche avec une position**. Sur téléphone, c'est l'en-tête entier (la liste prend toute la largeur). Sur PC, c'est le champ : la liste s'aligne pile sous la barre.

L'accueil devient un bloc centré de 620 px : au-delà, les lignes de texte sont trop longues à lire.

---

## 4. La fiche Pokémon : une grille

### Le petit changement dans React

Dans `PokemonView.tsx`, la fiche était un *fragment* (`<>…</>`) : des blocs posés directement dans la page. On les a mis dans une vraie boîte :

```tsx
<div className="pokemon">
  <section className="identity">…</section>   {/* nom + types */}
  <FormTabs … />                               {/* onglets */}
  <Showcase … />                               {/* carte + panneau des faiblesses */}
  <StatsPanel … />                             {/* stats */}
</div>
```

`Showcase` renvoie lui-même un fragment (la carte `.stage` + le panneau). Les fragments « disparaissent » dans le HTML final : dans la boîte `.pokemon`, on trouve donc directement 5 enfants : identité, onglets, carte, faiblesses, stats.

Sur téléphone, la boîte est une simple colonne (`pokemon.css`) :

```css
.pokemon { display: flex; flex-direction: column; gap: inherit; }
```

`gap: inherit` : « prends le même espacement que ton parent » (la page). L'affichage est donc exactement le même qu'avant.

### Sur PC : deux colonnes

```css
.pokemon {
  display: grid;
  grid-template-columns: var(--card-w) minmax(0, 1fr);
  grid-template-rows: auto auto auto auto 1fr;
}
```

- **Colonnes :** la 1re fait la largeur de la carte (`--card-w`, 340 px sur PC). La 2e prend **tout ce qui reste** (`1fr`). `minmax(0, 1fr)` empêche un contenu trop large de pousser la colonne hors de l'écran.
- **Lignes :** une ligne par bloc de droite (4 × `auto` = « aussi haute que son contenu »), plus une dernière en `1fr`.

Puis on dit où va chaque bloc :

```css
.pokemon > * { grid-column: 2; }      /* par défaut : tout dans la colonne de droite */

.pokemon > .stage {                   /* sauf la carte : */
  grid-column: 1;                     /*   colonne de gauche */
  grid-row: 1 / -1;                   /*   de la 1re à la dernière ligne */
}
```

`.pokemon > *` veut dire « tous les enfants directs de `.pokemon` ». `1 / -1` veut dire « de la ligne 1 jusqu'à la fin » (`-1` = la dernière).

### Pourquoi cette dernière ligne en `1fr` ?

La carte est haute (environ 470 px). Elle s'étale sur toutes les lignes. Sans la ligne `1fr`, le navigateur agrandirait les 4 lignes de droite pour égaler la hauteur de la carte, ce qui ferait des **trous** entre le nom, les onglets et les faiblesses. La ligne `1fr` est une « éponge » : elle absorbe toute la hauteur en trop.

### Pourquoi des marges au lieu de `gap` ?

Certains Pokémon n'ont pas d'onglets (Bulbizarre). Il n'y a alors que 3 blocs à droite, et une ligne reste vide. Avec `gap`, cette ligne vide aurait quand même son espacement. Avec `margin-bottom: 20px` sur chaque bloc, un bloc absent ne laisse aucun espace.

---

## 5. La carte qui reste à l'écran : `position: sticky`

```css
.pokemon > .stage {
  position: sticky;
  top: 24px;
}
```

*Sticky* veut dire « collant ». La carte défile normalement avec la page, mais dès qu'elle arrive à 24 px du haut de l'écran, elle **s'arrête et reste là**, tant que sa case de la grille n'est pas finie. Pratique quand le panneau des faiblesses est long (avec « Selon le talent ») : la carte reste visible pendant que tu lis.

---

## 6. Ce qui ne sert plus sur PC

L'astuce du panneau qui **chevauche** la carte est faite pour le téléphone, où la place manque. Sur PC, la carte est à côté :

```css
.panel.over-card,
.panel.over-art { margin-top: 0; }   /* plus de marge négative */
.card-info { display: none; }        /* plus de bouton « baisser le panneau » */
```

Le nom de la carte était en haut du panneau (dans `.card-info`). Sur PC, on l'affiche **sous la carte**. Dans `Showcase.tsx` :

```tsx
{card && <p className="card-caption">{card.name}</p>}
```

Ce paragraphe existe toujours, mais `pokemon.css` le cache sur téléphone (`display: none`) et `wide.css` l'affiche sur PC (`display: block`).

---

## 7. Bonus : des lignes aux couleurs du Pokémon (téléphone et PC)

Dans le panneau « Dégâts subis », la pastille ×4 était calée sur le petit titre (« Très vulnérable »), pas sur les types : elle avait l'air de flotter en haut. Deux changements dans `pokemon.css` :

**1. La pastille est centrée en hauteur.**

```css
.row { align-items: center; }   /* avant : start (en haut) */
```

Chaque ligne est une petite grille (pastille | titre + types). `align-items: center` centre la pastille par rapport au bloc titre + types.

**2. Une ligne fine entre deux groupes.**

```css
.row + .row::before {
  content: "";
  position: absolute;
  left: 10%;
  right: 10%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--glow) 30%, var(--glow-2) 70%, transparent);
  opacity: 0.45;
}
```

- `.row + .row` : « une ligne qui suit une autre ligne ». La première n'a donc pas de trait au-dessus d'elle.
- `::before` : un pseudo-élément, une couche décorative sans HTML en plus.
- `left: 10%; right: 10%` : le trait ne va pas d'un bord à l'autre.
- Le dégradé part de transparent, passe par la couleur du 1er type (`--glow`) puis du 2e (`--glow-2`), et redevient transparent : le trait s'efface vers les bords. Ces deux variables sont celles du halo de fond, réglées dans `App.tsx`. Pour Carchacrok, le trait va du bleu (Dragon) à l'orange (Sol).

---

## 8. Comment tester

1. `npm run dev`, puis ouvre le site dans le navigateur.
2. Rétrécis la fenêtre doucement : à 900 px, tout repasse sur une colonne.
3. Plus précis : **F12** → l'icône téléphone/tablette (ou **Ctrl+Maj+M**). Tu peux choisir un iPhone ou taper une largeur exacte.

---

## ✋ À toi de jouer

**Exercice 1 : une carte plus grande (facile)**

Dans `wide.css`, passe `--card-w` de `340px` à `400px`. Qu'est-ce qui change à droite ?

<details>
<summary>Réponse</summary>

La carte grandit, et la colonne de droite rétrécit d'autant, puisqu'elle prend « ce qui reste » (`1fr`). La grille se sert de la même variable pour la largeur de la carte et pour la 1re colonne : les deux restent toujours d'accord.
</details>

**Exercice 2 : changer le point de rupture (facile)**

Remplace `900px` par `1100px` en haut de `wide.css`. Rétrécis la fenêtre : où se fait la bascule ?

<details>
<summary>Réponse</summary>

Les deux colonnes n'apparaissent plus qu'à partir de 1 100 px. Entre 720 et 1 100 px, tu retrouves la colonne de 460 px. Remets `900px`.
</details>

**Exercice 3 : un trait plus visible (facile)**

Dans `pokemon.css`, passe l'`opacity` de `.row + .row::before` de `0.45` à `0.9`, et `left` / `right` de `10%` à `0`. Tu préfères ?

<details>
<summary>Réponse</summary>

Le trait devient franc et va d'un bord à l'autre. C'est une question de goût : remets les valeurs qui te plaisent le plus.
</details>

**Exercice 4 : la carte à droite (moyen)**

Fais passer la carte à droite et le reste à gauche. Indice : il faut changer `grid-template-columns` et les deux `grid-column`.

<details>
<summary>Réponse</summary>

```css
.pokemon { /* … */ grid-template-columns: minmax(0, 1fr) var(--card-w); }
.pokemon > * { grid-column: 1; /* … */ }
.pokemon > .stage { grid-column: 2; }
```

L'ordre dans le code React ne change pas : c'est la grille qui décide où chaque bloc s'affiche.
</details>

---

⬅️ Précédent : [Phase 6, les statistiques](06-statistiques.md) · ➡️ Suite : [Phase 8, les cas particuliers](08-cas-particuliers.md)
