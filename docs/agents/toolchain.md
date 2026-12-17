# Outillage

## Vérifier

`npm run check` enchaîne lint, typecheck et tests, comme la CI (`.github/workflows/ci.yml`).

Après un changement d'outillage (dépendances, config ESLint, Prettier, Jest ou TypeScript), committe puis vérifie dans un clone propre : le dossier de travail contient des fichiers que Metro réécrit, donc un vert local ne garantit pas un vert en CI.

```bash
D=$(mktemp -d) && git clone . "$D" && cd "$D" && npm ci && npm run check
```

## Node et lockfile

`.nvmrc` vaut `24` : la CI prend la dernière version de Node 24 et son npm. Avant de toucher aux dépendances, mets le poste au même niveau (`nvm install 24`) : un npm plus ancien produit un `package-lock.json` que `npm ci` refuse en CI (`Missing: … from lock file`).

## Fichiers générés par Metro

Metro (`npm start`, `npm run ios`) génère `uniwind-types.d.ts` et réécrit `node_modules/uniwind/uniwind.css`.

- `uniwind-types.d.ts` est versionné : la CI ne lance pas Metro, et `tsc` en a besoin pour typer `className`. Après un changement des thèmes dans `global.css`, relance `npm start` et committe le fichier régénéré.
- `expo-env.d.ts` reste hors de git.
- `tsconfig.json` liste `types` explicitement, car TypeScript 6 n'inclut plus les `@types/*` par défaut : un nouveau paquet de types globaux s'ajoute là.

## Prettier sans tri des classes

`prettier-plugin-tailwindcss` est volontairement absent : il trie les classes d'après `node_modules/uniwind/uniwind.css`, que Metro réécrit. L'ordre différait entre le poste et la CI, et le lint ne cassait qu'en CI.
