# Phase 1 : les données et la logique

> **Objectif de la phase :** construire le "cerveau" du site, sans aucun affichage.
> **Ce que tu vois à la fin :** toujours rien de visuel, mais tout ce qui calcule est prêt et testé.

Pour afficher les faiblesses d'un Pokémon, le site a besoin de 3 choses :

1. **La liste des Pokémon** avec leurs noms et leurs types → `src/data/pokemon.json`
2. **La table des types** (qui est fort contre qui) et le calcul des faiblesses → `src/lib/types.ts`
3. **Une recherche** qui retrouve le bon Pokémon même si on tape mal → `src/lib/search.ts`

On sépare volontairement la **logique** (dans `src/lib/`) de l'**affichage** (qui viendra dans `src/components/`). Ça permet de tester le calcul sans interface, et de changer tout le design plus tard sans toucher au calcul.

---

## 1. Les données Pokémon

### D'où elles viennent

[PokéAPI](https://pokeapi.co) est une base de données Pokémon gratuite et ouverte. Elle met à disposition ses données sous forme de fichiers **CSV**, des tableaux comme dans Excel, une ligne par élément :

```csv
id,identifier,species_id,height,weight,base_experience,order,is_default
1,bulbasaur,1,7,69,64,1,1
2,ivysaur,2,10,130,142,2,1
```

Les informations sont éparpillées dans plusieurs fichiers : les Pokémon dans l'un, leurs types dans un autre, les noms en français dans un troisième… Il faut tout **recoller**.

### Pourquoi préparer les données à l'avance

On aurait pu demander les infos à PokéAPI **à chaque recherche**, mais :

- c'est **lent** (surtout en 4G dans le métro) ;
- si PokéAPI est en panne, notre site ne marche plus ;
- pour chercher "pika" dans **tous** les Pokémon, il faut de toute façon avoir la liste complète.

On fait donc le travail **une seule fois**, sur ton PC, avec un script. Il produit un fichier compact (135 Ko, environ 25 Ko une fois compressé pour Internet) qui est livré avec le site.

### Le script : `scripts/build-data.mjs`

Tu le lances avec `npm run data`. Il fait 4 choses :

**① Télécharger les CSV** (fonction `load`, ligne 50). Les fichiers sont gardés dans `.cache/csv/` pour ne pas les re-télécharger à chaque fois. L'option `--refresh` force le re-téléchargement, par exemple quand de nouveaux Pokémon sortent.

**② Lire les CSV** (fonction `parseCsv`, ligne 27). Elle transforme le texte en liste d'objets :

```js
// "1,bulbasaur,1,..." devient :
{ id: "1", identifier: "bulbasaur", species_id: "1", ... }
```

**③ Recoller les morceaux** (lignes 66 à 87). On fabrique des "annuaires" pour retrouver vite une info :

```js
// Annuaire : numéro de type → nom du type
const typeById = { "1": "normal", "2": "fighting", "10": "fire", ... };
```

Dans PokéAPI, chaque langue a un numéro : **5 = français**, **9 = anglais** (ligne 12).

**④ Construire la liste finale** (boucle ligne 91). Pour chaque Pokémon : son nom FR et EN, ses types, sa génération. On **retire** les formes qui n'apportent rien pour les faiblesses (ligne 16, la liste `SKIP`) :

- les **Gigamax** (mêmes types que la forme normale),
- les **Pikachu déguisés** et à casquette,
- les **Totems**, les variantes de couleur de Météno, etc.

On garde tout ce qui compte : formes **régionales** (Alola, Galar, Hisui, Paldea), **Méga-Évolutions** (y compris celles de Légendes Z-A), Motisma, Ogerpon, Kyurem Noir/Blanc…

### Le résultat : `src/data/pokemon.json`

**1 237 Pokémon**, qui couvrent les **1 025 espèces**. Chaque entrée ressemble à ça :

```json
{
  "id": 10034,                  ← numéro interne PokéAPI (sert à trouver l'image)
  "dex": 6,                     ← numéro du Pokédex national
  "slug": "charizard-mega-x",   ← identifiant unique, sans espace (servira pour l'adresse web)
  "fr": "Méga-Dracaufeu X",
  "en": "Mega Charizard X",
  "types": ["fire", "dragon"],
  "gen": 1,                     ← génération
  "alt": 1,                     ← "forme alternative" (absent pour la forme de base)
  "mega": 1                     ← c'est une Méga-Évolution
}
```

> ⚠️ Ne modifie pas ce fichier à la main : il est **regénéré** à chaque `npm run data`. Pour changer les données, on modifie le script.

### `src/lib/pokemon.ts`, la porte d'accès aux données

Ce petit fichier :

- **décrit la forme** d'un Pokémon pour TypeScript (`interface Pokemon`, ligne 4) ;
- permet de **retrouver un Pokémon par son slug** (`findBySlug`, ligne 21), ce qui servira pour les liens partageables ;
- donne les **adresses des images** (`artworkUrls`, ligne 28). Les images sont hébergées par PokéAPI sur GitHub. On en liste plusieurs : si la première n'existe pas (c'est le cas pour certains Pokémon très récents), on essaiera la suivante.

