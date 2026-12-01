# Phase 8 : les cas particuliers

> **Objectif :** corriger les Pokémon dont les faiblesses affichées étaient fausses ou incomplètes.
> **Ce que tu vois à la fin :** Primo-Groudon est immunisé à l'Eau, Méga-Rayquaza ne craint plus la Roche, Arceus et Silvallié ont un sélecteur de type, et Terapagos Téracristal explique sa Carapace Téra.

---

## 1. Ce qui n'allait pas

| Pokémon | Avant | Ce qui est vrai |
|---|---|---|
| Primo-Groudon | Eau **×4** | Eau **×0** : son talent Terre Finale fait évaporer les attaques Eau |
| Primo-Kyogre | Feu ×½ | Feu **×0** : son talent Mer Primaire éteint les attaques Feu |
| Méga-Rayquaza | Glace ×4, Roche ×2, Électrik ×2 | Glace ×2, Roche ×1, Électrik ×½ (talent Courant Delta) |
| Arceus, Silvallié | Toujours Normal | Le type dépend de l'objet tenu (Plaque, ROM) |
| Terapagos Téracristal | Rien de spécial | Tout lui fait ×½ tant qu'il a tous ses PV (Carapace Téra) |

En corrigeant, on a aussi trouvé des **phrases fausses** sous les onglets : pour Méga-Florizarre, Méga-Galeking, Giratina Originel ou Fulguris Totémique, le site disait « les faiblesses ne changent pas », alors que leur nouveau talent les change.

---

## 2. Quatre talents de plus : `src/lib/abilities.ts`

Le système existe depuis la phase 3c. Ajouter un talent, c'est **une ligne** dans `ABILITIES` :

```ts
"primordial-sea": { fr: "Mer Primaire", apply: factors({ fire: 0 }) },
"desolate-land":  { fr: "Terre Finale", apply: factors({ water: 0 }) },
```

`factors({ fire: 0 })` veut dire « multiplie les dégâts Feu par 0 ». Il faut aussi ajouter le nom dans `USEFUL_ABILITIES` (`scripts/build-data.mjs`), puis relancer `npm run data` pour que `pokemon.json` contienne ces talents. Un test vérifie que les deux listes sont identiques : impossible d'en oublier une.

### Courant Delta : il fallait connaître les types du défenseur

Courant Delta annule les faiblesses du type **Vol**, et seulement celles-là. Méga-Rayquaza est Dragon/Vol. Contre la Glace :
- Dragon : ×2
- Vol : ×2, mais le vent l'annule → ×1
- Total : 2 × 1 = **×2** (au lieu de ×4)

Contre l'Électrik : Dragon ×½, Vol ×2 annulé → ×1. Total : **×½**. Le Dragon résistait déjà à l'Électrik ; avant, la faiblesse du Vol cachait cette résistance.

Pour calculer ça, le talent doit savoir si le Pokémon est de type Vol. On a donc ajouté un 3e paramètre à `apply` : les types du défenseur.

```ts
apply: (type, m, defTypes) => {
  const onFlying = effectiveness(type, "flying");   // ce que l'attaque fait au type Vol
  return defTypes.includes("flying") && onFlying > 1 ? m / onFlying : m;
},
```

« Si le Pokémon est Vol et que l'attaque est super efficace sur le Vol, on divise par cette faiblesse. » Les autres talents ignorent ce paramètre : en JavaScript, une fonction peut recevoir plus de valeurs qu'elle n'en utilise.

### Carapace Téra : un talent « sous condition »

C'est le seul talent de Terapagos Téracristal. Normalement, un talent unique est appliqué directement au tableau. Mais celui-ci ne marche **que si ses PV sont au max** : l'appliquer d'office serait faux la plupart du temps.

On a donc ajouté un champ `condition` :

```ts
"tera-shell": { fr: "Carapace Téra", apply: …, condition: "si ses PV sont au max" },
```

Et une petite fonction qui trouve le talent toujours actif :

```ts
export function alwaysActive(abilities = []) {
  return abilities.find((a) => a.only && !ABILITIES[a.id].condition);
}
```

« Le seul talent possible (`only`), **sauf** s'il a une condition. » Carapace Téra va donc dans « Selon le talent », avec la précision « si ses PV sont au max ».

---

## 3. La phrase sous les onglets : `FormTabs.tsx`

Avant, quand une forme avait les mêmes types que la forme de base, la phrase disait toujours « les faiblesses ne changent pas ». On regarde maintenant aussi le talent :

```ts
const ability = alwaysActive(group.members[0].abilities);
const newAbility = ability && ability.id !== alwaysActive(base.abilities)?.id ? ABILITIES[ability.id].fr : null;
```

