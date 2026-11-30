# Phase 6 : les statistiques

> **Objectif :** afficher les stats de chaque Pokémon, comme Poképédia.
> **Ce que tu vois à la fin :** sous le panneau des faiblesses, un bloc « Statistiques ». On y trouve les 6 stats de base avec une barre de couleur, la fourchette au niveau 50 et le total. Pour Dracaufeu, un petit sélecteur permet de voir aussi les stats de Méga-Dracaufeu Y.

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

### Stat de base et stat réelle

La **stat de base** est la même pour tous les Dracaufeu : 109 en Attaque Spéciale. C'est elle qui dit si le Pokémon est fort dans un domaine.

La **stat réelle**, celle qu'on voit dans le jeu, dépend aussi :

- du **niveau** ;
- des **IV**, des « gènes » tirés au hasard à la naissance, de 0 à 31 pour chaque stat ;
- des **EV**, l'entraînement : chaque Pokémon battu donne quelques points, jusqu'à 252 dans une stat ;
- de la **nature** (Modeste, Timide…) : +10 % sur une stat, −10 % sur une autre.

D'où la **fourchette** affichée au niveau 50, le niveau des combats officiels :

- **minimum** : IV 0, aucun EV, nature défavorable ;
- **maximum** : IV 31, 252 EV, nature favorable.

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

Un tableau plutôt qu'un objet `{ "pv": 78, "attaque": 84… }` : c'est 4 fois plus court, et on répète ça 1 237 fois. Le fichier passe de 140 à 176 Ko.

---

## 3. Le calcul : `src/lib/stats.ts`

### La formule officielle (ligne 29)

C'est la formule des jeux depuis la 3e génération :

```ts
const core = Math.floor(((2 * base + t.iv + Math.floor(t.ev / 4)) * level) / 100);
if (index === 0) return core + level + 10;    // PV
return Math.floor((core + 5) * t.nature);     // les 5 autres stats
```

`Math.floor` arrondit **vers le bas**, comme le jeu à chaque étape. Faisons le calcul à la main pour les PV maximum de Dracaufeu (base 78) au niveau 50 :

1. `2 × 78 + 31 + 252 / 4` = 156 + 31 + 63 = **250**
2. `250 × 50 / 100` = **125**
3. `125 + 50 + 10` = **185** ✅ (c'est bien ce qu'affiche le site)

Deux cas particuliers :

- **la nature ne touche jamais les PV** ;
- **Munja a toujours 1 PV** (ligne 32), quoi qu'il arrive : c'est une règle spéciale du jeu.

### Le pire et le meilleur cas (lignes 20 et 22)

```ts
export const WORST = { iv: 0, ev: 0, nature: 0.9 };
export const BEST = { iv: 31, ev: 252, nature: 1.1 };
```

`statRange` (ligne 39) calcule les deux et renvoie `[minimum, maximum]`.

### La couleur des barres (ligne 53)

On change de couleur tous les 30 points : rouge (moins de 30), orange, jaune, vert clair, vert, puis bleu (150 et plus). La longueur de la barre est proportionnelle à la stat, et 255 (les PV de Leuphorie, le record) donne une barre pleine.

---

## 4. L'affichage : `src/components/StatsPanel.tsx`

### Un vrai tableau HTML

Les stats sont un tableau de données. On utilise donc la balise faite pour ça, `<table>` :

```html
<table>
  <thead> … les titres des colonnes (Base, Niv. 50) </thead>
  <tbody>
    <tr>                         ← une ligne
      <th>PV</th>                ← le titre de la ligne
      <td>78</td>                ← une case
      …
    </tr>
  </tbody>
  <tfoot> … la ligne Total </tfoot>
</table>
```

Un lecteur d'écran annonce alors « PV, Base : 78, Niveau 50 : 138 à 185 ». Avec de simples `<div>`, il lirait les nombres sans dire à quoi ils correspondent.

Deux colonnes n'ont pas de titre visible (le nom de la stat et la barre). On leur en donne un quand même, caché avec la classe `visually-hidden` : invisible à l'écran, mais lu par les lecteurs d'écran.

`font-variant-numeric: tabular-nums` (dans `pokemon.css`) donne la même largeur à tous les chiffres : les colonnes de nombres restent bien alignées.

### Le piège des formes regroupées (ligne 16)

Les onglets regroupent les formes qui ont **les mêmes types**, donc les mêmes faiblesses. Mais Méga-Dracaufeu Y, dans l'onglet de Dracaufeu, a des **stats différentes** (159 en Atq. Spé. au lieu de 109) !

```ts
const choices = members.filter(
  (m, i) => members.findIndex((o) => o.stats.join() === m.stats.join()) === i,
);
```

Ce `filter` garde les formes de l'onglet **sans doublon de stats**. `findIndex` cherche la première forme qui a les mêmes stats. Si c'est la forme elle-même (`=== i`), on la garde, sinon c'est un doublon. `stats.join()` transforme `[78, 84…]` en texte `"78,84,…"`, car on ne peut pas comparer deux tableaux directement avec `===`.

S'il reste plus d'une forme, un petit sélecteur apparaît. `aria-pressed` dit aux lecteurs d'écran quel bouton est enfoncé.

---

## 5. Les tests : `src/lib/__tests__/stats.test.ts`

10 nouveaux tests (80 au total), avec des valeurs que les joueurs connaissent par cœur :

- les **PV de Leuphorie au niveau 50 : de 315 à 362** ;
- la **Vitesse max d'un Pokémon à 100 de base au niveau 100 : 328** ;
- Munja, la nature et les PV, et le minimum toujours inférieur au maximum, pour les 1 237 Pokémon.

---

## ✋ À toi de jouer

**Exercice 1 : vérifier à la main (facile)**

Calcule l'Attaque **maximum** de Dracaufeu (base 84) au niveau 50 avec la formule de la section 3. Compare avec le site.

<details>
<summary>Réponse</summary>

1. `2 × 84 + 31 + 63` = **262**
2. `262 × 50 / 100` = 131
3. `131 + 5` = 136
4. `136 × 1,1` = 149,6 → arrondi vers le bas : **149** ✅
</details>

**Exercice 2 : le niveau 100 (facile)**

Dans `lib/stats.ts`, change `BATTLE_LEVEL` en 100 (ligne 10). Le titre de la colonne change tout seul (« Niv. 100 »), ainsi que la petite phrase en dessous. Pourquoi ? Remets 50.

<details>
<summary>Réponse</summary>

`StatsPanel.tsx` n'écrit jamais « 50 » en dur : il affiche `{BATTLE_LEVEL}`. Changer la constante change tout. C'est l'intérêt de nommer ses valeurs au lieu de les répéter.
</details>

**Exercice 3 : d'autres couleurs (moyen)**

Dans `statColor`, ajoute une couleur violette (`#9b6ef3`) pour les stats de 180 et plus. Cherche un Pokémon qui en a une : Leuphorie (255 PV) ou Méga-Mewtwo Y (194 en Atq. Spé.).

<details>
<summary>Réponse</summary>

Ajoute au début de la fonction : `if (base >= 180) return "#9b6ef3";`. L'ordre compte : les `if` sont testés de haut en bas, et le premier qui est vrai gagne.
</details>

---

⬅️ Précédent : [Phase 5, la mise en ligne](05-mise-en-ligne.md)