---

## 2. La table des types : `src/lib/types.ts`

### Le principe

Il y a **18 types**. Quand une attaque d'un type touche un Pokémon, elle fait :

| Multiplicateur | Signification |
|---|---|
| ×2 | Super efficace |
| ×1 | Normal |
| ×½ | Pas très efficace |
| ×0 | Aucun effet (immunité) |

Pour un Pokémon à **deux types**, on **multiplie** les deux valeurs. C'est de là que viennent le ×4 et le ×¼.

### Comment c'est écrit (ligne 30)

Un tableau de 18 × 18 = 324 cases serait long et surtout rempli de ×1. On ne note donc **que les exceptions** :

```ts
const CHART = {
  //  attaquant : { défenseur: multiplicateur, ... }
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, dragon: 0.5, ground: 0 },
  // ...
};
```

Se lit : « une attaque **Eau** fait ×2 sur **Feu**, ×2 sur **Sol**… ».

### Les fonctions

**`effectiveness(attaquant, défenseur)`** (ligne 51) donne l'efficacité d'un type sur un autre :

```ts
return CHART[attacker]?.[defender] ?? 1;
```

Ça se lit : « cherche dans la table ; si rien n'est noté (`??`), c'est ×1 ».

**`defenseProfile(types)`** (ligne 60) est **la fonction clé du site**. On lui donne les types d'un Pokémon, elle teste les 18 types d'attaque et range chacun dans sa catégorie.

Exemple fait à la main avec **Bulbizarre** (Plante / Poison), attaqué par du **Feu** :

```
Feu → Plante  = ×2
Feu → Poison  = ×1
Total         = 2 × 1 = ×2   → rangé dans "faiblesses"
```

Attaqué par de la **Plante** :

```
Plante → Plante = ×½
Plante → Poison = ×½
Total           = ½ × ½ = ×¼  → rangé dans "double résistance"
```

Résultat complet de `defenseProfile(["grass", "poison"])` :

```js
{
  4:    [],
  2:    ["fire", "ice", "flying", "psychic"],
  1:    ["normal", "ground", "rock", "bug", "ghost", "dragon", "dark", "steel"],
  0.5:  ["water", "electric", "fighting", "fairy"],
  0.25: ["grass"],
  0:    []
}
```

C'est exactement ce que l'interface affichera.

### Les noms français et les couleurs (ligne 8)

```ts
fire: { fr: "Feu", color: "#f08a3c", ink: "#432711" },
```

