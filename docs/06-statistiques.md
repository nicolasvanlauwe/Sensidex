# Phase 6 : les statistiques (et un onglet par forme)

> **Objectif :** afficher les stats de base de chaque Pokémon, et rendre visibles toutes les formes, comme les Méga.
> **Ce que tu vois à la fin :** sous le panneau des faiblesses, un bloc « Statistiques de base » avec les 6 stats, une barre de couleur pour chacune, et le total. Méga-Alakazam a son propre onglet, avec la phrase « Même type qu'Alakazam : les faiblesses ne changent pas, seules les stats changent ».

---

## 1. Les stats, c'est quoi ?

Chaque Pokémon a 6 statistiques :

| Stat | À quoi elle sert |
|---|---|
| **PV** | Les points de vie : combien de dégâts il encaisse avant d'être K.O. |
| **Attaque** | La force de ses attaques **physiques** (Séisme, Close Combat…) |
| **Défense** | Sa résistance aux attaques physiques |
| **Atq. Spé.** | La force de ses attaques **spéciales** (Lance-Flammes, Psyko…) |
| **Déf. Spé.** | Sa résistance aux attaques spéciales |
| **Vitesse** | Le plus rapide attaque en premier |

On affiche les **stats de base** : les mêmes pour tous les Dracaufeu (109 en Attaque Spéciale, par exemple). C'est ce qui dit si une espèce est forte dans un domaine. Le **total** des 6 donne une idée de sa puissance globale : 534 pour Dracaufeu, 634 pour Méga-Dracaufeu Y.

> 💡 Au début, le site affichait aussi une fourchette au niveau 50, calculée avec la formule des jeux (gènes, entraînement, nature). On l'a retirée pour garder un bloc simple. Le code est toujours dans l'historique Git si un jour tu veux la remettre.

---

## 2. Les données : `scripts/build-data.mjs`

PokéAPI fournit `pokemon_stats.csv`, avec une ligne par Pokémon et par stat :

```
pokemon_id,stat_id,base_stat,effort
6,1,78,0        ← Dracaufeu (6), stat 1 (PV), base 78
6,4,109,3       ← Dracaufeu, stat 4 (Atq. Spé.), base 109
```

Le script range les 6 valeurs dans un tableau, toujours dans le même ordre :

```json
"stats": [78, 84, 78, 109, 85, 100]
```

Un tableau plutôt qu'un objet `{ "pv": 78, "attaque": 84… }` : c'est 4 fois plus court, et on le répète 1 237 fois. Le fichier passe de 140 à 176 Ko.

---

## 3. La logique : `src/lib/stats.ts`

Le fichier est tout petit :

- `STAT_NAMES` : les noms affichés, dans le même ordre que le tableau ;
- `statTotal` : la somme des 6 stats, avec `reduce` (« pars de 0, et ajoute chaque stat ») ;
- `MAX_BASE = 255` : la plus grande stat de base qui existe (les PV de Leuphorie), qui donne une barre pleine ;
- `statColor` : la couleur de la barre. On change de couleur tous les 30 points : rouge (moins de 30), orange, jaune, vert clair, vert, puis bleu (150 et plus).

---

## 4. L'affichage : `src/components/StatsPanel.tsx`

### Un vrai tableau HTML

Les stats sont un tableau de données. On utilise donc la balise faite pour ça, `<table>` :

```html
<table>
  <tbody>
    <tr>                         ← une ligne
      <th>PV</th>                ← le titre de la ligne
      <td>78</td>                ← une case
      <td>▬▬▬▬</td>              ← la barre
    </tr>
  </tbody>
  <tfoot> … la ligne Total </tfoot>
</table>
```

Un lecteur d'écran annonce alors « PV : 78 ». Avec de simples `<div>`, il lirait les nombres sans dire à quoi ils correspondent. La barre porte `aria-hidden="true"` : elle est seulement décorative, puisque le nombre est déjà lu.

La longueur de la barre est réglée par une variable CSS : `--w: 30.6%` pour 78 PV (78 ÷ 255). `font-variant-numeric: tabular-nums` (dans `pokemon.css`) donne la même largeur à tous les chiffres : les nombres restent bien alignés.

---

## 5. Un onglet par forme (`lib/forms.ts`)

### Le problème

Depuis la phase 3, les onglets regroupaient les formes qui ont **les mêmes types**, puisqu'elles ont les mêmes faiblesses. Méga-Alakazam (Psy, comme Alakazam) était donc rangé dans l'onglet d'Alakazam. Et comme Alakazam n'avait plus qu'un seul onglet, la barre d'onglets n'était pas affichée, ni la phrase qui mentionnait Méga-Alakazam. **Rien n'indiquait que la Méga existait.** Ça touchait 87 Pokémon (Méga-Gardevoir, Primo-Kyogre, Deoxys Attaque…).

