# Phase 9 : les évolutions

> **Objectif :** montrer toute la famille d'un Pokémon, et comment chacun évolue.
> **Ce que tu vois à la fin :** sous les stats, un bloc « Évolutions » : Bulbizarre → Niv. 16 → Herbizarre → Niv. 32 → Florizarre. Le Pokémon affiché est souligné d'un trait à ses couleurs, et on clique sur les autres pour aller sur leur fiche. Évoli montre ses 8 évolutions dans une grille.

---

## 1. Les données : trois fichiers de plus

PokéAPI range les évolutions dans plusieurs fichiers :

| Fichier | Ce qu'on y prend |
|---|---|
| `pokemon_species.csv` (déjà là) | `evolves_from_species_id` : de qui il évolue (Herbizarre → 1, Bulbizarre) |
| `pokemon_evolution.csv` | **comment** il évolue : niveau, objet, échange, heure, bonheur… (34 colonnes !) |
| `item_names.csv` | le nom français des objets (« Pierre Feu », « Peau Métal ») |
| `move_names.csv` | le nom français des capacités (« Pouvoir Antique » pour Bouldeneu) |

Le script `scripts/build-data.mjs` les télécharge tout seul la première fois (ils vont dans `.cache/csv`).

Dans `pokemon.json`, chaque espèce qui évolue reçoit deux petits champs, **seulement sur sa forme principale** (inutile de les répéter sur Méga-Florizarre) :

```json
{ "fr": "Herbizarre", "evoFrom": 1, "evo": "Niv. 16" }
```

---

## 2. Fabriquer la petite phrase : `evoText`

Une ligne de `pokemon_evolution.csv` ressemble à ça (simplifiée) :

```
evolved_species_id=3  evolution_trigger_id=1  minimum_level=32
```

`evolution_trigger_id` dit **ce qui déclenche** l'évolution : 1 = monter de niveau, 2 = échange, 3 = utiliser un objet… La fonction `evoText` regarde ce déclencheur avec un `switch` (« selon la valeur, fais ceci ») :

```js
switch (r.evolution_trigger_id) {
  case "1": // monter de niveau
    if (r.minimum_level) parts.push(`Niv. ${r.minimum_level}`);
    conditions();   // ajoute « Bonheur », « Nuit », « Tient Griffe Rasoir »…
    break;
  case "2": parts.push("Échange" + …); break;
  case "3": parts.push(itemFr[r.trigger_item_id]); break; // « Pierre Feu »
  …
}
return parts.join(", ");   // « Bonheur, Nuit »
```

On range les morceaux dans une liste `parts`, puis on les colle avec des virgules. Ça donne « Niv. 20, Atq > Déf » (Kicklee), « Capacité Fée, Bonheur » (Nymphali) ou « Échange (tient Peau Métal) » (Steelix).

---

## 3. Choisir **une** façon d'évoluer : `evolutionOf`

Souvent, PokéAPI donne **plusieurs** lignes pour la même évolution. Magnézone en a 9 : un lieu spécial différent dans chaque jeu, puis la Pierre Foudre depuis Épée/Bouclier. Il faut en garder une seule. Les règles, dans l'ordre :

