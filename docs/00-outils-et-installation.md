# Phase 0 : les outils et l'installation

> **Objectif de la phase :** choisir avec quoi on construit le site et préparer le dossier du projet.
> **Ce que tu vois à la fin :** rien de visuel. C'est comme préparer l'atelier avant de construire un meuble.

---

## 1. Comment marche un site web, en 30 secondes

Quand tu ouvres un site, ton navigateur (Chrome, Safari…) télécharge 3 sortes de fichiers :

| Fichier | Rôle | Analogie |
|---|---|---|
| **HTML** | Le contenu et la structure : un titre, une barre de recherche, une image | Le squelette |
| **CSS** | L'apparence : couleurs, tailles, disposition, adaptation au téléphone | Les vêtements |
| **JavaScript** | Le comportement : quand je tape « pika », afficher Pikachu | Les muscles |

Notre site sera **statique** : pas de serveur qui calcule des choses ni de base de données. Le navigateur reçoit les fichiers une fois, puis tout se passe sur le téléphone de l'utilisateur. Avantages : c'est **gratuit** à héberger, **très rapide**, et rien ne peut "tomber en panne" côté serveur.

---

## 2. Les outils choisis (et pourquoi)

### Node.js et npm, la boîte à outils

- **Node.js** permet de faire tourner du JavaScript **sur ton ordinateur** (pas seulement dans un navigateur). Tous les outils ci-dessous en ont besoin. Tu as la version 24.
- **npm** (*Node Package Manager*) est fourni avec Node. Il télécharge des **paquets**, c'est-à-dire du code écrit par d'autres qu'on réutilise au lieu de tout réécrire.

Quand on tape `npm install react`, npm télécharge React dans le dossier `node_modules/`.

> ⚠️ `node_modules/` est énorme et **ne se modifie jamais à la main**. Si tu le supprimes, `npm install` le recrée à l'identique.

### TypeScript, du JavaScript avec des étiquettes

JavaScript laisse tout passer, même les erreurs. TypeScript ajoute des **types** : on dit à l'avance ce que contient chaque chose.

```ts
// JavaScript : rien n'empêche cette bêtise
const pokemon = { nom: "Pikachu", types: ["electric"] };
pokemon.types = 42; // 😱 aucune alerte

// TypeScript : on décrit la forme des données
interface Pokemon {
  nom: string;          // du texte
  types: TypeId[];      // une liste de types valides
}
// pokemon.types = 42  → ❌ erreur affichée AVANT même de lancer le site
```

C'est comme un correcteur d'orthographe pour le code. Les fichiers TypeScript se terminent par `.ts` (ou `.tsx` quand ils contiennent de l'interface React).

> 💡 Il a déjà servi : en écrivant la doc, TypeScript a repéré une erreur dans mon calcul des types (fichier `src/lib/types.ts`). Corrigée en une ligne.

### React, construire l'interface en briques

Sans React, pour mettre à jour la page quand on tape dans la recherche, il faudrait dire au navigateur à la main « efface cette ligne, ajoute celle-ci, change cette image… ». C'est vite ingérable.

Avec React, on découpe l'interface en **composants** (des briques de LEGO) et on décrit **à quoi ça doit ressembler** selon les données. React se charge de mettre la page à jour.

```tsx
// Un composant = une fonction qui renvoie un morceau d'interface
function TypeBadge({ type }) {
  return <span className="badge">{type}</span>;
}

// On le réutilise partout
<TypeBadge type="Feu" />
<TypeBadge type="Vol" />
```

On verra ça en détail à la phase 3.

### Vite, l'atelier de développement

**Vite** sert à deux choses :

1. **Pendant qu'on développe** (`npm run dev`) : il lance le site sur ton PC et **rafraîchit la page tout seul** dès que tu enregistres un fichier.
2. **Pour la mise en ligne** (`npm run build`) : il transforme notre TypeScript/React en fichiers HTML/CSS/JS optimisés, que le navigateur sait lire.

### Vitest, les tests automatiques

Des petits programmes qui vérifient que notre code fait ce qu'on attend. Par exemple : « Si je cherche *pikatchu*, le premier résultat doit être Pikachu ». On les lance avec `npm test`. Si on casse quelque chose plus tard sans s'en rendre compte, un test passe au rouge.

### Git, l'historique du projet

Git garde une **photo** du projet à chaque étape importante (un *commit*). Si on casse tout, on peut revenir en arrière. Le dépôt est créé (`git init`), mais **aucun commit n'a encore été fait** : on le fera ensemble quand tu voudras.

---

## 3. Les fichiers de configuration

### `package.json`, la fiche d'identité du projet

```json
{
  "name": "sensidex",
  "scripts": {
    "dev": "vite",                       ← npm run dev
    "build": "tsc -b && vite build",     ← vérifie les types PUIS construit
    "data": "node scripts/build-data.mjs",
    "test": "vitest run"
  },
  "dependencies": { ... },     ← paquets utilisés par le site lui-même (React…)
  "devDependencies": { ... }   ← outils utilisés seulement pendant le développement (Vite, TypeScript…)
}
```

Les **scripts** sont des raccourcis : `npm run data` exécute en fait `node scripts/build-data.mjs`.

Le paquet `@fontsource-variable/plus-jakarta-sans` est une **police d'écriture**. Il est installé mais pas encore utilisé : il servira à la phase design (on pourra en changer).

> `package-lock.json` est généré automatiquement. Il note la version **exacte** de chaque paquet, pour que le projet s'installe pareil partout. On ne le touche pas.

### `tsconfig.json`, les réglages de TypeScript

La ligne la plus importante est `"strict": true` : TypeScript est réglé en mode **exigeant**. Il râle plus souvent, mais il attrape beaucoup plus d'erreurs. C'est un bon choix pour apprendre.

### `vite.config.ts`, les réglages de Vite

```ts
export default defineConfig({
  plugins: [react()],    // Vite comprend React
  server: { host: true }, // permet d'ouvrir le site depuis ton téléphone sur le même Wi-Fi
});
```

Le `host: true` sera très utile : pendant le développement, tu pourras tester le site **directement sur ton téléphone** pour vérifier le responsive en vrai.

### `.gitignore`

La liste des fichiers que Git doit ignorer : `node_modules` (trop gros, re-téléchargeable), `dist` (généré par le build), `.cache` (les données brutes téléchargées).

---

## 4. Ce qui a été tapé pour créer tout ça

Pour info (pas besoin de le refaire) :

```bash
git init                                   # crée le dépôt Git
npm i react react-dom                      # installe React
npm i -D vite @vitejs/plugin-react typescript vitest ...   # -D = outils de développement
```

---

## ✋ À toi de jouer

1. Ouvre un terminal dans `D:\pokesite` (dans VS Code : menu *Terminal → Nouveau terminal*).
2. Tape `node -v` : tu dois voir `v24...`.
3. Tape `npm test` : tu dois voir **15 tests passés** en vert.
4. Ouvre `package.json` et repère les 5 scripts.

Si une étape ne marche pas, copie-moi le message d'erreur.

➡️ Suite : [Phase 1, données et logique](01-donnees-et-logique.md)
