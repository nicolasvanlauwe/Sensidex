# Phase 4a : un lien pour chaque Pokémon

> **Objectif :** que l'adresse de la page change avec le Pokémon affiché.
> **Ce que tu vois à la fin :** tu cherches Dracaufeu, l'adresse devient `localhost:5173/dracaufeu` et l'onglet du navigateur affiche « Dracaufeu · Sensidex ». Tu peux envoyer ce lien à un ami, et le bouton retour ramène au Pokémon précédent.

---

## 1. Le problème

Avant cette phase, l'adresse restait `localhost:5173` quoi qu'on fasse. Conséquences :

- impossible de partager un Pokémon : le lien ouvrait toujours l'accueil ;
- le bouton **retour** du téléphone quittait le site au lieu de revenir au Pokémon précédent ;
- en rechargeant la page (F5), on perdait le Pokémon affiché.

La raison : le Pokémon choisi était rangé **uniquement dans la mémoire de React** (`useState`). Le navigateur, lui, n'en savait rien.

## 2. L'idée : l'adresse devient la mémoire

On range maintenant le Pokémon **dans l'adresse** : `/dracaufeu`. Ça marche dans les deux sens :

- **on choisit un Pokémon** → on change l'adresse ;
- **l'adresse change** (lien ouvert, bouton retour) → on affiche le bon Pokémon.

### Une adresse, c'est quoi exactement ?

```
http://localhost:5173/mega-dracaufeu-x
└─────────┬─────────┘└───────┬───────┘
     le site            le chemin (pathname)
```

Le **chemin** est la partie après le nom du site. En JavaScript, on le lit avec `window.location.pathname`.

### Mais il n'y a pas de fichier `mega-dracaufeu-x` !

