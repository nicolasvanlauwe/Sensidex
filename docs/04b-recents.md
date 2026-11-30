# Phase 4b : les recherches récentes

> **Objectif :** retrouver en un clic les Pokémon qu'on a regardés dernièrement.
> **Ce que tu vois à la fin :** sur l'accueil, un bloc « Récemment consultés » avec les 6 derniers Pokémon (petite image + nom) et un bouton « Effacer ». La liste reste là même après avoir fermé le navigateur.

---

## 1. Se souvenir sans serveur : le `localStorage`

Notre site n'a pas de serveur ni de comptes. Pour se souvenir de quelque chose d'une visite à l'autre, on utilise le **`localStorage`** : un petit tiroir de rangement que chaque navigateur donne à chaque site.

```js
localStorage.setItem("prenom", "Sacha");   // ranger
localStorage.getItem("prenom");            // relire → "Sacha" (même après avoir fermé le navigateur)
localStorage.removeItem("prenom");         // jeter
```

À savoir :

- **Il ne range que du texte.** Pour ranger une liste, il faut d'abord la transformer en texte (voir plus bas).
- **Chaque navigateur a le sien.** Tes récents sur ton téléphone ne sont pas ceux de ton ordinateur, ni ceux de tes amis. Rien n'est envoyé sur Internet.
- **Il peut être interdit** : certains navigateurs le bloquent en navigation privée. Notre code doit donc survivre à ça.

Tu peux voir son contenu : dans Chrome, F12 → onglet **Application** → **Local storage** → `localhost:5173`. Tu y trouveras `sensidex:recents`.

---

## 2. La logique : `src/lib/recents.ts`

Comme d'habitude, la logique est séparée de l'affichage, ce qui permet de la tester.

### Ajouter un Pokémon : `addRecent` (ligne 14)

```ts
return [p, ...list.filter((r) => r.dex !== p.dex)].slice(0, max);
```

Trois étapes en une ligne, à lire de l'intérieur vers l'extérieur :

1. `list.filter((r) => r.dex !== p.dex)` : on retire ce Pokémon s'il était déjà dans la liste, pour éviter les doublons. On compare le **numéro de Pokédex** : si tu regardes Dracaufeu puis Méga-Dracaufeu X, seule la dernière forme est gardée, pour ne pas remplir la liste avec les 6 formes de Motisma.
2. `[p, ...reste]` : on met le nouveau en **tête**. Les `...` « déversent » les éléments d'une liste dans une autre.
3. `.slice(0, max)` : on ne garde que les 6 premiers. Le plus ancien sort.

```ts
addRecent([évoli, pikachu, mew], pikachu)   // → [pikachu, évoli, mew]
```

### Liste ↔ texte : `JSON.stringify` et `JSON.parse`

Le `localStorage` ne range que du texte. On ne range pas les Pokémon entiers, seulement leurs identifiants :

```ts
serializeRecents([pikachu, megaX])   // '["pikachu","charizard-mega-x"]'
parseRecents('["pikachu","charizard-mega-x"]')   // [pikachu, megaX]
```

- `JSON.stringify(valeur)` : transforme une liste ou un objet en texte JSON ;
- `JSON.parse(texte)` : l'inverse.

### Ne jamais faire confiance à ce qu'on relit (ligne 25)

Le texte rangé peut être abîmé : quelqu'un l'a modifié à la main, ou une ancienne version du site rangeait autre chose. `parseRecents` est donc prudente :

- texte absent → liste vide ;
- pas du JSON (`JSON.parse` plante) → le `catch` renvoie une liste vide ;
- pas une liste → liste vide ;
- un identifiant inconnu (`"pikachouille"`) → ignoré.

```ts
.filter((p): p is Pokemon => p !== undefined)
```

Ce `filter` retire les `undefined` (les Pokémon introuvables). Le morceau `p is Pokemon` dit à TypeScript : « après ce tri, il ne reste que de vrais Pokémon ».

### Ranger et relire : `loadRecents` et `saveRecents` (lignes 44 et 52)

Elles appellent le `localStorage` à l'intérieur d'un `try/catch`. S'il est interdit, le site marche quand même : il oublie juste les récents.

---

## 3. Le hook : `src/hooks/useRecents.ts`

```tsx
// App.tsx, ligne 14
const [recents, clearRecents] = useRecents(selected);
```

On donne au hook le Pokémon affiché, et il s'occupe de tout. À l'intérieur, trois morceaux :

**1. Relire au démarrage (ligne 12)**

