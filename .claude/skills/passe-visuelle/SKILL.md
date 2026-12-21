---
name: passe-visuelle
description: Passe visuelle sur le simulateur iOS, écran par écran contre les captures de design/screens/, en clair et en sombre. Use when a ticket's criteria say « correspond aux captures », after a code review of UI work, or before marking a UI PR ready.
---

Une **passe visuelle** compare l'app réelle aux captures. Les tests et la revue ne la remplacent pas : Jest ne voit ni l'ordre d'empilement natif, ni l'arbre VoiceOver, ni le rendu de `Intl` sous Hermes.

## Étapes

1. **Lister les écrans touchés.** À partir du diff, retrouve chaque écran et état dans la table des écrans de `design/DESIGN.md` (colonne capture). Terminé quand chaque fichier `.tsx` d'interface du diff mène à au moins une capture.

2. **Déléguer à un sous-agent.** Lance un sous-agent `general-purpose` avec la consigne ci-dessous et la liste des captures. Les captures d'écran restent ainsi hors de ton contexte. Terminé quand il a rendu son rapport.

3. **Corriger.** Chaque écart du rapport est corrigé (avec un test quand Jest peut le voir) ou noté dans la PR avec sa raison. Relance une passe ciblée sur les écrans corrigés.

## Consigne du sous-agent

> Passe visuelle de BeckCol sur le simulateur iOS. Lis d'abord `docs/agents/toolchain.md` (lancement, liens vers une étape, entrées d'exemple, pièges du simulateur). Lance l'app avec `EXPO_PUBLIC_SEED=1`.
>
> Pour chaque capture de la liste, en clair puis en sombre (`set_appearance`, capture dans `design/screens/clair/` ou `design/screens/sombre/`) : amène l'app dans le même état, prends une capture d'écran à l'échelle 0,4, lis la capture de référence, compare mise en page, couleurs, textes et formats. Sur chaque boîte de dialogue et chaque écran avec des boutons, lis aussi l'arbre d'accessibilité (`inspect`) : chaque bouton doit y être un élément à part.
>
> Pour les états qui demandent des données, crée tes propres entrées de test et supprime-les à la fin. Les autres entrées restent intactes. Remets l'apparence de départ.
>
> Ne modifie aucun fichier. Rends une ligne par écart : écran et mode, ce que montre la capture, ce que montre l'app, fichier probable. Termine par la liste des captures vérifiées sans écart.
