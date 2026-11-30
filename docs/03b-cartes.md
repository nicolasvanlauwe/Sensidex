# Phase 3b : les cartes Pokémon

> **Objectif de la phase :** remplacer l'illustration par de vraies cartes du jeu de cartes, comme dans la maquette.
> **Ce que tu vois à la fin :** sur la fiche d'un Pokémon, **une** vraie carte tirée au hasard, avec l'effet holographique. Le panneau des faiblesses chevauche son bas.

---

## 1. Le choix : une requête en direct, des cartes au hasard

Au départ, on voulait afficher **la carte la plus chère** en premier. En testant TCGdex, on a découvert que c'était très coûteux :

- TCGdex ne sait **pas trier par prix** (on a essayé : il ignore la demande) ;
- le prix n'est donné que **carte par carte**. Pour classer les 112 cartes de Dracaufeu, il faut 112 requêtes. Pour tous les Pokémon, environ 20 000.

Il aurait fallu un script de préparation qui tourne une demi-heure. On a choisi plus simple :

| | Avec les prix (abandonné) | Au hasard (choisi) |
|---|---|---|
| Préparation | Un script de 15 à 30 minutes | Aucune |
| Requêtes par fiche | 0 (tout est préparé) | **1** |
| Nouvelles cartes | Il faut relancer le script | Elles apparaissent toutes seules |
| Carte affichée | La plus chère | Une au hasard, différente à chaque visite |

Avec une seule requête de 0,2 seconde, plus besoin de rien préparer : le site demande les cartes à TCGdex **au moment où on ouvre une fiche**, et en affiche **une seule**, tirée au hasard. Bonus : on découvre une carte différente à chaque visite.

