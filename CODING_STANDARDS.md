# Règles de code

Appliquées en revue. Les règles mécaniques (couleurs, vocabulaire, Dynamic Type, formats de date) sont dans `eslint.config.js`.

## Commentaires

Le code s'explique par ses noms et ses tests. Un commentaire est l'exception : il porte un pourquoi que le code ne peut pas dire (contournement d'un typage ou d'un bug de bibliothèque, piège de plateforme, contrainte externe), en une ligne. Les directives d'outils (`eslint-disable`, `@type`, `global`) restent.
