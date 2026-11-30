# Phase 3c : les talents

> **Objectif de la phase :** prévenir quand un **talent** rend un type inutile (ou moins efficace).
> **Ce que tu vois à la fin :** sur Motisma Lavage, Sol est dans « Immunisé » grâce à Lévitation. Sur Archéodong, un bloc « Selon le talent » montre ce que changent Lévitation et Ignifugé. Et l'accueil n'affiche plus de suggestions.

---

## 1. Pourquoi les talents comptent

Les types ne disent pas tout. Exemple : Motisma Lavage est Électrik/Eau. D'après les types, une attaque **Sol** lui fait **×2**. Mais son talent **Lévitation** le rend **immunisé** au Sol. Afficher « Vulnérable : Sol » serait donc faux, et pourrait faire perdre un combat !

On s'occupe seulement des talents qui changent les dégâts **selon le type** de l'attaque :

| Effet | Talents |
|---|---|
| Immunité totale (×0) | Lévitation et Absorbe-Terre (Sol), Absorbe-Eau, Lavabo et Peau Sèche (Eau), Absorbe-Volt, Paratonnerre et Motorisé (Électrik), Torche et Bien Cuit (Feu), Herbivore (Plante) |
| Dégâts divisés par 2 | Isograisse (Feu et Glace), Ignifugé et Aquabulle (Feu), Sel Purificateur (Spectre) |
| Dégâts augmentés | Boule de Poils (Feu ×2), Peau Sèche (Feu ×1,25) |
| Super efficaces réduits d'un quart | Filtre, Solide Roc, Prisme-Armure |
| Cas unique | Garde Mystik (Munja) : seules les attaques super efficaces le touchent |

### Deux situations

Un Pokémon a **1 à 3 talents possibles**, mais un exemplaire donné n'en a **qu'un seul**. D'où la règle qu'on a choisie :

- **Le talent est le seul possible** (Motisma et Lévitation, Munja et Garde Mystik…) : il est **toujours actif**. On l'applique directement au tableau, avec la mention « Avec Lévitation, son seul talent, donc toujours actif ».
- **Le talent est une possibilité parmi d'autres** (Archéodong peut avoir Lévitation **ou** Ignifugé) : on ne sait pas lequel a l'adversaire. Le tableau reste celui des types, et un bloc **« Selon le talent »** montre ce qui changerait :

```
SELON LE TALENT
Lévitation          [Sol]   ×2 → ×0
Ignifugé            [Feu]   ×2 → ×1
```

---

## 2. Les données : `scripts/build-data.mjs`

PokéAPI fournit deux nouveaux fichiers CSV :

- `abilities.csv` : chaque talent avec son numéro et son identifiant (`26,levitate`) ;
- `pokemon_abilities.csv` : quel Pokémon a quel talent, et si c'est un **talent caché** (`479,26,0,1` = Motisma a le talent n°26, pas caché).

Le script garde **seulement** les talents de notre liste (ligne 17, `USEFUL_ABILITIES`). Sur environ 370 talents, on n'en garde que 20 : le fichier ne grossit que de 8 Ko.

Pour chaque Pokémon, il ajoute (ligne 132) :

```json
"abilities": [{ "id": "levitate", "only": 1 }]
```

- `hidden: 1` : c'est un talent caché ;
- `only: 1` : c'est le **seul** talent du Pokémon.

Seuls 213 Pokémon sur 1 237 ont l'un de ces talents. Les autres n'ont pas de ligne `abilities` du tout.

⚠️ Il faut relancer `npm run data` après avoir modifié ce script.

---

## 3. La logique : `src/lib/abilities.ts`

### Chaque talent = une fonction (ligne 31)

```ts
"levitate":     { fr: "Lévitation",   apply: factors({ ground: 0 }) },
"thick-fat":    { fr: "Isograisse",   apply: factors({ fire: 0.5, ice: 0.5 }) },
"wonder-guard": { fr: "Garde Mystik", apply: (_type, m) => (m > 1 ? m : 0) },
```

`apply` reçoit le type de l'attaque et le multiplicateur normal, et renvoie le multiplicateur **avec** le talent.

La plupart des talents multiplient simplement certains types. Plutôt que d'écrire 16 fois la même fonction, on a un **fabricant de fonctions**, `factors` (ligne 26) :

```ts
const factors = (f) => (type, m) => m * (f[type] ?? 1);
```

C'est une fonction qui **renvoie une fonction**. `factors({ ground: 0 })` fabrique une fonction qui multiplie par 0 si l'attaque est Sol, et par 1 (rien ne change) sinon.

Garde Mystik ne rentre pas dans ce moule : « si c'est super efficace (`m > 1`), on garde, sinon 0 ». On lui écrit donc sa propre fonction (ligne 49).

### `defenseMap(types, talent?)` (ligne 58)

C'est le cœur du calcul. Pour chacun des 18 types d'attaque, on calcule le multiplicateur avec les types (comme en phase 1), puis on applique le talent s'il y en a un :

```ts
defenseMap(["electric", "water"]).ground               // 2
defenseMap(["electric", "water"], "levitate").ground   // 0
```

### `groupByMultiplier` (ligne 68) et `abilityChanges` (ligne 77)

