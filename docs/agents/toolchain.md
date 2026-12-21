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
- Relancer l'app sans reconstruire : `xcrun simctl openurl booted "beckcol://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081"`.
- Lance Metro sans `CI=1` : cette variable coupe le rechargement à chaud, et une modification n'apparaît qu'après reconstruction.
- Le bouton engrenage du dev client recouvre l'étape 6 de l'indicateur : un tap à cet endroit n'atteint pas l'app et l'arbre d'accessibilité revient vide. Fais glisser l'engrenage en bas à gauche.
- `Intl` ne donne pas le même texte sous Jest (ICU de Node) et sur iOS (Hermes) : un format de date se vérifie à l'écran.

## Lancer sur l'iPhone avec Expo Go

`npm run go` démarre Metro en mode Expo Go ; scanne le QR code avec l'appareil photo de l'iPhone, sur le même Wi-Fi que le Mac (sinon `npm run go -- --tunnel`). Expo Go doit servir le SDK 58 : `npx expo install --check` aligne les versions natives qu'il embarque (`react-native-worklets` notamment).

Les entrées saisies dans Expo Go restent dans Expo Go et ne passent pas à l'app installée (#4). Un nouveau module natif absent d'Expo Go impose le dev client.

## Fichiers générés par Metro

Metro (`npm start`, `npm run ios`) génère `uniwind-types.d.ts` et réécrit `node_modules/uniwind/uniwind.css`.

- `uniwind-types.d.ts` est versionné : la CI ne lance pas Metro, et `tsc` en a besoin pour typer `className`. Après un changement des thèmes dans `global.css`, relance `npm start` et committe le fichier régénéré.
- `expo-env.d.ts` reste hors de git.
- `.expo/types/router.d.ts` (routes typées, hors de git) n'est régénéré que par Metro. Après l'ajout ou le renommage d'une route, lance `npm start` une fois : sinon `tsc` échoue en local sur les nouveaux chemins (`/entry/${string}`…) alors que la CI passe.
- `tsconfig.json` liste `types` explicitement, car TypeScript 6 n'inclut plus les `@types/*` par défaut : un nouveau paquet de types globaux s'ajoute là.

## Prettier sans tri des classes

`prettier-plugin-tailwindcss` est volontairement absent : il trie les classes d'après `node_modules/uniwind/uniwind.css`, que Metro réécrit. L'ordre différait entre le poste et la CI, et le lint ne cassait qu'en CI.

## Ajouter un composant React Native Reusables

Copie la source uniwind du registre (`founded-labs/react-native-reusables`, `packages/registry/src/uniwind/components/ui/`) dans `src/components/ui/`, puis adapte-la :

- couleurs : tokens de `global.css` à la place de la palette Tailwind et des variantes `dark:` (le lint refuse les deux) ;
- `bg-background` sur un bouton ou une surface : les maquettes utilisent souvent `card`, compare avec `design/reference-html/` ;
- overlay ou conteneur `Pressable` : `accessible={false}`, sinon VoiceOver regroupe tout son contenu en un seul élément. Vérifie l'arbre d'accessibilité sur le simulateur.
