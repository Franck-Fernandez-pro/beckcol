# Dossier design de BeckCol

Ce dossier contient tout le design de l'app, prêt à être utilisé par Claude Code.

## Installation

1. Décompresse l'archive à la racine du projet : tu obtiens un dossier `design/`.
2. Ajoute le bloc ci-dessous à la fin du `CLAUDE.md` du projet (crée le fichier s'il n'existe pas).
3. Lance Claude Code et commence par la première demande proposée plus bas.

## Bloc à ajouter dans CLAUDE.md

```markdown
## Design

Le design de l'app est dans `design/`. Lis `design/DESIGN.md` avant toute tâche d'interface.

- `design/DESIGN.md` : spécification complète (principes, vocabulaire, tokens, typographie, composants, écrans, états, comportements, modèle de données). Il fait foi pour le comportement.
- `design/screens/clair/` et `design/screens/sombre/` : captures de chaque écran et état (@2x, 390 pt de large). Elles font foi pour la mise en page : ouvre la capture correspondante avant de coder ou de modifier un écran, et compare ton rendu avec elle.
- `design/tokens/global.css` : tokens de couleur clair / sombre au format Uniwind. Utilise uniquement ces tokens (bg-background, text-foreground, bg-primary, text-primary-text…), jamais de couleur en dur.
- `design/reference-html/` : source HTML des maquettes, pour retrouver une valeur exacte (marge, taille, rayon). Ne pas porter ce HTML tel quel.

Règles :
- Interface en français, vocabulaire de DESIGN.md (jamais « fiche », « score », « pensée alternative »).
- Pas de couleur primary pour du texte sur le fond : utiliser primary-text.
- Zones tactiles ≥ 44 pt, actions principales en bas, safe areas respectées, Dynamic Type supporté.
- Sauvegarde automatique, jamais de bouton « Enregistrer ».
- Composants React Native Reusables ; slider et sélecteur de date natifs iOS.
```

## Première demande suggérée à Claude Code

> Lis `design/DESIGN.md` et intègre les tokens de `design/tokens/global.css` dans le `global.css` du projet (Uniwind). Charge la police Inter avec `@expo-google-fonts/inter`. Puis construis la Home dans ses trois états (vide, avec entrées, swipe + confirmation) en t'appuyant sur les captures `design/screens/clair/home*.png` et `design/screens/sombre/home*.png`, avec les données d'exemple de DESIGN.md.

Ensuite, avance écran par écran : détail d'une entrée, puis le formulaire étape par étape.

## Contenu

```
design/
├── README.md              ce fichier
├── DESIGN.md              la spécification
├── tokens/
│   ├── global.css         tokens Uniwind (clair / sombre), rayons, polices
│   ├── tokens.json        les mêmes valeurs en JSON
│   └── tokens.png         planche visuelle
├── screens/
│   ├── clair/             18 captures
│   └── sombre/            18 captures
└── reference-html/        36 maquettes HTML (référence)
```