- `groupByMultiplier` regroupe les types par multiplicateur, du plus dangereux au moins dangereux. C'est ce qui donne les lignes du tableau.
- `abilityChanges` compare la carte **sans** et **avec** le talent, et garde les différences : `[{ from: 2, to: 0, types: ["ground"] }]`. C'est ce qu'affiche « Selon le talent ».

### Des multiplicateurs inhabituels

Avec les talents, on peut obtenir ×3 (×4 réduit par Prisme-Armure), ×1,5 ou ×1,25. Le panneau ne connaît donc plus une liste fixe de lignes. Il choisit le titre et la couleur selon la **valeur** (`WeaknessPanel.tsx`, fonction `rowStyle`, ligne 8) :

| Multiplicateur | Titre |
|---|---|
| 3 ou plus | Très vulnérable |
| plus de 1 | Vulnérable |
| 0 | Immunisé |
| ¼ ou moins | Résiste fortement |
| moins de 1 | Résiste |

---

## 4. L'affichage : `WeaknessPanel.tsx`

```tsx
const always = abilities.find((a) => a.only);     // ligne 28 : le talent unique (s'il y en a un)
const maybe = abilities.filter((a) => !a.only);   // ligne 30 : les talents possibles

const groups = groupByMultiplier(defenseMap(types, always?.id));
```

- `find` renvoie **le premier** élément qui correspond (ou `undefined`).
- `filter` renvoie **tous** les éléments qui correspondent.
- `always?.id` : « l'`id` de `always`, ou `undefined` s'il n'y a pas de talent unique ». Dans ce cas, `defenseMap` calcule sans talent.

---

## 5. Les tests : `src/lib/__tests__/abilities.test.ts`

9 nouveaux tests, dont deux qui protègent contre les oublis :

- **« tous les talents de pokemon.json sont connus »** : si le script ajoute un talent que `abilities.ts` ne connaît pas, le test échoue.
- **« le script de données garde exactement les mêmes talents »** : le test lit `build-data.mjs` et compare sa liste avec celle d'`abilities.ts`. La liste existe à deux endroits (le script ne peut pas lire le TypeScript), et ce test empêche qu'elles se désynchronisent.

---

## 6. L'accueil sans suggestions

Les 6 boutons (Dracaufeu, Pikachu…) ont été retirés de `App.tsx`, avec leur CSS dans `base.css`. L'accueil montre juste le titre et la phrase d'explication sous la barre de recherche.

---

## 7. Les limites actuelles

- **Les talents qui dépendent d'autre chose que le type** ne sont pas gérés : Pare-Balles (attaques « balle »), Anti-Bruit (attaques sonores), Boule de Poils (contact ×½)…
- **La météo et les objets** (Ballon, baies…) non plus.
- Pour des formes regroupées dans un onglet (comme Keldeo Normal et Keldeo Décidé), ce sont les talents de la **1re forme** de l'onglet qui s'affichent. Depuis la phase 6, seules les formes identiques en combat sont regroupées, donc ça ne change rien en pratique.

---

## ✋ À toi de jouer

**Exercice 1 : trouver des exemples (facile)**

Lance `npm run dev` et cherche ces Pokémon. Pour chacun, est-ce un talent unique (dans le tableau) ou possible (dans « Selon le talent ») ?

1. Ectoplasma
2. Munja
3. Mammochon
4. Aquali

<details>
<summary>Réponse</summary>

1. **Ectoplasma** : aucun ! Il avait Lévitation jusqu'à la 6e génération, mais aujourd'hui il a Corps Maudit, qui ne change pas les dégâts selon le type.
2. **Munja** : Garde Mystik, son seul talent. Le tableau ne montre que 5 types qui le touchent.
3. **Mammochon** : Isograisse, talent caché, dans « Selon le talent » (Feu et Glace divisés par 2).
4. **Aquali** : Absorbe-Eau, dans « Selon le talent ». Aquali a aussi Hydratation, un talent qui ne change pas les dégâts.
</details>

**Exercice 2 : inventer un talent (moyen)**

Dans `abilities.ts`, change Lévitation pour qu'elle rende aussi immunisé au Combat :

```ts
"levitate": { fr: "Lévitation", apply: factors({ ground: 0, fighting: 0 }) },
```

Regarde Motisma Lavage. Lance ensuite `npm test` : quel test échoue, et pourquoi ? Remets comme avant.

<details>
<summary>Réponse</summary>

Combat apparaît dans « Immunisé ». Aucun test n'échoue ! Les tests vérifient Sol, mais pas que Lévitation touche **uniquement** le Sol. Tu peux ajouter ce test :

```ts
it("Lévitation ne change que le Sol", () => {
  expect(abilityChanges(["electric", "water"], "levitate")).toEqual([{ from: 2, to: 0, types: ["ground"] }]);
});
```
</details>

**Exercice 3 : la synchronisation (moyen)**

Dans `scripts/build-data.mjs`, retire `"fluffy",` de la liste `USEFUL_ABILITIES`. Lance `npm test` : quel test le remarque ? Remets-le.

---

⬅️ Précédent : [Phase 3b, les cartes](03b-cartes.md) · ➡️ Suite : [Phase 4a, un lien pour chaque Pokémon](04a-liens.md)
