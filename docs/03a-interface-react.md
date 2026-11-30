# Phase 3a : l'interface React

> **Objectif de la phase :** transformer la maquette en vrai site qui marche.
> ℹ️ Depuis la phase 3b, l'illustration ne sert plus que de secours quand il n'y a pas de carte : voir [03b](03b-cartes.md).
>
> **Ce que tu vois à la fin :** tu tapes un nom, tu choisis un Pokémon, et sa fiche s'affiche avec ses faiblesses calculées. Il y a une illustration officielle à la place des cartes (elles arrivent en phase 3b).

**Pour voir le site :** dans un terminal ouvert dans `D:\pokesite`, tape `npm run dev`. Vite affiche deux adresses :

```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.42:5173/
```

- `Local` : à ouvrir sur ton PC.
- `Network` : à taper dans le navigateur de **ton téléphone**, s'il est connecté au **même Wi-Fi**. C'est le meilleur moyen de tester le responsive pour de vrai.

Tant que `npm run dev` tourne, chaque fois que tu enregistres un fichier, la page se met à jour toute seule. `Ctrl+C` dans le terminal pour l'arrêter.

---

## 1. Ce qui a été ajouté

```
index.html                  ← la page de départ, presque vide
src/
├── main.tsx                ← allume React et charge le CSS
├── App.tsx                 ← le composant principal : en-tête, accueil ou fiche
├── components/
│   ├── SearchBar.tsx       ← la recherche + la liste de suggestions
│   ├── PokemonView.tsx     ← la fiche d'un Pokémon
│   ├── FormTabs.tsx        ← les onglets des formes
│   ├── WeaknessPanel.tsx   ← le panneau des faiblesses
│   ├── TypeChip.tsx        ← une pastille de type
│   └── FallbackImg.tsx     ← une image avec des adresses de secours
├── lib/
│   ├── forms.ts            ← NOUVEAU : regrouper les formes par types
│   └── css.ts              ← NOUVEAU : petit outil pour les variables CSS
└── styles/
    ├── theme.css           ← le nuancier (couleurs, polices, mode sombre)
    ├── base.css            ← la page, l'en-tête, l'accueil
    ├── search.css          ← la barre de recherche
    └── pokemon.css         ← la fiche
```

Le CSS est celui de la maquette de la phase 2, rangé en 4 fichiers.

---

## 2. Comment la page démarre

1. Le navigateur ouvre `index.html`. Il ne contient qu'une boîte vide : `<div id="root"></div>`.
2. `index.html` charge `src/main.tsx`.
3. `main.tsx` charge la police, les fichiers CSS, puis dit à React : « dessine le composant `App` dans la boîte `root` ».

```tsx
createRoot(document.getElementById("root")!).render(<App />);
```

Tout le reste de la page est dessiné par React.

---

## 3. Les composants React

### C'est quoi, un composant ?

Une **fonction qui renvoie un morceau de page**. Le code qui ressemble à du HTML au milieu du TypeScript s'appelle du **JSX**.

Le plus simple du projet, `TypeChip.tsx` :

```tsx
export function TypeChip({ type, size = "md" }: Props) {
  const info = TYPE_INFO[type];   // { fr: "Feu", color: "#f08a3c", ink: "#432711" }
  return (
    <span className={`chip chip-${size}`} style={cssVars({ "--c": info.color, "--ink": info.ink })}>
      {info.fr}
    </span>
  );
}
```

On l'utilise ensuite comme une balise HTML :

```tsx
<TypeChip type="fire" />            // → une pastille « Feu » orange
<TypeChip type="water" size="lg" /> // → une grande pastille « Eau » bleue
```

Ce qu'on donne à un composant (`type`, `size`) s'appelle des **props** (propriétés). C'est comme les paramètres d'une fonction.

Trois différences avec le HTML :

- `className` au lieu de `class` (car `class` est un mot réservé en JavaScript).
- Les accolades `{ }` permettent de mettre du code : `{info.fr}` affiche le nom du type.
- Pour afficher une liste, on utilise `.map()`, et chaque élément a besoin d'une `key` unique pour que React s'y retrouve :

```tsx
{shown.types.map((t) => <TypeChip key={t} type={t} size="lg" />)}
```

### Qui contient qui

