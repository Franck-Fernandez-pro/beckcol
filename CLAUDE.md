## Agent skills

### Issue tracker

Issues live in GitHub Issues for Franck-Fernandez-pro/beckcol, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` plus `docs/adr/`. See `docs/agents/domain.md`.

## Design

Le design de l'app est dans `design/`. Lis `design/DESIGN.md` avant toute tâche d'interface.

- `design/DESIGN.md` : spécification de l'interface (principes, vocabulaire, tokens, typographie, composants, écrans, états, comportements). Il fait foi pour le comportement de l'interface.
- `design/screens/clair/` et `design/screens/sombre/` : captures de chaque écran et état (@2x, 390 pt de large). Elles font foi pour la mise en page : ouvre la capture correspondante avant de coder ou de modifier un écran, et compare ton rendu avec elle.
- `design/tokens/global.css` : tokens de couleur clair / sombre au format Uniwind. Utilise uniquement ces tokens (bg-background, text-foreground, bg-primary, text-primary-text…).
- `design/reference-html/` : source HTML des maquettes, pour retrouver une valeur exacte (marge, taille, rayon). Ne pas porter ce HTML tel quel.

Priorité en cas de désaccord : pour le domaine (termes, statut d'une entrée, modèle de données, noms de champs), `GLOSSARY.md` et `docs/adr/` font foi ; pour l'interface, `design/` fait foi.

Règles :

- Interface en français, vocabulaire de DESIGN.md.
- Texte d'accent sur le fond : primary-text.
- Zones tactiles ≥ 44 pt, actions principales en bas, safe areas respectées, Dynamic Type supporté.
- Sauvegarde automatique de chaque champ.
- Composants React Native Reusables ; slider et sélecteur de date natifs iOS.

## Commentaires

Le code s'explique par ses noms et ses tests. Un commentaire est l'exception : il porte un pourquoi que le code ne peut pas dire (contournement d'un typage ou d'un bug de bibliothèque, piège de plateforme, contrainte externe), en une ligne. Les directives d'outils (`eslint-disable`, `@type`, `global`) restent.

## Outillage

Vérifie avec `npm run check`. Changement d'outillage ou de thème, écart entre CI et local : `docs/agents/toolchain.md`.
