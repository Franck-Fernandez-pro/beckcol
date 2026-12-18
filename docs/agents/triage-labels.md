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

## `ready-for-agent` carries its test seams

A ticket labelled `ready-for-agent` has a « Seams de test » section, so the `tdd` skill starts from seams the human has already validated. One seam per line: the public interface under test, what it catches, what it misses.

```markdown
## Seams de test

- **`missingItems(entry)`** : attrape un oubli d'étape ou un mauvais ordre ; rate le rendu du récapitulatif.
```

Every skill that applies the label writes this section: `to-tickets` in each ticket it publishes, `triage` in the agent brief.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.
