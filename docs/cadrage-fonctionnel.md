# ValenMatch — Cadrage fonctionnel v1.1

> Public : université / école supérieure. Édition : février 2027.
> Statut : v1.1, intègre les arbitrages du 7 décembre 2026.

---

## 1. La promesse

> Pendant le mois de février, les étudiants d'un même campus répondent à un test
> d'environ 6 minutes et découvrent, le 14 à 18h00, les personnes avec qui ils sont
> réellement compatibles — et comment les joindre.

Pas de swipe, pas de photo avant match, un seul rendez-vous annuel.

---

## 2. Contraintes structurantes

**L'application ne fonctionne qu'en février.** Elle ouvre le 1er, elle ferme le 28. Le reste de l'année, elle est éteinte — au mieux une page de pré-inscription en janvier.

**Conséquence : c'est un site web (PWA), pas une application mobile.** Personne n'installe une app pour 27 jours. Un lien qui s'ouvre dans le navigateur, qui se partage en story, qui marche sur tous les téléphones.

---

## 3. Les cinq invariants

1. **Rien n'est visible avant l'heure.** Aucun profil public, aucune liste de participants.
2. **Le match est mutuel ou il n'existe pas.** Le « non » reste silencieux.
3. **Le test est court mais précis.** 30 questions, environ 6 minutes. La précision vient de la nature des questions, pas de leur nombre.
4. **Le score est une indication, pas une mesure.** Une jauge + 3 dimensions nommées, jamais « 87 % ».
5. **Les données disparaissent.** Fermeture le 28 février, purge le 15 mars.

---

## 4. Le parcours

| # | État | Quand | Ce qui se passe |
|---|------|-------|-----------------|
| 0 | Pré-inscription | 15 – 31 janvier | email seul, liste d'attente |
| 1 | Inscription | 1er février | email universitaire + mot de passe |
| 2 | Accueil | aussitôt après | l'accueil s'ouvre sur une **alerte de profil incomplet** |
| 3 | Profil | avant le test | coordonnées, canal principal, filière, photo facultative |
| 4 | Test | 1er – 13 février | 30 questions, modifiable jusqu'au 13 à 23h59 |
| 5 | Attente | 13 – 14 février | compte à rebours + statistiques anonymes du campus |
| 6 | Dévoilement | 14 février, 18h00 | top 3 anonymisé : prénom + initiale, jauge, 3 points communs, 1 divergence |
| 7 | Choix | 14 – 17 février, 72h | oui silencieux à 1, 2 ou 3 personnes |
| 8 | Contact | 17 – 28 février | double oui → photo et canal principal révélés |
| 9 | Fermeture | 1er mars | l'app s'éteint, purge le 15 mars |

### Le profil en deux temps

L'inscription reste légère : email universitaire et mot de passe. Dès l'arrivée sur l'accueil, une **carte d'alerte** s'affiche — « Complète ton profil pour débloquer le test » — avec l'avancement (0/3, 1/3…). Le bouton du test reste grisé tant que le profil n'est pas complet.

Pourquoi ainsi plutôt qu'un formulaire obligatoire à l'inscription : on ne demande l'effort qu'après l'engagement. Le compte existe déjà, la carte rappelle l'objectif à chaque visite, et personne ne se décourage devant un mur de champs.

La carte n'est pas une fenêtre modale : une modale qui revient à chaque visite agace, une carte se lit et se referme.

---

## 5. Calendrier de février

| Date | Événement |
|------|-----------|
| 15 janv. | ouverture de la pré-inscription (email) |
| 1er fév. | ouverture complète : inscription, profil, test |
| 13 fév. 23h59 | fermeture du test, gel définitif du pool |
| 14 fév. 18h00 | dévoilement simultané pour tous |
| 17 fév. 18h00 | fin de la fenêtre de oui, révélation des contacts et des photos |
| 28 fév. | fermeture de l'application |
| 15 mars | purge des données |

> **Alerte planning** : 8 semaines jusqu'au 1er février. La pré-inscription du 15 janvier laisse 6 semaines de développement utile. Tenable pour un MVP, pas pour un produit fini.

---

## 6. Le profil

| Champ | Obligatoire | Visible quand |
|-------|-------------|---------------|
| Prénom + initiale du nom | oui | dès le dévoilement |
| Filière + année | oui | dès le dévoilement |
| 1 à 3 coordonnées déclarées | **au moins 1** | jamais toutes — voir ci-dessous |
| **Canal principal** (une seule) | oui | après double oui uniquement |
| Photo | non | après double oui uniquement |
| 3 tags (musique, série…) | non | dès le dévoilement |

