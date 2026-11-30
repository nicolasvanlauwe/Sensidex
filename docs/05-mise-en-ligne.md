# Phase 5 : la mise en ligne

> **Objectif :** que Sensidex soit accessible à tout le monde, à l'adresse **https://sensidex.vercel.app**.
> **Ce que tu vois à la fin :** le site en ligne, mis à jour automatiquement à chaque `git push`.

---

## 1. Comment ça marche

Jusqu'ici, le site tournait sur ton PC (`npm run dev`) : personne d'autre ne pouvait le voir. Pour le mettre en ligne, il faut un **hébergeur**, un ordinateur allumé en permanence qui envoie les fichiers du site à chaque visiteur.

Notre site est **statique** : après `npm run build`, ce n'est qu'un dossier `dist/` de fichiers (HTML, CSS, JavaScript, images). L'hébergeur n'a rien à calculer, il envoie juste ces fichiers. C'est pour ça que c'est gratuit.

On utilise **Vercel**, relié à ton dépôt GitHub. À chaque `git push` :

```
ton PC ──git push──► GitHub ──prévient──► Vercel
                                           1. télécharge le code
                                           2. npm install
                                           3. npm test           ← si un test échoue, on s'arrête là
                                           4. npm run build
                                           5. met dist/ en ligne
```

C'est ce qu'on appelle le **déploiement continu** : tu ne mets jamais le site en ligne « à la main ».

---

## 2. Les fichiers préparés

### `vercel.json` : les réglages de Vercel

```json
"buildCommand": "npm test && npm run build",
```

La commande que lance Vercel. `&&` veut dire « puis, **seulement si** la première a réussi ». Si un test échoue, le build ne se lance pas, et **l'ancienne version reste en ligne**. Un bug détecté par les tests ne peut donc pas arriver sur le site.

```json
"rewrites": [{ "source": "/((?!assets/).*)", "destination": "/index.html" }],
```

La fameuse ligne de la phase 4a. Quand quelqu'un ouvre `sensidex.vercel.app/dracaufeu`, Vercel cherche un fichier `dracaufeu`, et il n'existe pas. Cette **réécriture** dit : « dans ce cas, renvoie `index.html` ». React lit ensuite l'adresse et affiche Dracaufeu. Sans elle, on aurait une erreur 404.

`(?!assets/)` veut dire « sauf les adresses qui commencent par `assets/` » : un fichier de code manquant doit vraiment donner une erreur, pas la page d'accueil. Les vrais fichiers (`favicon.svg`, `robots.txt`…) sont toujours servis en priorité.

```json
"headers": [{ "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }]
```

Le **cache**, signalé par Lighthouse en 4c. Les fichiers du dossier `assets/` ont un nom qui change à chaque modification (`index-B_QwLGzh.js`). Le navigateur peut donc les garder **un an** (31 536 000 secondes) sans jamais les redemander : quand le code change, le nom change aussi. Les visites suivantes sont quasi instantanées.

### `package.json` : la version de Node

```json
"engines": { "node": "24.x" }
```

Vercel utilisera la même version de Node que ton PC.

### L'aperçu des liens : `index.html` et `public/og-image.jpg`

Quand tu colles un lien dans WhatsApp, Discord ou Messenger, l'application lit des balises spéciales, appelées **Open Graph**, pour afficher un aperçu :

```html
<meta property="og:title" content="Sensidex : les faiblesses de ton Pokémon" />
<meta property="og:image" content="https://sensidex.vercel.app/og-image.jpg" />
```

L'image fait 1 200 × 630 pixels, le format standard. Elle est en JPEG (74 Ko), car WhatsApp ignore les images de plus de 300 Ko environ.

⚠️ **Limite :** tous les liens affichent le **même** aperçu, même `/dracaufeu`. Les applications lisent `index.html` sans lancer React, donc elles ne voient jamais le nom du Pokémon. Avoir un aperçu par Pokémon demanderait un serveur, ce qu'on n'a pas.

---

## 3. Mettre en ligne : à toi de jouer !

**Avant tout**, commite et pousse cette phase (`vercel.json` doit être sur GitHub).

### Étape 1 : créer ton compte Vercel

1. Va sur **https://vercel.com/signup**.
2. Choisis **Hobby** (le plan gratuit, pour les projets perso), puis donne un nom.
3. Clique sur **Continue with GitHub** et accepte.