1. **La forme normale.** On écarte les lignes des formes régionales (Raichu d'Alola) et des autres formes (Lougaroc Nocturne).
2. **La méthode principale.** PokéAPI marque d'un `is_default = 1` la méthode « officielle ». C'est grâce à ça qu'Alakazam affiche « Échange » et pas « Fil de Liaison », un objet qui n'existe que dans Légendes Arceus.
3. **Le jeu le plus récent**, s'il reste plusieurs lignes. Nymphali : « Bonheur » (jeux récents) plutôt qu'« Affection » (anciens jeux).
4. **Le sexe**, seulement s'il compte. Mistigrix mâle et femelle évoluent tous les deux au niveau 25 : on n'affiche pas « ♂ ». Cheniselle, elle, n'existe qu'en femelle : on garde « ♀ ».

Cas spécial : Berserkatt n'évolue que de **Miaouss de Galar**. La phrase devient « Niv. 28, forme de Galar ».

> 💡 Pour vérifier ces règles, on a affiché les 484 évolutions dans un fichier texte et on les a relues une par une. Une règle qui semble juste peut se tromper sur un cas qu'on n'avait pas prévu.

---

## 4. L'arbre : `src/lib/evolutions.ts`

Une famille, c'est un **arbre** : un Pokémon de départ, qui a des « enfants » (ses évolutions), qui ont eux-mêmes des enfants.

```ts
interface EvoNode {
  pokemon: Pokemon;
  how?: string;          // « Niv. 16 »
  children: EvoNode[];   // ses évolutions
}
```

`evolutionTree(dex)` fait deux choses :

1. **Remonter** au premier de la famille : Florizarre → Herbizarre → Bulbizarre (on suit `evoFrom` tant qu'il y en a un).
2. **Redescendre** en construisant l'arbre avec `grow` :

```ts
function grow(p: Pokemon): EvoNode {
  return {
    pokemon: p,
    how: p.evo,
    children: (childrenOf.get(p.dex) ?? []).map(grow),
  };
}
```

`grow` s'appelle **elle-même** pour chaque évolution : c'est une fonction **récursive**. Pour Bulbizarre, elle s'appelle pour Herbizarre, qui s'appelle pour Florizarre, qui n'a pas d'enfant : ça s'arrête là.

Si le Pokémon n'a aucune famille (Tauros, Mewtwo), `evolutionTree` renvoie `null`, et le bloc ne s'affiche pas.

---

## 5. L'affichage : `src/components/EvolutionPanel.tsx`

Le composant `Branch` est récursif lui aussi : il affiche un Pokémon, puis, pour chaque évolution, une flèche et… une autre `Branch`.

```tsx
<div className="evo-branch">
  <button className="evo-mon">…icône et nom…</button>
  <ul className="evo-children">
    {children.map((c) => (
      <li className="evo-step">
        <span className="evo-arrow">{c.how}</span>
        <Branch node={c} … />        {/* la même chose, un cran plus loin */}
      </li>
    ))}
  </ul>
</div>
```

Ça marche pour toutes les formes de famille sans cas particulier :
- **en ligne** (Bulbizarre → Herbizarre → Florizarre) ;
- **en fourche** (Chenipotte → Armulys → Charmillon, et Chenipotte → Blindalys → Papinox) ;
- **en étoile** (Évoli et ses 8 évolutions). Au-delà de 3, une **seule flèche** part d'Évoli vers une **grille** (classe `is-many`) : 2 colonnes sur téléphone, 4 sur grand écran (`wide.css`). Chaque condition est écrite au-dessus de son Pokémon.

> 💡 Première version : une flèche par évolution, sur deux colonnes. Résultat : « Pierre Foudre → Voltali » se retrouvait juste à droite d'Aquali, et on croyait qu'Aquali évoluait en Voltali. Une mise en page doit aussi éviter les fausses lectures.

### Quelques détails

- **Le Pokémon affiché** a `aria-current="page"` : un lecteur d'écran annonce « page actuelle », et le CSS s'en sert pour le mettre en avant : nom en gras et petit trait dessous, en dégradé des couleurs du Pokémon (`.evo-name::after`). Tous les noms gardent la place du trait (`padding-bottom`), pour rester alignés.
- **Cliquer** sur un autre Pokémon appelle `onSelect`, la même fonction que la barre de recherche (dans `App.tsx`).
- **Le nom court** : on affiche « Lougaroc » plutôt que « Lougaroc Forme Diurne » (champ `frBase` dans les données), sinon la vignette serait énorme.
- **Les noms ne sont jamais coupés** (`white-space: nowrap`) : c'est la vignette qui s'élargit. Avant, on obtenait « Chenipott » / « e ».
- **Petit écran** : si la famille ne tient pas en largeur, le bloc défile sur le côté (`overflow-x: auto`) au lieu de déborder de la page.
- **Les flèches** prennent les couleurs du Pokémon (`--glow`, `--glow-2`), comme les lignes du panneau des faiblesses.

---

## ✋ À toi de jouer

**Exercice 1 : explorer (facile)**

Va voir Debugant, Ningale et Charbambin. Combien d'évolutions chacun ? Quelles conditions ?

<details>
<summary>Réponse</summary>

- **Debugant** : 3 (Kicklee « Niv. 20, Atq > Déf », Tygnon « Niv. 20, Atq < Déf », Kapoera « Niv. 20, Atq = Déf »).
- **Ningale** : 2 (Ninjask « Niv. 20 », Munja « Place libre dans l'équipe »).
- **Charbambin** : 2 (Carmadura « Armure de la Fortune », Malvalame « Armure de la Rancune »).
</details>

**Exercice 2 : un autre mot (facile)**

Dans `build-data.mjs`, remplace `Niv. ${r.minimum_level}` par `Niveau ${r.minimum_level}`. Lance `npm run data`, puis `npm test`. Que se passe-t-il ?

<details>
<summary>Réponse</summary>

Le site affiche « Niveau 16 », mais deux tests échouent : ils attendent « Niv. 16 » et « Niv. 25 ». Pour garder le changement, il faut aussi corriger les tests. Sinon, remets « Niv. » et relance `npm run data`.
</details>

**Exercice 3 : plus de colonnes (moyen)**

Dans `pokemon.css`, la règle `.evo-children.is-many` met Évoli sur 2 colonnes sur téléphone. Essaie 3 colonnes (`repeat(3, auto)`) et regarde en mode téléphone (F12, Ctrl+Maj+M).

<details>
<summary>Réponse</summary>

Évoli ne prend plus que 3 lignes, mais le bloc devient trop large pour un petit téléphone : il défile sur le côté. C'est pour ça que les 4 colonnes sont réservées aux grands écrans, dans `wide.css`. Remets `repeat(2, auto)`.
</details>

---

⬅️ Précédent : [Phase 8, les cas particuliers](08-cas-particuliers.md)