```ts
const [recents, setRecents] = useState(loadRecents);
```

Même astuce qu'en 4a : on donne la **fonction** `loadRecents` à `useState`, qui l'appelle une seule fois.

**2. Ajouter le Pokémon affiché (ligne 16)**

```ts
useEffect(() => {
  if (current) setRecents((prev) => addRecent(prev, current));
}, [current]);
```

À chaque changement de Pokémon (recherche, lien ouvert, bouton retour, onglet…), on l'ajoute.

`setRecents((prev) => …)` : au lieu de donner directement la nouvelle valeur, on donne une **fonction** qui reçoit l'ancienne liste (`prev`) et renvoie la nouvelle. C'est la façon sûre de calculer un état à partir du précédent.

**3. Ranger à chaque changement (ligne 21)**

```ts
useEffect(() => {
  saveRecents(recents);
}, [recents]);
```

Ajout, effacement… peu importe la raison : dès que la liste change, on la range. On n'a pas à y penser ailleurs.

---

## 4. L'affichage : `src/components/Recents.tsx`

```tsx
if (recents.length === 0) return null;
```

Un composant qui renvoie `null` n'affiche **rien**. Première visite ou liste effacée : pas de bloc vide.

Chaque pastille est un bouton avec une petite image et le nom. Au survol, la bordure prend la couleur du premier type du Pokémon, grâce à la variable CSS `--c`.

### Pourquoi les images de Pokémon HOME ?

J'ai d'abord utilisé les petits sprites pixelisés de la barre de recherche. Problème : ils laissent beaucoup de vide autour du Pokémon, et ce vide varie. Carapuce était minuscule, Méga-Dracaufeu X débordait. Les images du jeu **Pokémon HOME** sont bien cadrées, donc toutes les icônes ont la même taille. La nouvelle fonction `iconUrls` (dans `lib/pokemon.ts`) les donne, avec le sprite pixelisé en secours.

---

## 5. Les tests : `src/lib/__tests__/recents.test.ts`

6 nouveaux tests (52 au total) : ajout en tête, pas de doublon, une autre forme remplace l'ancienne, maximum 6, aller-retour liste → texte → liste, et textes abîmés.

On teste `addRecent` et `parseRecents`, mais pas `loadRecents` ni `saveRecents` : les tests tournent dans Node, hors du navigateur, et le `localStorage` n'y existe pas. C'est pour ça qu'on a séparé la logique (testable) de l'accès au tiroir (vérifié dans un vrai navigateur).

---

## ✋ À toi de jouer

**Exercice 1 : fouiller le tiroir (facile)**

Lance `npm run dev`, regarde 3 Pokémon, puis ouvre F12 → **Application** → **Local storage**. Trouve `sensidex:recents`. Modifie sa valeur à la main en `["mew","pikachouille","pikachu"]` puis recharge la page. Que se passe-t-il ?

<details>
<summary>Réponse</summary>

L'accueil affiche Mew et Pikachu. `pikachouille` n'existe pas, donc `parseRecents` l'ignore sans planter.
</details>

**Exercice 2 : en garder plus (facile)**

Change le site pour qu'il garde les 10 derniers Pokémon au lieu de 6. Lance `npm test` : est-ce qu'un test échoue ?

<details>
<summary>Réponse</summary>

Dans `lib/recents.ts`, ligne 4 : `export const MAX_RECENTS = 10;`. Le test « garde au plus 10 Pokémon » échoue : il n'ajoute que 7 Pokémon, donc la liste en contient 7 et pas 10. Le site marche, c'est le test qui n'est plus adapté : il faudrait lui faire ajouter au moins 11 Pokémon. Tu vois qu'un test qui échoue ne veut pas toujours dire que le code est faux.
</details>

**Exercice 3 : une forme = une entrée (moyen)**

Dans `addRecent`, remplace `r.dex !== p.dex` par `r.id !== p.id`. Ouvre Motisma et clique sur ses onglets, puis reviens à l'accueil. Qu'est-ce qui change ? Lance `npm test` : quel test échoue ? Remets comme avant.

<details>
<summary>Réponse</summary>

Chaque forme de Motisma devient une entrée à part : la liste se remplit de Motisma. Le test « une autre forme remplace l'ancienne » échoue, puisque Dracaufeu et Méga-Dracaufeu X sont maintenant tous les deux dans la liste.
</details>

---

⬅️ Précédent : [Phase 4a, un lien pour chaque Pokémon](04a-liens.md) · ➡️ Suite : [Phase 4c, les petits détails](04c-details.md)