*(Une première version montrait 8 cartes dans un carrousel, comme la maquette. On a préféré une seule carte : c'est plus simple, plus léger à charger sur téléphone, et la carte sert juste à reconnaître le Pokémon.)*

Les **faiblesses**, elles, restent calculées sur ton appareil, sans Internet. Si TCGdex est en panne, le site marche quand même, avec l'illustration officielle à la place de la carte.

---

## 2. Ce qui a été ajouté

```
src/
├── lib/
│   ├── cards.ts                ← NOUVEAU : télécharger les cartes et les ranger par onglet
│   └── __tests__/cards.test.ts ← NOUVEAU : 7 tests
├── components/
│   ├── Showcase.tsx            ← NOUVEAU : la « vitrine » (carte ou illustration + panneau)
│   ├── PokemonCard.tsx         ← NOUVEAU : une carte avec l'effet holo, reprise de la maquette
│   ├── PokemonView.tsx         ← utilise maintenant Showcase
│   └── WeaknessPanel.tsx       ← accepte un en-tête (nom de la carte, bouton)
└── styles/
    └── cards.css               ← NOUVEAU : le CSS des cartes, repris de la maquette
```

---

## 3. Télécharger les cartes (`lib/cards.ts`)

### La requête (ligne 64)

```ts
const res = await fetch(`${API}?dexId=eq:${dex}`);
const list = await res.json();
```

`fetch` demande une adresse sur Internet. Ici : « toutes les cartes françaises du Pokémon n°6 ». Le mot `await` veut dire « attends la réponse avant de continuer ». Une fonction qui contient des `await` doit être marquée `async`.

On garde ensuite seulement les cartes qui ont une image, et on les mélange.

### Le mélange (ligne 48)

C'est l'**algorithme de Fisher-Yates**, la façon correcte de mélanger une liste :

```ts
for (let i = a.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1)); // une position au hasard parmi 0..i
  [a[i], a[j]] = [a[j], a[i]];                    // on échange les deux cartes
}
```

On part de la fin : on échange la dernière carte avec une carte au hasard (elle-même comprise), puis l'avant-dernière, et ainsi de suite. Chaque ordre possible a exactement la même chance de sortir.

### Le cache (ligne 58)

```ts
const cache = new Map<number, Card[]>();
```

Une fois les cartes de Dracaufeu téléchargées, on les garde en mémoire. Quand on passe de l'onglet Dracaufeu à l'onglet Méga X, pas de nouvelle requête : c'est instantané. Ça garde aussi la même carte tant que tu restes sur le site (elle change si tu recharges la page).

### En cas de problème

```ts
try {
  // … la requête …
} catch {
  return []; // pas de réseau, TCGdex en panne… on gardera l'illustration
}
```

`try { … } catch { … }` veut dire : « essaie ce bloc, et s'il plante, fais plutôt ça ». Sans ça, une coupure de réseau ferait planter la fiche.

### L'image en JPEG (ligne 14)

```ts
export const cardImage = (card: Card) => `${card.image}/high.jpg`;
```

TCGdex propose chaque image en WebP, PNG et JPEG. Le WebP est le plus léger, mais on a vu en phase 2 que ton téléphone avait eu du mal avec. Le JPEG est lisible partout, pour à peine plus de poids (environ 100 Ko par carte).

---

## 4. Ranger chaque carte dans le bon onglet (ligne 27)

TCGdex donne **toutes** les cartes du n°6 ensemble, Méga-Dracaufeu compris. Il faut trier, et on n'a que le **nom** de la carte. `groupIndexForCard` fonctionne en 3 étapes :

**Étape 1 : chercher le nom d'une forme alternative dans le nom de la carte.**

```
« Méga-Dracaufeu X-ex »  →  normalisé : « mega dracaufeu x ex »
contient « mega dracaufeu x » ?  → oui → onglet Méga X
```

On réutilise `normalize` de la recherche (phase 1) : sans accents, sans ponctuation. Grâce à ça, « Goupix d'Alola » et « Goupix d’Alola » (deux apostrophes différentes !) sont reconnus pareil.

On teste les noms **les plus longs d'abord**. Sinon « Dracaufeu » serait trouvé dans « Méga-Dracaufeu X » avant le bon nom.

On entoure les noms d'espaces (`" mega "`) pour chercher des **mots entiers** : « mega » ne doit pas être trouvé dans « Méganium ».

**Étape 2 : écarter les formes qu'on ne sait pas placer.** (ligne 17)

```ts
const FORM_MARKERS = ["mega", "alola", "galar", "hisui", "paldea", "primo"];
```

Nos données appellent une forme « Tauros de Paldéa Race Combative », mais la carte dit juste « Tauros de Paldea ». L'étape 1 ne la reconnaît pas. Sans l'étape 2, elle tomberait dans l'onglet du Tauros **normal**, qui n'a pas les mêmes types. Ce serait trompeur. Donc si le nom contient un de ces mots, on écarte la carte (on renvoie `-1`).

C'est un choix : **mieux vaut pas de carte qu'une mauvaise carte**. Dans ce cas, l'onglet affiche l'illustration officielle.

**Étape 3 : sinon, c'est la forme de base.** « Dracaufeu VMAX », « Dracaufeu de Blaine », « Motisma-ex »… vont dans le premier onglet.

### Choisir LA carte d'un onglet (ligne 83)

```ts
export function cardForGroup(cards, groups, index) {
  return cards.find((c) => groupIndexForCard(c.name, groups) === index) ?? null;
}
```

`find` parcourt la liste et renvoie **le premier** élément qui convient (ou `undefined` s'il n'y en a aucun, qu'on transforme en `null` avec `??`). Comme la liste a été mélangée juste après le téléchargement, « la première carte qui convient », c'est en fait **une carte au hasard**.

---

## 5. La vitrine (`Showcase.tsx`)

### Un hook maison : `useCards` (ligne 16)

Un **hook** est une fonction qui commence par `use` et qui utilise d'autres hooks (`useState`, `useEffect`…). On en a fabriqué un pour « aller chercher les cartes » :

```tsx
function useCards(dex: number): Card[] | null {
  const [cards, setCards] = useState(() => cachedCards(dex) ?? null);

  useEffect(() => {
    let stillHere = true;
    fetchCards(dex).then((c) => stillHere && setCards(c));
    return () => { stillHere = false; };
  }, [dex]);

  return cards;
}
```

- **`useEffect`** sert à faire quelque chose **après** l'affichage, ici lancer la requête. Le `[dex]` à la fin veut dire « recommence si `dex` change ».
- **`.then(…)`** : « quand la réponse arrive, fais ça ». C'est l'équivalent de `await` quand on ne peut pas l'utiliser directement.
- **Le piège de `stillHere`** : imagine que tu ouvres Dracaufeu, puis tout de suite Pikachu. La réponse de Dracaufeu peut arriver **après** : sans précaution, elle afficherait les cartes de Dracaufeu sur la fiche de Pikachu ! La fonction renvoyée par `useEffect` (`return () => …`) s'exécute quand on quitte la fiche. Elle passe `stillHere` à `false`, et la réponse tardive est ignorée.

`useCards` renvoie `null` tant que la réponse n'est pas arrivée. `Showcase` choisit ensuite quoi afficher :

| `cards` vaut… | On affiche |
|---|---|
| `null` (pas encore arrivées) | Un emplacement de carte qui « respire » |
| une liste avec une carte pour cet onglet | La carte |
| aucune carte pour cet onglet (ou pas de réseau) | L'illustration officielle |

### La mémoire de la vitrine (ligne 38)

```tsx
const [lowered, setLowered] = useState(false); // le panneau est-il baissé ?
```

Le bouton en forme de flèche, dans l'en-tête du panneau, inverse cette valeur (`setLowered(!lowered)`). Quand elle vaut `true`, le panneau reçoit la classe `is-lowered` : sa marge négative passe à 0, et on voit toute la carte.

Dans `PokemonView.tsx`, `<Showcase key={shown.id} … />` : en changeant de Pokémon ou d'onglet, la `key` change. React recrée donc une vitrine neuve, avec le panneau remonté (voir la `key` en phase 3a).

---

## 6. La carte et son effet holo (`PokemonCard.tsx`)

C'est la carte de la maquette, traduite en React. Deux couches transparentes sont posées sur l'image (`::before` = arc-en-ciel, `::after` = reflet blanc), placées selon les variables CSS `--mx` et `--my`.

- **Sur ordinateur**, la fonction `onPointerMove` calcule où est la souris sur la carte (de 0 à 1) et règle ces variables. La carte s'incline et le reflet suit. Quand la souris s'en va, `onPointerLeave` remet tout droit.
- **Sur téléphone**, il n'y a pas de souris : le reflet balaie la carte tout seul grâce à une animation (`cards.css`, ligne 92). La carte ne s'incline pas : pas de 3D sur téléphone (voir la section 7 bis).

```tsx
el.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);  // x = 0 → -11°, x = 1 → +11°
```

Le `perspective: 900px` du cadre (`.card-frame`) est indispensable : sans lui, la rotation 3D paraîtrait plate.

Pendant que l'image arrive, la carte porte la classe `is-loading` : l'image reste invisible et la carte « respire » (la même animation que l'emplacement de chargement). Quand l'image est arrivée, `onLoad` passe `loaded` à `true` et l'image apparaît en fondu.

---

## 7. Le bug des cartes invisibles (encore !)

Au premier essai (quand il y avait encore un carrousel de 8 cartes), le panneau affichait bien « Dracaufeu GX, 1 / 8 »… mais aucune carte à l'écran. Les données étaient là, les images chargées, et pourtant rien.

En mesurant les éléments dans le navigateur, on a trouvé ceci :

```
largeur de l'écran :      504 px
largeur du carrousel :  2 338 px   ← !!
position de la carte :  1 043 px   ← hors de l'écran, à droite
```

La fiche place l'illustration dans une **grille CSS** (`display: grid`). Par défaut, une colonne de grille **s'élargit pour contenir tout son contenu**. Or le contenu, c'est une rangée de 8 cartes côte à côte, soit plus de 2 000 px. La colonne s'est élargie, et les cartes sont parties hors de l'écran.

La correction tient en une ligne (`pokemon.css`, ligne 89). On l'a gardée même sans carrousel, par sécurité :

```css
grid-template-columns: minmax(0, 1fr);
```

Ça veut dire : « une colonne qui prend la place disponible (`1fr`), mais qui a le droit de rétrécir jusqu'à 0 ». Le carrousel reste alors à la largeur de l'écran, et c'est lui qui défile à l'intérieur.

C'est l'un des pièges CSS les plus courants. Retiens-le : **un élément qui défile horizontalement, placé dans une grille ou un flex, a souvent besoin de `minmax(0, 1fr)` ou de `min-width: 0`.**

---

## 7 bis. Des cartes qui disparaissent sur téléphone (correction après la mise en ligne)

Sur téléphone, certaines cartes ne s'affichaient pas, de temps en temps. J'ai d'abord vérifié les images chez TCGdex : aucune n'était cassée sur 212 essais. Le problème venait du **CSS**. La carte combinait trois choses connues pour faire disparaître des éléments sur les navigateurs mobiles (surtout Safari sur iPhone) :

1. une **transformation 3D**, même au repos (`rotateX(0) rotateY(0)` dans un cadre avec `perspective`) ;
2. un **masque** (`-webkit-mask-image`), une ancienne astuce pour garder les coins arrondis sur Safari ;
3. une **animation** de reflet qui tourne en continu.

Les corrections dans `cards.css` :

- sur écran tactile (`@media (hover: none)`), plus de 3D (`transform: none`, `perspective: none`) : de toute façon, on ne peut pas incliner la carte au doigt ;
- plus de masque : c'est l'image elle-même qui a les coins arrondis (`border-radius: inherit`) ;
- `isolation: isolate` garde les reflets à l'intérieur de la carte.

Et un **plan B** au cas où une image ne se charge vraiment pas (`Showcase.tsx`) : l'événement `onError` de l'image ajoute la carte à une liste `broken`, et le site prend la carte suivante de l'onglet. Après 3 échecs, TCGdex a sans doute un souci : on affiche l'illustration.

Je l'ai vérifié en faisant échouer exprès les images dans Chrome : 2 échecs → une autre carte s'affiche ; tout en panne → l'illustration, après 3 essais.

---

## 7 ter. Des cartes mal cadrées (la série e-Card)

Sur une carte d'Abra, le bord jaune était énorme à gauche et coupé à droite. Le site n'y était pour rien : c'est **l'image elle-même**, chez TCGdex, qui est mal scannée. En affichant côte à côte une carte de chaque série, on a vu que **toute la série e-Card** (Expedition, Aquapolis, Skyridge, 2002-2003) a ce défaut, et aucune autre.

La correction, dans `lib/cards.ts` : une fonction `isDisplayable` décide si une carte peut être affichée. Il lui faut un nom et une image, et l'image ne doit pas venir d'une série de la liste `BAD_SCAN_SERIES`. On reconnaît la série dans l'adresse de l'image : `…/fr/ecard/ecard1/93`. Si un jour une autre série pose problème, il suffira de l'ajouter à la liste.

---

## 8. Les limites actuelles

- **Carte au hasard** : on ne choisit pas la « meilleure » carte. Parfois, ce sera une carte toute simple de 1999.
- Les formes que l'étape 2 écarte (Tauros de Paldéa, Darumacho de Galar…) n'ont pas de carte, juste l'illustration.
- Les cartes ont besoin d'Internet. Sans réseau, on voit l'illustration… si elle est déjà en mémoire du navigateur.

---

## ✋ À toi de jouer

Lance `npm run dev`.

**Exercice 1 : une plus grande carte (facile)**

Dans `src/styles/cards.css`, ligne 4, la largeur est `--card-w: min(64vw, 280px);`. Remplace 280px par 340px. Ouvre une fiche sur ordinateur, puis en mode téléphone (`F12` puis l'icône téléphone). La carte grandit-elle dans les deux cas ? Pourquoi ?

<details>
<summary>Réponse</summary>

Sur un ordinateur, au-delà de 720 px de large, c'est la ligne 7 (`--card-w: 300px`) qui s'applique : il faut aussi la changer pour voir une différence. Sur un téléphone de 390 px, 64 % de l'écran (`64vw`) = 250 px, plus petit que 280 comme que 340 : `min()` garde la plus petite valeur, donc rien ne change. Remets 280px.
</details>

**Exercice 2 : toujours la même carte (facile)**

Dans `fetchCards` (ligne 64), trouve `shuffle(…)` et retire-le pour garder l'ordre de TCGdex :

```ts
const cards = list.filter((c): c is Card => Boolean(c.id && c.name && c.image));
```

Recharge plusieurs fois la fiche de Dracaufeu : la carte change-t-elle encore ? Remets `shuffle` ensuite.

<details>
<summary>Réponse</summary>

Non, c'est toujours la même : la première de la liste de TCGdex, rangée par extension, donc souvent une vieille carte. Le mélange rend le site plus vivant.
</details>

**Exercice 3 : provoquer la panne (moyen)**

Dans `cards.ts`, ligne 11, change l'adresse de l'API en ajoutant une faute : `https://api.tcgdex.net/v2/fr/cartes`. Ouvre une fiche. Que se passe-t-il ? Quelle ligne de code a évité que le site plante ?

<details>
<summary>Réponse</summary>

On voit l'illustration officielle au lieu des cartes, et les faiblesses s'affichent normalement. TCGdex répond « page introuvable » (erreur 404), donc `res.ok` est faux et `fetchCards` renvoie une liste vide. Si le réseau était complètement coupé, c'est le `catch` qui renverrait la liste vide. Remets la bonne adresse !
</details>

**Exercice 4 : un nouveau test (moyen)**

Dans `src/lib/__tests__/cards.test.ts`, ajoute un test qui vérifie que la carte « Miaouss de Galar » va dans un onglet qui n'est pas le premier (Miaouss = n°52).

<details>
<summary>Réponse</summary>

```ts
it("Miaouss de Galar a son onglet", () => {
  expect(groupIndexForCard("Miaouss de Galar", formGroups(52))).toBeGreaterThan(0);
});
```
</details>

---

⬅️ Précédent : [Phase 3a, l'interface React](03a-interface-react.md) · ➡️ Suite : [Phase 3c, les talents](03c-talents.md)