### Le canal principal

L'étudiant peut déclarer jusqu'à trois coordonnées (WhatsApp, Instagram, Snapchat, Facebook), mais il en désigne **une seule** comme canal principal. C'est la seule qui sera révélée au match confirmé. Les autres restent stockées pour une seule raison : pouvoir changer d'avis jusqu'au 13 février, sans ressaisir.

Cette règle réduit fortement l'exposition. Afficher d'un coup un numéro WhatsApp, un Instagram et un Snapchat, c'est livrer trois identités à la fois.

**Formats validés** : numéro au format international pour WhatsApp, pseudo sans `@` ni espace pour Instagram et Snapchat, lien ou pseudo pour Facebook. Chaque canal devient un lien direct (`wa.me/…`, `instagram.com/…`, `snapchat.com/add/…`).

**Avertissement avant validation** : « Seul ton canal principal sera visible, et seulement par la personne avec qui tu auras un match confirmé. » Plus un bouton « retirer mes coordonnées » actif jusqu'au 14 février.

---

## 7. Le test

30 questions en six blocs, avec une pause ludique au milieu. Le parcours commence par les goûts et la personnalité, puis aborde les plans, les valeurs et enfin les habitudes plus personnelles. La question sur le tabac arrive vers la fin, juste avant les préférences associées. Les questions d'opinion acceptent une réponse libre de 60 caractères : elle ne pénalise jamais et peut rapprocher deux réponses si elles partagent un mot-clé.

Détail complet dans [conception-test.md](conception-test.md).

---

## 8. Le matching

| Dimension | Poids | Contenu |
|-----------|-------|---------|
| Vos soirées | 40 % | Q2, Q3, Q5, Q6, Q7 |
| Vos valeurs | 35 % | Q8, Q10, Q11, Q12 |
| Vos habitudes | 25 % | Q1, Q4 |

**Lignes rouges** : n'excluent une paire que si les deux les ont cochées, et seulement si le fait mesuré chez l'autre est incompatible. Une personne seule ne peut pas bloquer tout le monde.

**Construction des listes** : appariement glouton par score décroissant ; une personne apparaît au maximum 3 fois dans l'ensemble des listes. Objectif : maximiser les oui simultanés.

**Pas de Gale-Shapley** : trop rigide, produit des appariements forcés, ne gère pas le refus.

---

## 9. Les données sensibles

- Une seule question, facultative, jamais affichée, jamais dans le score : « Je souhaite être mis(e) en relation avec… » (étudiantes / étudiants / tout le monde / je préfère ne pas répondre). Filtre uniquement, chiffrée au repos.
- Aucune question sur la religion, la santé, l'origine, le revenu.

---

## 10. Périmètre négatif

- Pas de swipe, pas de feed, pas de « qui m'a liké ».
- Pas de photo avant match confirmé.
- **Pas de messagerie interne** : la conversation se poursuit sur le canal principal révélé.
- Pas de palmarès, pas de classement, pas de deuxième édition dans l'année.

---

## 11. Ce que change l'absence de messagerie

- **Moins de développement** : pas de chat, pas de stockage de messages.
- **Moins de risque juridique** : la surface RGPD se réduit au profil et au test.
- **À surveiller** : l'app ne protège plus après le contact. Il faut un bouton « signaler ce profil » et un bouton « retirer mes coordonnées » actifs jusqu'au 28 février.

---

## 12. Le problème du ratio

| Option | Conséquence |
|--------|-------------|
| Ne rien faire | beaucoup de non-matchs, déception collective |
| Équilibrer artificiellement | mensonge, mauvais matches |
| **Assumer et communiquer** | « tout le monde ne sera pas mis en relation, et ce n'est pas une évaluation » |

Recommandation : assumer, et passer à un **top 5** au-delà de 300 inscrits.

---

## 13. Arbitrages restants

1. ~~L'intensité~~ — **tranché** : une fois par bloc, sur la dernière question (Q4, Q7, Q12).
2. ~~Le top~~ — **tranché** : 3 personnes.
3. **Le libellé des 30 questions** : à valider par 10 étudiants avant de figer.
4. **Le ton du mail du 14 février** : jamais écrit, à faire.
5. **Les mentions légales** : qui est responsable de traitement, quelle base légale, combien de temps.
