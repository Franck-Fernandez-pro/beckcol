# BeckCol — spécification design

Application iOS personnelle (un seul utilisateur) pour remplir les **cinq colonnes de Beck** : situation, pensées automatiques, émotions, mise en question, pensée réaliste, puis réévaluation des émotions (résultat).
iPhone uniquement, interface en français, mode clair et sombre selon le réglage système.

Stack visée : Expo + React Native Reusables (shadcn/ui pour React Native) + Uniwind (Tailwind v4).

## Fichiers de ce dossier

| Chemin | Contenu |
| --- | --- |
| `tokens/global.css` | Tokens de couleur clair / sombre au format Uniwind, rayons, polices. À fusionner dans le `global.css` du projet. |
| `tokens/tokens.json` | Les mêmes valeurs en JSON (référence). |
| `tokens/tokens.png` | Planche visuelle des tokens. |
| `screens/clair/*.png`, `screens/sombre/*.png` | Les 18 écrans × 2 modes, à l'échelle @2x (390 pt de large). |
| `reference-html/*.dc.html` | Source HTML des maquettes : styles inline lisibles pour retrouver une marge, une taille ou une couleur exacte. **Référence uniquement**, ne pas porter tel quel. |

Les PNG font foi pour la mise en page ; ce document fait foi pour le comportement.

## Principes

