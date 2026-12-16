---
status: accepted
---

# Une entrée est terminée quand je le décide

Remplace l'ADR 0002. Une Entry porte un `completedAt`, posé quand je touche « Terminer » à l'étape Résultat, ou « Terminer quand même » s'il reste des étapes vides ; sans lui, c'est un Draft. Certaines entrées n'iront jamais au bout (pas de pensée réaliste trouvée, mise en question jugée inutile) : avec un statut déduit du contenu, elles restaient pour toujours dans « À terminer ». Terminer devient donc une décision, et la liste des éléments manquants un simple avertissement.

## Consequences

- `completedAt` n'est jamais effacé : modifier une Completed Entry, même en retirant un élément ou en ajoutant une émotion non réévaluée, la laisse terminée. Pas d'action « Rouvrir ». Terminer à nouveau garde le premier `completedAt`.
- Une Completed Entry peut avoir des étapes vides : l'interface ne suppose jamais qu'elle est remplie.
- Le récapitulatif « Il manque encore quelques éléments » liste toutes les étapes vides de 1 à 5, mise en question comprise. Seule la Situation reste obligatoire, pour enregistrer l'Entry.
- La sauvegarde automatique du formulaire ne doit jamais écraser `completedAt`.
- La réévaluation d'une émotion (`after`) n'est toujours écrite qu'au tap « Terminer », jamais au simple pré-remplissage ; sinon toute entrée paraîtrait réévaluée.
