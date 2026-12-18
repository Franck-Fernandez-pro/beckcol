# Outillage

## Vérifier

`npm run check` enchaîne lint, typecheck et tests, comme la CI (`.github/workflows/ci.yml`).

Après un changement d'outillage (dépendances, config ESLint, Prettier, Jest ou TypeScript), committe puis vérifie dans un clone propre : le dossier de travail contient des fichiers que Metro réécrit, donc un vert local ne garantit pas un vert en CI.

```bash
D=$(mktemp -d) && git clone . "$D" && cd "$D" && npm ci && npm run check
```

## Node et lockfile

`.nvmrc` vaut `26` : la CI prend la dernière version de Node 26 et son npm. `package.json` déclare `engines.node` et `.npmrc` active `engine-strict` : npm refuse de tourner avec une autre version de Node, car un autre npm produit un `package-lock.json` que `npm ci` refuse en CI (`Missing: … from lock file`). Lance `nvm use` avant toute commande npm.

Pour changer de version de Node, mets à jour ensemble `.nvmrc`, `engines.node` et le lockfile (`npm install` sans supprimer `package-lock.json`, pour garder les versions résolues), puis vérifie dans un clone propre.

## Nouveau module natif

Un paquet avec du code natif (plugin dans `app.json`, ou `npx expo install` qui le signale) n'existe pas dans le binaire déjà installé sur le simulateur : Metro seul ne suffit pas. Reconstruis avec `npm run ios`, qui relance `pod install` (le script fixe `LANG`, sans quoi CocoaPods plante). Si plusieurs simulateurs tournent, passe `-- --device <nom ou UDID>`. Préfixe par `EXPO_PUBLIC_SEED=1` pour charger les entrées d'exemple et comparer le rendu aux captures de `design/screens/`.

Pour vérifier une étape sur le simulateur :

- `npm run ios` construit, installe et ouvre l'app, puis rend la main ; il réutilise Metro s'il tourne déjà sur le port 8081.
- Une étape s'ouvre directement : `xcrun simctl openurl booted beckcol://entry/<id>/edit/<étape>`, avec un id d'étape de `STEPS` (`src/domain/steps.ts`). Entrées d'exemple : `seed-2` est le brouillon, `seed-1` et `seed-3` sont terminées.
- iOS demande « Open in BeckCol? » à chaque lien : touche « Open ».

## Fichiers générés par Metro

Metro (`npm start`, `npm run ios`) génère `uniwind-types.d.ts` et réécrit `node_modules/uniwind/uniwind.css`.

- `uniwind-types.d.ts` est versionné : la CI ne lance pas Metro, et `tsc` en a besoin pour typer `className`. Après un changement des thèmes dans `global.css`, relance `npm start` et committe le fichier régénéré.
- `expo-env.d.ts` reste hors de git.
- `tsconfig.json` liste `types` explicitement, car TypeScript 6 n'inclut plus les `@types/*` par défaut : un nouveau paquet de types globaux s'ajoute là.

## Prettier sans tri des classes

`prettier-plugin-tailwindcss` est volontairement absent : il trie les classes d'après `node_modules/uniwind/uniwind.css`, que Metro réécrit. L'ordre différait entre le poste et la CI, et le lint ne cassait qu'en CI.