Avec les stats, le regroupement ne tenait plus de toute façon : Méga-Alakazam a les mêmes faiblesses qu'Alakazam, mais **pas les mêmes stats**.

### La correction

La « clé » qui décide du regroupement contient maintenant les types **et** les stats :

```ts
const key = `${typeKey(p.types)}|${p.stats.join()}`;   // « psychic|55,50,45,135,95,120 »
```

`stats.join()` transforme `[55, 50, 45…]` en texte `"55,50,45,…"`. On ne peut pas comparer deux tableaux directement avec `===`, mais on peut comparer deux textes.

Résultat :

- Méga-Alakazam, Méga-Dracaufeu Y, Primo-Kyogre… ont chacun **leur onglet**, leur adresse (`/mega-alakazam`), leurs stats et leurs cartes ;
- seules les formes **identiques en combat** (mêmes types et mêmes stats) restent ensemble : Keldeo Normal et Keldeo Décidé, Morpeko Rassasié et Affamé, les deux formes de Salarsen.

### La phrase sous l'onglet (`FormTabs.tsx`)

Quand une forme garde les mêmes types, on le dit clairement :

> Même type qu'Alakazam : les faiblesses ne changent pas, seules les stats changent.

La petite fonction `que` écrit « qu'Alakazam » devant une voyelle et « que Dracaufeu » sinon. Pour Keldeo, qui n'a qu'un onglet, la phrase « Comprend aussi Keldeo Décidé, identique en combat » s'affiche quand même : la barre d'onglets est cachée, mais pas la phrase.

### Les cartes « M-… EX »

En vérifiant les cartes de Méga-Alakazam, une surprise : à l'époque XY, les cartes Méga s'appelaient « **M-Alakazam EX** », pas « Méga-Alakazam ». Le code ne les reconnaissait pas, et elles tombaient dans l'onglet d'Alakazam. Maintenant, dans `groupIndexForCard` (`lib/cards.ts`), un « M » en début de nom est lu comme « Méga » :

- « M-Alakazam EX » va dans l'onglet Méga ;
- « M-Dracaufeu-EX » est écarté : le nom ne dit pas si c'est la Méga X ou la Méga Y, donc on ne prend pas le risque de se tromper ;
- exception : M. Mime, dont le nom commence vraiment par « M ».

---

## 6. Les tests

- `stats.test.ts` : 6 tests (6 stats valides pour chaque Pokémon, Dracaufeu, Méga-Dracaufeu Y, Munja et Leuphorie, aucune stat au-dessus de 255, couleurs) ;
- `forms.test.ts` : Méga-Alakazam a son onglet, Dracaufeu en a 3, Keldeo et Morpeko restent regroupés ;
- `cards.test.ts` : les cartes « M-… EX » et M. Mime.

83 tests au total.

---

## ✋ À toi de jouer

**Exercice 1 : chasse aux Méga (facile)**

Cherche Gardevoir, Kyogre et Deoxys. Combien d'onglets chacun ? Quelle phrase s'affiche sous l'onglet de la forme spéciale ?

<details>
<summary>Réponse</summary>

- **Gardevoir** : 2 onglets (Gardevoir, Méga). « Mêmes types que Gardevoir : les faiblesses ne changent pas, seules les stats changent. »
- **Kyogre** : 2 onglets (Kyogre, Primo). « Même type que Kyogre… »
- **Deoxys** : 4 onglets (Deoxys Normal, Attaque, Défense, Vitesse), tous de type Psy avec des stats très différentes.
</details>

**Exercice 2 : d'autres couleurs (facile)**

Dans `statColor` (`lib/stats.ts`), ajoute une couleur violette (`#9b6ef3`) pour les stats de 180 et plus. Cherche un Pokémon qui en a une : Leuphorie (255 PV) ou Méga-Mewtwo Y (194 en Atq. Spé.).

<details>
<summary>Réponse</summary>

Ajoute au début de la fonction : `if (base >= 180) return "#9b6ef3";`. L'ordre compte : les `if` sont testés de haut en bas, et le premier qui est vrai gagne.
</details>

**Exercice 3 : revenir à l'ancienne règle (moyen)**

Dans `formGroups` (`lib/forms.ts`), remplace la clé par `const key = typeKey(p.types);` (les types seuls). Regarde Alakazam, puis lance `npm test` : quels tests échouent ? Remets comme avant.

<details>
<summary>Réponse</summary>

L'onglet Méga disparaît d'Alakazam. Les tests « Alakazam : Méga-Alakazam a son onglet » et « Dracaufeu : chaque Méga a son onglet » échouent, ainsi que celui de la carte « Méga-Dracaufeu Y-ex ». Les tests servent aussi à ça : empêcher de revenir en arrière par erreur.
</details>

---

⬅️ Précédent : [Phase 5, la mise en ligne](05-mise-en-ligne.md) · ➡️ Suite : [Phase 7, l'affichage sur PC](07-affichage-pc.md)
