---
status: superseded by ADR-0003
---

# Statut d'une entrée déduit de son contenu

Une Entry n'a pas de champ `status` stocké : elle est terminée si et seulement si `isComplete(entry)` est vrai (Situation, au moins une Automatic Thought, au moins une Emotion et chacune notée avant puis réévaluée dans l'Outcome, au moins une Realistic Thought ; Questioning facultative), sinon c'est un Draft. Un statut stocké pouvait contredire le contenu, par exemple une entrée « terminée » dont on a supprimé toutes les pensées réalistes ; le déduire rend cet état impossible.

## Consequences

- Modifier une entrée terminée peut la faire redevenir brouillon (suppression d'un élément requis, ajout d'une émotion pas encore réévaluée) : c'est voulu.
- La réévaluation d'une émotion n'est écrite qu'à la validation de l'étape Résultat (« Terminer »), jamais au simple pré-remplissage ; sinon toute entrée paraîtrait réévaluée.