- Calme, sobre, rassurant, non clinique. Beaucoup d'espace, peu d'éléments par écran, aucune friction.
- **Sauvegarde automatique** de chaque champ, à chaque modification. Il n'existe aucun bouton « Enregistrer ».
- Utilisable à une main : actions principales en bas, dans la zone du pouce.
- Zones tactiles ≥ 44 pt partout.
- Conventions iOS : safe areas, grand titre sur la Home, barre de navigation avec retour, geste de retour (dans le formulaire, il ramène à l'étape précédente).
- Texte compatible Dynamic Type : utiliser des tailles relatives / `allowFontScaling`, laisser les conteneurs grandir en hauteur.

## Vocabulaire (à respecter dans l'UI)

entrée · brouillon (section « À terminer ») · terminée · situation · pensée automatique · conviction (0–100 %) · émotion · intensité (0–10) · mise en question · question-guide · pensée réaliste · résultat.
**Interdits** : « fiche », « score », « pensée alternative ».
Les consignes tutoient l'utilisateur (« Quelles émotions as-tu ressenties ? »).

## Tokens

Voir `tokens/global.css`. Résumé :

| Token | Clair | Sombre | Usage |
| --- | --- | --- | --- |
| background | #F9F7F3 | #1E1C19 | fond d'écran |
| foreground | #2A2621 | #EBE6DE | texte principal |
| card | #FFFFFF | #272420 | cartes, champs, lignes de liste |
| muted | #F1EDE6 | #302C27 | piste des sliders, sélecteur de date, badges neutres |
| muted-foreground | #6B6358 | #ADA598 | consignes, dates, légendes |
| primary | #D6BC92 | #D6BC92 | boutons principaux, bouton +, étape courante, remplissage des sliders |
| primary-foreground | #2A2114 | #2A2114 | texte et icônes sur primary |
| primary-text | #7A5F38 | #D6BC92 | **hors shadcn** — liens (« Modifier », « Compléter », retour) et valeurs mises en avant (« 6/10 », « 85 % ») |
| accent | #F2EADC | #3A3328 | puce sélectionnée, étape complétée, aide-mémoire, badge « Terminée » |
| accent-foreground | #4A3A22 | #F0E3CC | texte sur accent |
| destructive | #AF4A3F | #E08B80 | suppression |
| destructive-foreground | #FFFFFF | #2A1512 | texte sur destructive |
| border / input | #E7E1D7 | #39342D | bordures fines, séparateurs |
| ring | #C8B08A | #96784C | focus des champs |

Règle importante : **ne jamais utiliser `primary` comme couleur de texte sur le fond** (contraste 1,7:1 en clair). Utiliser `primary-text`.

Tous les couples texte / fond respectent au moins 4,5:1.

### Typographie

Inter partout (`@expo-google-fonts/inter`). En React Native chaque graisse est une famille distincte : `Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`, `Inter_700Bold`.

| Rôle | Taille / interligne | Graisse | Style Dynamic Type |
| --- | --- | --- | --- |
| Grand titre Home « BeckCol » | 34 / 41 | 700, tracking -0.025em | Large Title |
| Titre d'écran / d'étape | 28 / 34 | 700, tracking -0.025em | Title 1 |
| Valeur mise en avant (6/10, 85 %) | 28 / 32 | 600, chiffres tabulaires | — |
| Valeur avant → après (détail) | 22 / 28 | 600–700 | Title 2 |
| Titre de dialogue | 19 / 25 | 600 | Title 3 |
| Texte courant, titres de carte, boutons | 17 / 24 | 400–600 | Body / Headline |
| Consignes, texte secondaire | 15 / 21 | 400 | Subheadline |
| Dates de liste | 14 / 18 | 400 | Footnote |
| Overline (« Étape 3 sur 6 »), en-têtes de section, légendes | 13 / 18 | 500–600 | Footnote |

### Rayons, espacements, ombres

- Rayon 12 pt (cartes, champs, boutons) ; 18 pt pour les dialogues ; puces en pilule ; pastilles de l'indicateur d'étapes rondes (26 pt).
- Marges latérales : 16 pt (Home, détail), 20 pt (formulaire).
- Écart entre sections : 28 pt (Home), 16 pt (détail), 20 pt (formulaire).
- Boutons du bas : hauteur 50 pt, écart 12 pt ; « Suivant » / « Terminer » un peu plus large (flex 1.4) que « Précédent » (flex 1).
- Ombre uniquement sur le bouton + et les dialogues.

## Composants (React Native Reusables)

| Besoin | Composant |
| --- | --- |
| Boutons (principal, outline, destructive, ghost) | `Button` |
| Cartes du détail, zone de saisie, lignes de liste | `Card` |
| Textes | `Text` |
| Titre optionnel | `Input` |
| Situation, pensées, mise en question | `Textarea` |
| « Terminée », « Brouillon », « Avant 7 » | `Badge` |
| Séparateurs | `Separator` |
| Cartes repliables du détail, aide-mémoire, bandeau des pensées automatiques | `Accordion` / `Collapsible` |
| Puces d'émotion | `ToggleGroup` (type multiple) |
| Confirmation de suppression, récapitulatif « Il manque… » | `AlertDialog` |
| Intensité, conviction | **Slider natif iOS** (`@react-native-community/slider`) : `minimumTrackTintColor` = primary, `maximumTrackTintColor` = muted, curseur blanc système |
| Date et heure de la situation | **DateTimePicker natif iOS** en mode compact ; seule la teinte se personnalise |
| Suppression par glissement | `Swipeable` de react-native-gesture-handler (ou équivalent) |
| Icônes | lucide-react-native (x, plus, chevron-right, chevron-left, chevron-up/down, check, trash-2, arrow-right, lightbulb, heart) |

## Modèle de données

Les termes et les noms de champs suivent `GLOSSARY.md` ; le statut d'une entrée suit l'ADR 0003 (`docs/adr/`). En cas de désaccord sur le domaine, ce sont eux qui font foi.

```ts
type Entry = {
  id: string;
  title?: string;             // vide → titre calculé = ~40 premiers caractères de la situation, coupés au mot, + « … »
  situationDate: string;      // ISO, par défaut = maintenant, jamais dans le futur ; sert au tri
  situation: string;
  automaticThoughts: Thought[];
  emotions: Emotion[];
  questioning?: string;       // mise en question
  realisticThoughts: Thought[];
  completedAt?: string;       // posé par « Terminer » ou « Terminer quand même » → section « Terminées »
  createdAt: string;
  updatedAt: string;
};
type Thought = { id: string; text: string; belief: number };          // conviction 0–100, pas de 5, défaut 50
type Emotion = { id: string; label: string; before?: number; after?: number }; // intensité 0–10, pas de 1
```

- Une entrée est un **brouillon** tant que `completedAt` est vide. Une fois posé, `completedAt` n'est jamais effacé : modifier une entrée terminée, même en retirant un élément, la laisse terminée. Il n'y a pas d'action « Rouvrir ».
- `after` n'est écrit qu'au tap « Terminer », jamais au simple pré-remplissage de l'étape Résultat.
- **Émotions perso** : toute émotion saisie via « Autre… » qui n'est pas dans la liste courante ; on les retrouve en puces dans les entrées suivantes (liste dérivée des entrées existantes).
- Stockage local (un seul utilisateur, pas de compte).

## Écrans

Format iPhone 390 × 844 pt. Les fichiers indiqués existent en `screens/clair/` et `screens/sombre/`.

### 1. Home

- Grand titre « BeckCol ».
- Section « À terminer » (brouillons) puis section « Terminées », chacune avec son nombre. Tri par `situationDate`, la plus récente en premier. Une section vide est masquée.
- Ligne : titre (une ligne, tronqué par « … ») et date de la situation au format `lun. 14 déc., 18:30`, chevron à droite. Rien d'autre (pas d'intensité).
- Bouton flottant + (60 pt, primary) en bas à droite → crée une entrée et ouvre l'étape Situation.
- Glisser une ligne vers la gauche → action « Supprimer » (destructive, 92 pt) → `AlertDialog` de confirmation.