### Étape 2 : importer le projet

1. Sur le tableau de bord, clique sur **Add New…** → **Project**.
2. Dans **Import Git Repository**, trouve `pokesite` et clique sur **Import**.
   - Tu ne le vois pas ? Clique sur **Adjust GitHub App Permissions**, puis donne accès au dépôt `pokesite` (**Only select repositories** suffit).
3. Sur l'écran de configuration :
   - **Project Name** : écris **`sensidex`**. ⚠️ C'est important : ce nom donne l'adresse `sensidex.vercel.app`.
   - **Framework Preset** : **Vite** (normalement détecté tout seul).
   - Ne touche à rien d'autre : `vercel.json` s'occupe du reste.
4. Clique sur **Deploy**.

### Étape 3 : admirer

Au bout d'environ une minute, des confettis s'affichent. Clique sur l'aperçu : ton site est en ligne ! 🎉

Vérifie dans **Settings** → **Domains** que l'adresse est bien `sensidex.vercel.app`. Si elle est différente (nom déjà pris…), dis-le-moi : il faudra changer l'adresse de l'image dans `index.html`.

---

## 4. La vie après la mise en ligne

### Mettre à jour le site

Rien de nouveau : `git add`, `git commit`, `git push`. Vercel s'occupe du reste. Tu peux suivre la mise en ligne dans l'onglet **Deployments** de ton projet.

### Si une mise en ligne échoue

Dans **Deployments**, elle apparaît en rouge avec **Error**. Clique dessus pour lire le **journal** (les logs) : tu y verras quel test a échoué, ou quelle erreur TypeScript bloque. Le site, lui, reste sur la dernière version qui marchait.

Pour éviter les surprises, lance `npm test` et `npm run build` sur ton PC avant de pousser.

### Les « previews »

Si un jour tu travailles sur une autre **branche** Git que `main`, chaque push sur cette branche crée une **preview** : une copie du site à une adresse à part, pour tester sans toucher au vrai site. Seule la branche `main` met à jour `sensidex.vercel.app`.

### Plus tard : un vrai nom de domaine

Si tu achètes `sensidex.fr` (environ 7 à 12 € par an), tu pourras l'ajouter dans **Settings** → **Domains**. Vercel t'indiquera quoi régler chez le vendeur du domaine. Il faudra aussi changer l'adresse de l'image dans `index.html`.

---

## ✋ À toi de jouer (une fois en ligne)

**Exercice 1 : les vérifications (facile)**

Sur ton téléphone, en 4G (Wi-Fi coupé) :

1. Ouvre `https://sensidex.vercel.app/dracaufeu` directement. La fiche de Dracaufeu s'affiche-t-elle ?
2. Recharge la page. Toujours là ?
3. Envoie-toi le lien sur WhatsApp ou Discord. Vois-tu l'aperçu avec l'image ?
4. Menu du navigateur → **Sur l'écran d'accueil** (iPhone) ou **Ajouter à l'écran d'accueil** (Android). L'icône Sensidex apparaît-elle ? Le site s'ouvre-t-il en plein écran ?

**Exercice 2 : ta première mise à jour en ligne (facile)**

Change le titre de l'accueil dans `App.tsx`, commite et pousse. Regarde l'onglet **Deployments** sur Vercel : combien de temps avant que le changement soit en ligne ? Remets le titre (et repousse !).

**Exercice 3 : le filet de sécurité (moyen)**

Casse volontairement un test : dans `types.test.ts`, change un `toBe(2)` en `toBe(3)`. Commite et pousse. Que se passe-t-il sur Vercel ? Et sur le site ? Répare, et repousse.

<details>
<summary>Réponse</summary>

La mise en ligne échoue (en rouge dans **Deployments**), et le journal montre le test raté. Le site, lui, reste sur la version précédente : les visiteurs ne voient rien. Une fois le test réparé et poussé, une nouvelle mise en ligne repart toute seule.
</details>

---

⬅️ Précédent : [Phase 4c, les petits détails](04c-details.md) · ➡️ Suite : [Phase 6, les statistiques](06-statistiques.md)

🎉 **Bravo, Sensidex est en ligne !** Pour la suite, quelques idées : le côté **attaque** (quels types ton Pokémon frappe fort), un **constructeur d'équipe** (les faiblesses communes d'une équipe de 6), ou un **vrai nom de domaine**.