Exact. Sur un site classique, chaque adresse est un fichier. Chez nous, il n'y a qu'**une seule page** (`index.html`), et React affiche ce qu'il faut selon l'adresse. On appelle ça une **SPA** (*Single Page Application*, application d'une seule page).

Pour que ça marche, le serveur doit renvoyer `index.html` pour **n'importe quelle** adresse. Vite le fait tout seul avec `npm run dev`. Pour la mise en ligne (phase 5), il faudra une petite ligne de réglage chez l'hébergeur.

---

## 3. Transformer un nom en adresse : `src/lib/url.ts`

Une adresse ne doit contenir ni espace, ni accent, ni symbole bizarre. La fonction `toUrlSlug` (ligne 7) nettoie le nom français :

| Nom | Adresse |
|---|---|
| Dracaufeu | `dracaufeu` |
| Méga-Dracaufeu X | `mega-dracaufeu-x` |
| Goupix d’Alola | `goupix-d-alola` |
| Nidoran♀ / Nidoran♂ | `nidoran-f` / `nidoran-m` |
| Type:0 | `type-0` |

Elle fait ça en enchaînant des **`replace`** (remplacements), une étape par ligne :

```ts
text
  .replace(/♀/g, "-f")                // ♀ devient -f (sinon les deux Nidoran auraient la même adresse !)
  .normalize("NFD")                   // « é » devient « e » + un accent séparé…
  .replace(/[̀-ͯ]/g, "")    // …et on jette les accents séparés
  .toLowerCase()                      // tout en minuscules
  .replace(/[^a-z0-9]+/g, "-")        // tout ce qui n'est pas lettre ou chiffre devient un tiret
```

Les `/…/g` sont des **expressions régulières** : des « motifs » de texte à chercher. `[^a-z0-9]+` veut dire « un ou plusieurs caractères qui ne sont **pas** (`^`) une lettre de a à z ou un chiffre ». Le `g` veut dire « partout dans le texte », pas seulement la première fois.

### Les trois fonctions utiles

```ts
pathFor(dracaufeu)              // "/dracaufeu"
pathFor(null)                   // "/"  (l'accueil)

pokemonFromPath("/dracaufeu")   // le Pokémon Dracaufeu
pokemonFromPath("/")            // null       → l'accueil
pokemonFromPath("/pikachouille")// undefined  → personne ne s'appelle comme ça
```

`pokemonFromPath` (ligne 33) est **tolérante** : elle repasse ce qu'on lui donne dans `toUrlSlug`, donc `/Dracaufeu`, `/évoli/` ou même le nom anglais `/charizard` fonctionnent aussi.

`null` et `undefined` veulent tous les deux dire « rien », mais on s'en sert ici pour distinguer deux cas : « c'est l'accueil » et « adresse inconnue ».

---

## 4. L'historique du navigateur

Le navigateur garde une **pile** des pages visitées. Le bouton retour remonte dans cette pile. On peut la modifier avec deux fonctions :

| Fonction | Ce qu'elle fait | Bouton retour ensuite |
|---|---|---|
| `history.pushState(null, "", "/pikachu")` | **Ajoute** une étape et change l'adresse | Revient à l'adresse d'avant |
| `history.replaceState(null, "", "/pikachu")` | **Remplace** l'étape actuelle | Saute directement à l'étape d'encore avant |

Aucune des deux ne recharge la page : elles changent seulement l'adresse affichée.

Quand l'utilisateur appuie sur retour ou suivant, le navigateur change l'adresse et déclenche l'événement **`popstate`**. C'est à nous de l'écouter pour afficher le bon Pokémon.

### Qui utilise quoi ?

- **Recherche d'un Pokémon** → `pushState` : c'est une nouvelle « page », le retour doit pouvoir y revenir.
- **Clic sur un onglet de forme** (Méga X…) → `replaceState` : changer d'onglet n'est pas changer de page. Comme ça, le retour ramène au Pokémon précédent, pas à l'onglet précédent.
- **Adresse à corriger** (`/pikachouille` → `/`) → `replaceState`, pour ne pas laisser l'adresse fausse dans l'historique.

---

## 5. Notre propre hook : `src/hooks/useUrlPokemon.ts`

Tout ça est rangé dans un **hook maison**. Un hook est une fonction qui commence par `use` et qui utilise d'autres hooks (`useState`, `useEffect`). Ça permet de ranger une logique compliquée dans une boîte, et de garder `App.tsx` simple :

```tsx
// App.tsx, ligne 10
const [selected, go] = useUrlPokemon();
```

Ça ressemble à `useState`, exprès ! `selected` est le Pokémon affiché, `go` permet d'en changer. La différence : `go` met **aussi** l'adresse à jour.

```tsx
go(pikachu);                     // affiche Pikachu, adresse /pikachu (pushState)
go(null);                        // retour à l'accueil, adresse /
go(megaX, { replace: true });    // onglet Méga X (replaceState)
```

### À l'intérieur du hook

**Au chargement (ligne 26) :**

```ts
const [pokemon, setPokemon] = useState(readUrl);
```

On donne à `useState` une **fonction** (`readUrl`, sans parenthèses) au lieu d'une valeur. React l'appelle une seule fois, au démarrage, pour obtenir la valeur de départ : le Pokémon lu dans l'adresse.

**Le bouton retour (ligne 29) :**

```ts
useEffect(() => {
  const onPopState = () => setPokemon(readUrl());
  window.addEventListener("popstate", onPopState);
  return () => window.removeEventListener("popstate", onPopState);
}, []);
```

- `addEventListener` : « quand l'événement `popstate` arrive, appelle `onPopState` ».
- Le `return` donne à React une fonction de **ménage**, appelée si le composant disparaît. Sans elle, l'écouteur resterait branché pour rien.
- `[]` : aucune dépendance, l'effet ne tourne qu'une fois.

**Le titre de l'onglet (ligne 36) :**

```ts
useEffect(() => {
  document.title = pokemon ? `${pokemon.fr} · Sensidex` : "Sensidex";
}, [pokemon]);
```

Il se relance à chaque changement de Pokémon, grâce à la dépendance `[pokemon]`.

### Les formes regroupées

Keldeo Décidé est identique en combat à Keldeo Normal, donc il est dans le même onglet. Si quelqu'un ouvre `/keldeo-decide`, on corrige l'adresse en `/keldeo-normal`. Pour ça, la nouvelle fonction `tabLeader` (dans `forms.ts`) renvoie la forme qui représente l'onglet. Résultat : **une seule adresse par onglet**.

> ℹ️ À l'écriture de cette phase, c'était Méga-Dracaufeu Y qui était regroupé avec Dracaufeu (mêmes types). Depuis la phase 6, il a son propre onglet et sa propre adresse, car ses stats sont différentes.

---

## 6. Les tests : `src/lib/__tests__/url.test.ts`

7 nouveaux tests (46 au total), dont deux qui vérifient **tous** les Pokémon d'un coup :

- **« chaque Pokémon a une adresse unique »** : on fabrique les 1 237 adresses, on les met dans un `Set` (une collection qui supprime les doublons), et on vérifie qu'il en reste 1 237. Si un jour deux Pokémon avaient le même nom français, ce test le signalerait.
- **« aller-retour »** : pour chaque Pokémon, on fabrique son adresse, puis on relit l'adresse, et on doit retomber sur le même Pokémon.

Le hook lui-même n'est pas testé automatiquement : je l'ai vérifié dans un vrai navigateur (ouvrir un lien, cliquer sur les onglets, retour, suivant, adresse inconnue).

---

## ✋ À toi de jouer

**Exercice 1 : jouer avec l'adresse (facile)**

Lance `npm run dev`, puis tape directement dans la barre d'adresse :

1. `localhost:5173/pikachu`
2. `localhost:5173/KELDEO-DECIDE`
3. `localhost:5173/bulbasaur`
4. `localhost:5173/pikachouille`

Que devient l'adresse à chaque fois, et pourquoi ?

<details>
<summary>Réponse</summary>

1. Elle reste `/pikachu`.
2. Elle devient `/keldeo-normal` : les majuscules sont tolérées, et Keldeo Décidé est dans l'onglet de Keldeo Normal.
3. Elle devient `/bulbizarre` : le nom anglais est reconnu, puis remplacé par l'adresse française.
4. Elle devient `/` : aucun Pokémon ne s'appelle comme ça, on retourne à l'accueil.
</details>

**Exercice 2 : changer le titre (facile)**

Dans `useUrlPokemon.ts`, change le titre pour qu'il affiche aussi le numéro de Pokédex : « Dracaufeu (#0006) · Sensidex ». Indice : la fonction `dexLabel` existe déjà dans `lib/pokemon.ts`.

<details>
<summary>Réponse</summary>

```ts
import { dexLabel, type Pokemon } from "../lib/pokemon";
// …
document.title = pokemon ? `${pokemon.fr} (${dexLabel(pokemon.dex)}) · Sensidex` : "Sensidex";
```
</details>

**Exercice 3 : push ou replace ? (moyen)**

Dans `App.tsx`, remplace `go(p, { replace: true })` par `go(p)` (ligne 38). Ouvre Motisma, clique sur 3 onglets différents, puis appuie plusieurs fois sur retour. Qu'est-ce qui change ? Lequel préfères-tu ? Remets comme avant (ou pas, c'est ton site !).

<details>
<summary>Réponse</summary>

Chaque clic sur un onglet ajoute maintenant une étape dans l'historique : il faut appuyer 3 fois sur retour pour quitter Motisma. Avec `replace`, un seul appui suffit.
</details>

---

⬅️ Précédent : [Phase 3c, les talents](03c-talents.md) · ➡️ Suite : [Phase 4b, les recherches récentes](04b-recents.md)