| État | Fichier |
| --- | --- |
| Vide (premier lancement) : pictogramme « cinq colonnes », « Aucune entrée pour l'instant », texte d'aide, « Touche + pour commencer. » | `home-vide.png` |
| Avec brouillon et entrées terminées | `home.png` |
| Ligne en cours de swipe | `home-swipe.png` |
| Confirmation de suppression | `home-confirmation.png` |

### 2. Détail d'une entrée

- Barre de navigation : retour « ‹ BeckCol » (primary-text).
- En-tête : titre (28 pt, sur plusieurs lignes si besoin), date de la situation, badge « Terminée » (accent) ou « Brouillon » (muted).
- **Brouillon uniquement** : bouton principal « Reprendre → » pleine largeur, avec en dessous « Reprend à l'étape N · Nom ». Il ouvre le formulaire à la **première étape incomplète**.
- Bloc « Émotions · avant → après » : une ligne par émotion, `Honte 7 → 3` (avant en muted-foreground, après en primary-text). Tant que le résultat n'est pas validé : titre « Émotions · avant », seule la valeur avant, légende « Après : à réévaluer à l'étape Résultat. »
- Cartes **dépliées par défaut**, repliables, dans l'ordre : Situation, Pensées automatiques (avec conviction %), Émotions (intensité /10), Mise en question, Pensées réalistes (avec conviction %). Chacune a un lien « Modifier » qui ouvre l'étape correspondante.
- Carte vide : « Non renseigné · **Compléter** » (Compléter ouvre l'étape).
- En bas, discret : « Supprimer l'entrée » (texte destructive + icône) → `AlertDialog` « Supprimer définitivement cette entrée ? » / « Elle disparaîtra de BeckCol. Cette action est irréversible. » / Annuler · Supprimer.

| État | Fichier |
| --- | --- |
| Entrée terminée (défilement complet) | `detail-terminee.png` |
| Brouillon incomplet (défilement complet) | `detail-brouillon.png` |
| Dialogue de suppression | `detail-suppression.png` |

### 3. Formulaire en 6 étapes (un écran par étape)

Commun à toutes les étapes :
- En-tête : ✕ « Fermer » à gauche → retour à l'écran d'origine, tout est déjà sauvegardé : la Home après le bouton +, le Détail après « Modifier », « Compléter » ou « Reprendre ». Au centre, indicateur des 6 étapes, **cliquable** (navigation libre) : étape courante = pastille primary avec son numéro ; étape remplie = pastille accent avec ✓ ; étape vide (voir **Étape vide** plus bas) = cercle bordé avec son numéro.
- Sous l'en-tête : overline « Étape N sur 6 », titre 28 pt, consigne courte (muted-foreground).
- Barre du bas fixe : « Précédent » (outline) / « Suivant » (primary). « Précédent » désactivé à l'étape 1. **« Suivant » n'est désactivé que si la situation est vide** ; toutes les autres étapes peuvent être sautées. Le contenu défile sous la barre.
- Geste de retour iOS = étape précédente (N − 1, pas l'historique de navigation) ; à l'étape 1, il quitte le formulaire comme ✕.

| Étape | Contenu | Fichier(s) |
| --- | --- | --- |
| 1 · Situation | Consigne : « L'événement précis, le fil d'idées ou la rêverie, ou les sensations physiques qui ont déclenché l'émotion. » Grand `Textarea`. Ligne « Date et heure » avec sélecteur natif compact (date + heure, maintenant par défaut). Champ discret « Titre (optionnel) », placeholder = titre calculé. | `f1-situation.png` |
| 1 · Situation, clavier ouvert | Le champ a le focus (bordure ring), la barre Précédent / Suivant remonte au-dessus du clavier. | `f1-situation-clavier.png` |
| 2 · Pensées automatiques | Carte de saisie : `Textarea` (placeholder « Ex. « Je ne suis pas à la hauteur » »), « Conviction » avec la valeur en grand (défaut 50 %), slider 0–100 % pas de 5, bouton « Ajouter » (désactivé si le texte est vide). Dessous : « Pensées ajoutées · N », chaque pensée modifiable sur place (texte + slider de conviction), suppression par swipe ; légende « Touche un texte pour le modifier, glisse vers la gauche pour supprimer. » | `f2-pensees.png` |
| 3 · Émotions | Puces : Tristesse, Anxiété, Peur, Colère, Honte, Culpabilité, Frustration, Déception, Jalousie, Dégoût, puis les émotions perso déjà utilisées, puis « + Autre… » (bordure pointillée, saisie libre). Une émotion ajoutée passe sa puce à l'état sélectionné (accent + ✓, inactive) et apparaît sous les puces : libellé, valeur (« 7/10 » ou « À évaluer »), ✕ pour la retirer, slider 0–10. **Aucune intensité présélectionnée** : tant que l'utilisateur n'a pas touché le slider, afficher « À évaluer » et un curseur estompé au milieu (le slider natif a toujours une valeur : garder `before` à `undefined` jusqu'au premier changement). | `f3-emotions-vide.png`, `f3-emotions.png` |
| 4 · Mise en question | Aide-mémoire repliable en lecture seule (fond accent, icône ampoule, « Questions-guides 9 ») listant les 9 questions-guides, puis grand `Textarea` libre. | `f4-mise-en-question.png` (replié), `f4-mise-en-question-guide.png` (déplié) |
| 5 · Pensée réaliste | Bandeau repliable (déplié par défaut, fond muted) « Mes pensées automatiques » avec leur conviction. Puis la même saisie qu'à l'étape 2 et la liste « Pensées réalistes ajoutées ». | `f5-pensee-realiste.png` |
| 6 · Résultat | Une ligne par émotion : libellé, badge « Avant 7 », nouvelle valeur en grand, slider 0–10 **pré-rempli avec la valeur après si elle existe, sinon la valeur avant** (une émotion sans valeur avant affiche « À évaluer », comme à l'étape 3) ; un repère vertical sur la piste marque toujours la valeur avant dès qu'elle diffère, légende « Le repère indique l'intensité avant. ». Le bouton principal devient « Terminer » : il enregistre les valeurs après, puis pose `completedAt` et ouvre le Détail si aucune étape n'est vide ; sinon il ouvre le récapitulatif ci-dessous. | `f6-resultat.png` |
| 6 · Entrée incomplète | Après « Terminer » si au moins une étape est vide : `AlertDialog` « Il manque encore quelques éléments », « Touche un élément pour le compléter maintenant, ou termine l'entrée telle quelle. », puis la liste de **toutes** les étapes vides de 1 à 5, mise en question comprise (ex. « Aucune mise en question · Étape 4 › ») ; chaque ligne mène à son étape. « Terminer quand même » (primary) pose `completedAt` et ouvre le Détail. « Fermer » ferme le dialogue : on reste à l'étape 6, l'entrée reste un brouillon, les valeurs après sont déjà enregistrées. | `f6-resultat-incomplet.png` |
| 6 · Aucune émotion | Carte centrée : icône, « Aucune émotion notée », « Ajoute au moins une émotion pour comparer ton état avant et après. », lien « Aller à l'étape Émotions → ». « Terminer » reste actif et ouvre le récapitulatif des étapes vides. | `f6-resultat-sans-emotion.png` |

Les 9 questions-guides (texte exact) :
1. Quelle est la probabilité que cette pensée soit vraie ? Qu'elle soit fausse ?
2. Existe-t-il une autre explication ?
3. Que peut-il arriver de pire, et pourrais-je y faire face ? De mieux ? Qu'est-ce qui est le plus réaliste ?
4. Que pourrais-je faire concrètement dans ce cas ?
5. Est-ce que je confonds ce que je crois et ce qui est un fait ?
6. Est-ce que je conclus sans avoir de preuve ?
7. Est-ce que j'anticipe des événements qui ne sont pas arrivés ?
8. Que changerait le fait de modifier ma pensée ?
9. Que dirais-je à un proche qui vivrait cette situation avec cette pensée ?

Consignes des étapes :
- Pensées automatiques : « Les pensées qui te sont venues sur le moment, telles quelles. Indique à quel point tu y crois. »
- Émotions : « Quelles émotions as-tu ressenties ? Donne à chacune une intensité de 0 à 10. »
- Mise en question : « Examine tes pensées automatiques comme un enquêteur bienveillant. Les questions-guides peuvent t'aider. »
- Pensée réaliste : « Formule une pensée plus juste et nuancée, à partir de ta mise en question. Indique à quel point tu y crois. »
- Résultat : « Après ce travail, où en sont tes émotions ? Le curseur part de ta première évaluation. »

**Étape vide** (pour l'indicateur d'étapes, « Reprendre » et, pour les étapes 1 à 5, le récapitulatif « Il manque encore quelques éléments ») : situation vide ; aucune pensée automatique ; aucune émotion, ou une émotion sans intensité avant ; mise en question vide ; aucune pensée réaliste ; résultat : aucune émotion, ou une émotion sans `after`.

**Première étape incomplète** (pour « Reprendre ») : la première étape vide, dans l'ordre des étapes. Si aucune n'est vide (brouillon rempli mais jamais terminé), « Reprendre » ouvre l'étape 6 · Résultat.

## Données d'exemple (pour le développement)

- **Terminée** — « Critique du rapport en réunion », lun. 14 déc., 18:30. Situation : « Réunion d'équipe : mon responsable a critiqué mon rapport devant tout le monde. » Pensées automatiques : « Je ne suis pas à la hauteur » (80 %) ; « Tout le monde va me juger » (70 %). Émotions : Honte 7 → 3 ; Anxiété 6 → 2. Mise en question : « Il a pointé deux sections précises, pas tout le rapport. Personne ne m'en a reparlé après la réunion. » Pensées réalistes : « La critique porte sur un rapport, pas sur ma valeur » (70 %) ; « J'ai déjà rendu des rapports bien reçus » (85 %).
- **Brouillon** — « Message de ma sœur resté sans réponse depuis hier », mar. 15 déc., 21:40. Une pensée automatique : « Elle m'en veut pour quelque chose » (75 %). Émotion : Tristesse 6.
- **Terminée** — « Réveillé·e à 4 h, impossible de me rendormir en pensant au déménagement. », sam. 12 déc., 04:10.
- Émotions perso d'exemple : Solitude, Impuissance.

## Hors périmètre

Statistiques, graphiques, recherche, filtres, verrou Face ID, export, notifications, onboarding.
