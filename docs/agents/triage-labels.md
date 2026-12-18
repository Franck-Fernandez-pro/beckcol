# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.

## `ready-for-agent` carries its test seams

A ticket labelled `ready-for-agent` has a « Seams de test » section, so the `tdd` skill starts from seams the human has already validated. One seam per line: the public interface under test, what it catches, what it misses.

```markdown
## Seams de test

- **`isStepFilled(entry, step)`** : attrape une étape comptée remplie à tort ; rate l'affichage de l'indicateur d'étapes.
```

Every skill that applies the label writes this section: `to-tickets` and `to-spec` in each ticket they publish, `triage` in the agent brief.