```
App
├── SearchBar
│   └── (pour chaque suggestion) FallbackImg + TypeChip
└── PokemonView                  ← ou l'écran d'accueil si aucun Pokémon n'est choisi
    ├── TypeChip (les types)
    ├── FormTabs                 ← seulement s'il y a plusieurs onglets
    ├── FallbackImg (l'illustration)
    └── WeaknessPanel
        └── TypeChip (beaucoup !)
```

---

## 4. L'état : la mémoire d'un composant

Un composant a parfois besoin de **se souvenir** de quelque chose : le texte tapé, le Pokémon choisi… C'est l'**état** (en anglais *state*), créé avec `useState`.

Dans `App.tsx` (ligne 16) :

```tsx
const [selected, setSelected] = useState<Pokemon | null>(null);
```

- `selected` : le Pokémon affiché (`null` au départ = personne → écran d'accueil).
- `setSelected` : la fonction pour le changer.

> ℹ️ Depuis la phase 4a, le Pokémon est lu dans l'adresse de la page avec le hook `useUrlPokemon`, qui s'utilise comme `useState` : voir [04a](04a-liens.md).

**La règle d'or de React :** quand on appelle `setSelected(pikachu)`, React **redessine** automatiquement le composant avec la nouvelle valeur. On ne modifie jamais la page à la main : on change l'état, et React s'occupe du reste.

```tsx
{selected ? (
  <PokemonView pokemon={selected} onSelect={select} />   // un Pokémon est choisi
) : (
  <section className="welcome">…</section>              // personne : l'accueil
)}
```

`condition ? A : B` veut dire « si la condition est vraie, A, sinon B ».

### Faire remonter une info : les fonctions en props

`SearchBar` sait quand on clique sur une suggestion, mais c'est `App` qui garde le Pokémon choisi. Comment prévenir `App` ? En donnant une **fonction** à `SearchBar` :

```tsx
// Dans App.tsx
<SearchBar onSelect={select} />

// Dans SearchBar.tsx, quand on clique sur une suggestion :
onSelect(p);   // → c'est en fait la fonction « select » d'App qui s'exécute
```

C'est le schéma classique de React : **les données descendent** (props), **les événements remontent** (fonctions en props).

---

## 5. La barre de recherche (`SearchBar.tsx`)

Elle garde 3 choses en mémoire :

```tsx
const [query, setQuery] = useState("");        // le texte tapé
const [open, setOpen] = useState(false);       // la liste est-elle ouverte ?
const [highlight, setHighlight] = useState(0); // quelle suggestion est surlignée
```

À chaque lettre tapée, on relance la recherche de la phase 1 :

```tsx
const results = useMemo(() => search(query, 8), [query]);
```

`useMemo` veut dire : « garde ce résultat en mémoire, et ne recalcule **que si `query` change** ». Sans ça, la recherche serait relancée aussi quand on survole une suggestion, pour rien.

**Le clavier** (ligne 30) : `↓` et `↑` déplacent la surbrillance, `Entrée` choisit, `Échap` ferme.

**Deux détails pour le téléphone :**

- `inputRef.current?.blur()` : après un choix, on retire le curseur du champ, ce qui **referme le clavier** du téléphone.
- `font-size: 16px` dans `search.css` : en dessous de 16 px, l'iPhone **zoome tout seul** sur le champ quand on tape dedans. Agaçant !

**Le piège du clic** : quand on clique sur une suggestion, le champ perd d'abord le focus (`onBlur`), ce qui ferme la liste… avant que le clic n'arrive ! La solution :

```tsx
onPointerDown={(e) => e.preventDefault()}  // « n'enlève pas le focus du champ »
```

> ⚠️ **Mise à jour : ça ne suffisait pas sur iPhone.** Une personne voyait les suggestions, les touchait… et rien ne se passait. Seule la touche loupe du clavier marchait (et prenait la 1re suggestion). Safari sur iPhone ignore ce `preventDefault` : le champ perdait quand même le focus, la liste se fermait, et le toucher tombait dans le vide.
>
> La correction : on ne compte plus sur le focus. Un `useRef` nommé `pressingList` (ligne 19) retient « un doigt appuie sur la liste ». Tant que c'est vrai, `onBlur` (ligne 91) ne ferme pas la liste. Elle se ferme seulement après un choix, avec Échap, ou quand on touche **ailleurs** sur la page (un écouteur `pointerdown` sur toute la page, ligne 27). Si le doigt glisse pour faire défiler la liste, l'événement `pointercancel` remet `pressingList` à faux, car ce n'était pas un choix.
>
> **Autre bug iPhone : la loupe invisible.** Le champ a un effet de verre dépoli (`backdrop-filter: blur`) qui floute ce qu'il y a **derrière** lui. Safari dessinait la loupe derrière le champ, donc floutée au point de disparaître (Chrome, lui, la dessinait devant). `z-index: 1` sur `.search-icon` (`search.css`) la place explicitement au premier plan.
>
> `useRef` ressemble à `useState`, mais changer sa valeur (`.current`) ne redessine pas le composant. C'est parfait pour une information qui sert seulement dans les événements.

**L'accessibilité** : les attributs `role="combobox"`, `role="listbox"`, `aria-selected`… ne changent rien à l'écran. Ils expliquent aux lecteurs d'écran (utilisés par les personnes aveugles) qu'il s'agit d'une recherche avec suggestions.

---

## 6. Les onglets des formes (`lib/forms.ts`)

C'est la règle décidée en phase 2 : **un onglet par combinaison de types**.

> ℹ️ **Mise à jour (phase 6) :** depuis l'arrivée des stats, la règle est devenue « un onglet par combinaison de types **et de stats** ». Méga-Alakazam garde le type Psy, mais ses stats changent : il a maintenant son propre onglet. Voir [06](06-statistiques.md). Les exemples ci-dessous décrivent l'ancienne règle, mais le principe de la « clé » est le même.

### `formGroups(dex)` (ligne 29)

```ts
formGroups(6)
// → [
//   { types: ["fire", "flying"], members: [Dracaufeu, Méga-Dracaufeu Y] },
//   { types: ["fire", "dragon"], members: [Méga-Dracaufeu X] },
// ]
```

Comment ça marche :

1. On prend toutes les formes du Pokémon n°6, la forme de base en premier.
2. Pour chacune, on fabrique une « clé » à partir de ses types **triés** : `"fire+flying"`. On trie parce que Feu/Vol et Vol/Feu donnent exactement les mêmes faiblesses.
3. Les formes qui ont la même clé vont dans le même groupe.

### `shortLabel(forme, base)` (ligne 49)

Le nom complet est trop long pour un onglet. On retire le nom de l'espèce :

| Nom complet | Onglet |
|---|---|
| Méga-Dracaufeu X | Méga X |
| Goupix d'Alola | Alola |
| Motisma Lavage | Lavage |
| Tauros de Paldéa Race Flamboyante | Paldéa Race Flamboyante |

### La phrase sous les onglets (`FormTabs.tsx`)

`typeChange` compare avec la forme de base : `{ lost: ["flying"], gained: ["dragon"] }`. `FormTabs` en fait une phrase : « Les types changent : Vol devient Dragon. »

### Le cas « Méga-Dracaufeu Y » (ancienne règle)

Avec la règle des types seuls, chercher Méga-Dracaufeu Y affichait l'onglet Dracaufeu, avec la note « Comprend aussi Méga-Dracaufeu Y, qui garde les mêmes types ». Depuis la phase 6, Méga-Dracaufeu Y a son propre onglet, et la note dit « Mêmes types que Dracaufeu : les faiblesses ne changent pas, seules les stats changent ».

Tout ça est vérifié par 8 nouveaux tests dans `src/lib/__tests__/forms.test.ts`.

---

## 7. Le panneau des faiblesses (`WeaknessPanel.tsx`)

Contrairement à la maquette, plus rien n'est écrit à la main :

```tsx
const profile = defenseProfile(types);   // la fonction de la phase 1 !
// profile[2] = ["ground", "rock", "dragon"], profile[0.5] = [...], etc.
```

On parcourt les lignes (×4, ×2, ×½, ×¼, ×0), on ignore celles qui sont vides, et on affiche les pastilles. C'est là qu'on récolte le fruit de la phase 1 : la logique était prête et testée, il n'y avait plus qu'à l'afficher.

> ℹ️ Depuis la phase 3c, le panneau utilise `defenseMap` (de `lib/abilities.ts`) pour tenir compte des **talents**. Le principe reste le même : voir [03c](03c-talents.md).

---

## 8. Les images de secours (`FallbackImg.tsx`)

Les illustrations viennent du dépôt de PokéAPI, mais certaines formes rares n'en ont pas. `artworkUrls(p)` donne donc **3 adresses** par ordre de préférence. `FallbackImg` essaie la première, et si elle échoue (`onError`), passe à la suivante :

```tsx
const [index, setIndex] = useState(0);
// …
<img src={srcs[index]} onError={() => setIndex(index + 1)} />
```

Si toutes échouent, on affiche un emplacement vide plutôt qu'une icône d'image cassée.

Il faut lui donner une `key` différente pour chaque Pokémon. Depuis la phase 3b, c'est le composant `Showcase` qui l'a (`<Showcase key={shown.id} … />` dans `PokemonView.tsx`), ce qui recrée aussi l'image à l'intérieur. Quand la `key` change, React **jette** l'ancien composant et en crée un neuf, avec `index` remis à 0. Sinon, après un Pokémon sans image, le suivant commencerait directement à la 3e adresse !

---

## 9. Le halo aux couleurs des types (`App.tsx`)

```tsx
const [t1, t2] = selected?.types ?? [];
const glow = cssVars({
  "--glow": t1 ? TYPE_INFO[t1].color : undefined,
  "--glow-2": t2 ? TYPE_INFO[t2].color : t1 ? TYPE_INFO[t1].color : undefined,
});
// …
<div className="app" style={glow}>
```

On pose les variables CSS `--glow` et `--glow-2` sur la boîte qui contient toute la page. Le CSS du halo (`base.css`) les utilise : il change de couleur tout seul. Un Pokémon à un seul type utilise sa couleur deux fois.

`cssVars` (dans `lib/css.ts`) existe seulement parce que TypeScript ne connaît pas nos variables maison et refuserait `style={{ "--glow": "…" }}`.

---

## 10. Les limites actuelles (pour plus tard)

- **Pas de cartes** : c'est la phase 3b.
- **Pas d'adresse par Pokémon** : si tu recharges la page, tu reviens à l'accueil, et tu ne peux pas envoyer un lien « Dracaufeu » à un ami. C'est prévu en phase 4 (lien partageable).
- **Pas de recherches récentes** : phase 4 aussi.
- Quelques noms d'onglets sont imparfaits à cause des données (par exemple « Calyrex Cavalier du Froid » pour Sylveroy).

---

## ✋ À toi de jouer

Lance `npm run dev` et garde la page ouverte à côté de VS Code.

**Exercice 1 : le titre de l'accueil (facile)**

Dans `App.tsx`, trouve le titre `Qu'est-ce qui fait mal à ton Pokémon ?` et remplace-le par la phrase de ton choix. Enregistre : la page se met à jour toute seule, sans recharger.

**Exercice 2 : changer un texte (facile)**

Dans `WeaknessPanel.tsx`, change `"Très vulnérable"` en `"Danger !"`. Cherche un Pokémon qui a une faiblesse ×4 (par exemple Dracaufeu face à Roche) pour vérifier.

**Exercice 3 : 5 suggestions au lieu de 8 (facile)**

Dans `SearchBar.tsx`, trouve `search(query, 8)` et remplace 8 par 5. Tape « pi » dans la recherche : combien de suggestions ?

**Exercice 4 : comprendre `key` (moyen)**

Dans `PokemonView.tsx`, supprime `key={shown.id}` sur `Showcase`. Cherche un Pokémon, puis un autre. Ça marche encore ? Relis la section 8 : dans quel cas précis est-ce que ça poserait problème ?

<details>
<summary>Réponse</summary>

Une chose change, et c'est facile à voir : baisse le panneau (la flèche à côté du nom de la carte), puis cherche un autre Pokémon. **Le panneau reste baissé**, car la mémoire `lowered` de `Showcase` a été gardée.

Et il y a le bug discret de la section 8 : après un Pokémon dont la 1re illustration échoue, le suivant commencerait à la 2e ou 3e adresse.

Avec la `key`, React considère que c'est un **nouveau** `Showcase` à chaque Pokémon, et toute sa mémoire repart de zéro. Remets-le !
</details>

**Exercice 5 : un nouveau test (moyen)**

Dans `src/lib/__tests__/forms.test.ts`, ajoute un test qui vérifie que Tauros a 4 onglets (Tauros = n°128). Lance `npm test`.

<details>
<summary>Réponse</summary>

```ts
it("Tauros : 4 onglets (base + 3 races de Paldéa)", () => {
  expect(formGroups(128)).toHaveLength(4);
});
```
</details>

---

⬅️ Précédent : [Phase 2, maquette du design](02-maquette-design.md) · ➡️ Suite : [Phase 3b, les cartes](03b-cartes.md)