« La forme a un talent toujours actif, et ce n'est pas le même que celui de la forme de base ? » Si oui :
- mêmes types : « Mêmes types que Rayquaza, mais son talent Courant Delta change ses faiblesses. »
- type différent : « Gagne le type Feu. Son talent Terre Finale change aussi ses faiblesses. »

`alwaysActive` sert aux deux endroits (le panneau et les onglets) : la règle est écrite une seule fois.

---

## 4. Arceus et Silvallié : `lib/heldItem.ts` et `HeldTypePicker.tsx`

Arceus peut prendre n'importe lequel des 18 types selon la **Plaque** qu'il tient, Silvallié selon sa **ROM**. PokéAPI ne fournit que leur type Normal : on écrit l'info à la main.

```ts
const TYPE_ITEMS = {
  493: { item: "Plaque", name: "Arceus" },
  773: { item: "ROM", name: "Silvallié" },
};
```

`name` : PokéAPI appelle le premier « Arceus Normal », ce qui devient faux dès qu'on choisit Feu.

### Le sélecteur

`HeldTypePicker` affiche une pastille par type. Chaque pastille est un `<button>` avec `aria-pressed` (« enfoncé ou pas ») : un lecteur d'écran annonce le type choisi. En CSS, les types non choisis sont estompés (`opacity: 0.45`).

### Le type choisi : un état dans `PokemonView.tsx`

```ts
const [held, setHeld] = useState<{ dex: number; type: TypeId } | null>(null);
const heldType = itemInfo && held?.dex === base.dex ? held.type : null;
const shown = itemInfo ? { ...base, fr: itemInfo.name, types: heldType ? [heldType] : base.types } : base;
```

- On retient le type **et** le n° du Pokémon. Si tu passes d'Arceus (Feu) à Silvallié, le n° ne correspond plus : Silvallié repart sur Normal.
- `{ ...base, types: [heldType] }` : une **copie** du Pokémon avec un autre type. On ne modifie jamais les données d'origine.
- Tout le reste (panneau des faiblesses, stats) reçoit `shown` : il n'a pas besoin de savoir qu'Arceus est spécial.

Les lignes du panneau prennent aussi la couleur du type choisi : on redéfinit `--glow` sur la boîte `.pokemon`. Une variable CSS redéfinie sur un élément vaut pour tout ce qu'il contient.

---

## 5. Ce qui n'est (volontairement) pas pris en compte

Ce qui dépend de l'**adversaire** ou du **combat** : Lyophilisation (Glace, ×2 sur l'Eau), Mille Flèches, le talent Querelleur, le Ballon, la Téracristallisation, la météo. Le site ne connaît pas l'adversaire : ce sera pour le « côté offensif », plus tard.

---

## ✋ À toi de jouer

**Exercice 1 : vérifier les corrections (facile)**

Va sur Primo-Groudon, Méga-Rayquaza et Méga-Florizarre. Lis la phrase sous les onglets et la ligne « Avec … son seul talent ». Puis choisis la Plaque Dragon pour Arceus : quelles sont ses faiblesses ?

<details>
<summary>Réponse</summary>

Arceus Dragon : ×2 contre Glace, Dragon et Fée ; ×½ contre Feu, Eau, Électrik et Plante. C'est le tableau de n'importe quel Pokémon de type Dragon pur.
</details>

**Exercice 2 : un talent inventé (moyen)**

Ajoute à `ABILITIES` un faux talent `"test"` qui rend immunisé à la Glace. Que dit `npm test` ? Pourquoi ? Retire-le ensuite.

<details>
<summary>Réponse</summary>

Il faut aussi l'ajouter au type `AbilityId`, sinon TypeScript refuse. Ensuite, le test « le script de données garde exactement les mêmes talents » échoue : `"test"` est dans `abilities.ts` mais pas dans `USEFUL_ABILITIES`. C'est voulu : les deux listes doivent rester identiques.
</details>

**Exercice 3 : un troisième Pokémon à objet (moyen)**

Dans le jeu, Genesect change le type de son attaque Techno-Buster selon le Module tenu, mais **son propre type ne change pas**. Faut-il l'ajouter à `TYPE_ITEMS` ?

<details>
<summary>Réponse</summary>

Non : `TYPE_ITEMS` sert aux Pokémon dont le **type** change. Les faiblesses de Genesect (Insecte/Acier) restent les mêmes, quel que soit son Module.
</details>

---

⬅️ Précédent : [Phase 7, l'affichage sur PC](07-affichage-pc.md) · ➡️ Suite : [Phase 9, les évolutions](09-evolutions.md)