- `fr` : le nom affiché ;
- `color` : la couleur du badge (code couleur **hexadécimal**, que tu peux choisir sur [ce site](https://htmlcolorcodes.com/fr/)) ;
- `ink` : la couleur du texte sur le badge, blanche ou foncée pour rester **lisible**. Sur le jaune Électrik, du texte blanc serait illisible, donc le texte est foncé. Depuis la phase 4c, un test vérifie la lisibilité des 18 types : voir [04c](04c-details.md).

On ajustera ces couleurs ensemble à la phase design.

---

## 3. La recherche : `src/lib/search.ts`

On veut une recherche **tolérante**, parce qu'au téléphone on tape vite et mal.

### Étape 1 : normaliser le texte (ligne 4)

On met **tout le monde à égalité** avant de comparer :

```
"Méga-Dracaufeu X"  →  "mega dracaufeu x"
"Raichu d’Alola"    →  "raichu d alola"
"Nidoran♀"          →  "nidoran f"
```

Minuscules, plus d'accents, la ponctuation devient des espaces. Comme ça, « electhor », « Électhor » et « ÉLECTHOR » donnent le même résultat.

### Étape 2 : donner une note à chaque Pokémon (ligne 51)

Pour chaque Pokémon, on compare la recherche à son nom français **et** à son nom anglais, puis on attribue un score :

| Situation | Score | Exemple : on tape… |
|---|---|---|
| Nom identique | 1000 | `pikachu` → Pikachu |
| Le nom **commence par** la recherche | ~900 | `pika` → Pikachu |
| Pareil en ignorant les espaces | ~850 | `mmime` → M. Mime |
| Chaque mot tapé commence un mot du nom | ~700 | `dracaufeu mega x` → Méga-Dracaufeu X |
| La recherche est **à l'intérieur** du nom | 500 | `caufeu` → Dracaufeu |
| **Faute de frappe** légère | ~250 | `pikatchu` → Pikachu |
| Rien à voir | 0 | (pas affiché) |

Ensuite, on trie du meilleur au moins bon. En cas d'égalité, on met la **forme de base avant les formes alternatives** (Dracaufeu avant Méga-Dracaufeu), puis on trie par numéro de Pokédex.

### Les fautes de frappe : la distance d'édition (ligne 27)

C'est le nombre minimum de **corrections** pour passer d'un mot à l'autre : ajouter, retirer, remplacer une lettre, ou inverser deux lettres voisines.

```
pikatchu → pikachu   : retirer le "t"            = 1 correction
pikahcu  → pikachu   : inverser "hc" en "ch"     = 1 correction
dracofeu → dracaufeu : "o" → "a", ajouter "u"    = 2 corrections
```

On accepte **1 faute** dans un mot de 4 à 6 lettres, et **2 fautes** à partir de 7 lettres. En dessous de 4 lettres, on n'accepte aucune faute, sinon « pik » ferait remonter n'importe quoi.

### Les numéros

Si on tape un nombre (`25`, `#6`, `#0445`), on cherche par **numéro de Pokédex** (ligne 74).

---

## 4. Les tests : `src/lib/__tests__/`

Deux fichiers, **15 tests** au total. Voici à quoi ressemble un test :

```ts
it("tolère les fautes de frappe", () => {
  expect(first("pikatchu")).toBe("pikachu");
});
```

Se lit : « je **m'attends** (*expect*) à ce que le premier résultat pour *pikatchu* **soit** (*toBe*) pikachu ».

`types.test.ts` vérifie aussi les **données** : les 1 025 espèces sont présentes, chaque Pokémon a 1 ou 2 types valides, aucun identifiant n'est en double.

Lance-les avec :

```bash
npm test
```

---

## 5. Les limites actuelles (pour plus tard)

- Les **talents** ne sont pas pris en compte. Exemple : avec le talent Lévitation, Ectoplasma est immunisé contre le Sol. On le prévoit pour une phase future.
- Les images viennent des serveurs de PokéAPI (GitHub). Si un jour c'est trop lent, on pourra les héberger nous-mêmes.

---

## ✋ À toi de jouer

**Exercice 1 : ajouter ton propre test (facile)**

1. Ouvre `src/lib/__tests__/search.test.ts`.
2. Dans le bloc `"trouve par nom français, anglais, préfixe"`, ajoute une ligne avec ton Pokémon préféré :
   ```ts
   expect(first("lucario")).toBe("lucario");
   ```
   (le texte entre les parenthèses de `toBe` est le **slug** anglais, que tu trouves dans `pokemon.json`).
3. Lance `npm test` : ça doit rester vert.

**Exercice 2 : casser exprès pour comprendre (moyen)**

1. Dans `src/lib/types.ts`, trouve la ligne qui commence par `bug:` (ligne 42). Elle dit qu'une attaque **Insecte** fait ×½ sur le **Feu** (`fire: 0.5`).
2. Introduis une erreur : remplace `fire: 0.5` par `fire: 2`.
3. Lance `npm test`. Est-ce qu'un test passe au rouge ?
4. Remets `fire: 0.5`.

<details>
<summary>Réponse (clique pour l'afficher)</summary>

Les 15 tests restent **verts** alors que le code est faux ! Aucun test ne vérifie une attaque Insecte contre un Pokémon Feu.

La leçon : **un test ne protège que ce qu'il vérifie**. Pour que cette erreur soit détectée, il faudrait un test comme :

```ts
it("Insecte n'est pas très efficace sur Feu", () => {
  expect(effectiveness("bug", "fire")).toBe(0.5);
});
```

Essaie de l'ajouter dans `types.test.ts`, dans le bloc `"table des types"`, puis refais l'exercice : cette fois le test passe au rouge.
</details>

**Exercice 3 : explorer les données (facile)**

Ouvre `src/data/pokemon.json` dans VS Code. Fais `Ctrl+F` et cherche `"Lougaroc`. Combien de formes existe-t-il ?

---

⬅️ Précédent : [Phase 0, outils](00-outils-et-installation.md) · ➡️ Suite : [Phase 2, maquette du design](02-maquette-design.md)
