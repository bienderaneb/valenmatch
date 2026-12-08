# ValenMatch — Plan d'action

> De la maquette de quatre écrans au 15 mars 2027.
> Rédigé le 7 décembre 2026. Révision 1.

---

## 0. En une page

**Où on en est.** Le cadrage fonctionnel, la conception du test et un site de démonstration
existent. Le site calcule réellement les scores, gère les 30 questions,
les réponses libres, les lignes rouges et l'appariement. Il n'y a ni serveur, ni base
de données, ni email, ni mentions légales.

**La contrainte.** L'application ne fonctionne qu'en février. Elle ouvre le 1er,
elle ferme le 28. Le dévoilement est le 14 à 18h00. Ces trois dates ne se déplacent pas.

**Le temps réel.** 8 semaines calendaires jusqu'au 1er février, dont 2 semaines de
vacances (Noël et Nouvel An). Soit **environ 6 semaines de travail effectif**. Ce n'est
pas un détail de planning, c'est la contrainte principale du projet.

**Les cinq jalons non négociables.**

| # | Date | Jalon | Si raté |
|---|------|-------|---------|
| M1 | 15 janvier | page de pré-inscription en ligne | pas de masse critique le 1er février |
| M2 | 24 janvier | bêta fermée sur 30 personnes | on ne sait pas si ça tient |
| M3 | 31 janvier | gel du code, mise en production | pas d'ouverture |
| M4 | 14 février 18h | dévoilement | l'événement n'existe pas |
| M5 | 15 mars | purge des données | risque juridique |

**La seule décision qui peut tout changer.** Le nombre de participants. En dessous
de 150 tests complétés, le top 3 devient une loterie et l'édition se retourne contre
elle-même. Tout le reste du plan est secondaire par rapport à ça.

---

## 1. L'état des lieux

### Ce qui existe

| Livrable | Fichier | État |
|----------|---------|------|
| Cadrage fonctionnel | [cadrage-fonctionnel.md](cadrage-fonctionnel.md) | v1.1, stable |
| Conception du test | [conception-test.md](conception-test.md) | 30 questions, scoring spécifié |
| Application Laravel | [../resources/views/app.blade.php](../resources/views/app.blade.php) | Frontend Blade, API et admin sur une origine |
| Tests du moteur | [../tests/scoring.test.mjs](../tests/scoring.test.mjs) | Scoring et fixtures isolés des données réelles |

### À compléter

- L'envoi réel des emails (le 14 et le 17 février).
- Les mentions légales, la politique de confidentialité, le registre de traitement.
- Le plan de communication et les visuels de campagne.
- Les 30 libellés validés par de vrais étudiants.

---

## 2. Le calendrier réel

| Semaine | Dates | Disponibilité | Ce qu'on y fait |
|---------|-------|---------------|-----------------|
| S1 | 7 – 13 déc. | pleine | valider le cadrage, trancher les derniers arbitrages |
| S2 | 14 – 20 déc. | pleine | libellés testés, spec technique, nom de domaine |
| S3 | 21 – 27 déc. | **dégradée** (Noël) | socle technique, page de pré-inscription |
| S4 | 28 déc. – 3 janv. | **dégradée** (Nouvel An) | profil, test, scoring branché |
| S5 | 4 – 10 janv. | pleine | dévoilement, choix, contact, écrans |
| S6 | 11 – 17 janv. | pleine | emails, modération, **M1 le 15** |
| S7 | 18 – 24 janv. | pleine | bêta fermée, corrections, **M2 le 24** |
| S8 | 25 – 31 janv. | pleine | gel, charge, communication, **M3 le 31** |

Puis février, jour par jour (§9).

> Les semaines S3 et S4 tombent pendant les vacances. Il faut soit travailler
> quand même, soit accepter de décaler une partie de la construction sur S5 — ce
> qui supprime la marge de correction de S7. C'est le seul vrai choix de planning.

---

## 3. Phase 0 — Cadrage (terminée à 80 %)

### Fait
- Concept, invariants, parcours en 5 états.
- Mécanisme de matching et règle de réciprocité.
- Les 30 questions, l'intensité par dimension, les lignes rouges à trois niveaux.
- La règle de la réponse libre (neutre ou bonus, jamais de pénalité).
- Le profil en deux temps, le canal principal unique.
- Un site responsive de démonstration avec un parcours interactif.

### Reste à faire
| Tâche | Durée | Échéance |
|-------|-------|----------|
| Tester les 30 libellés sur 10 étudiants | 2 h | 12 déc. |
| Corriger les formulations ambiguës | 2 h | 13 déc. |
| Trancher : photo oui/non, tags oui/non | 30 min | 12 déc. |
| Écrire le mail du 14 février | 2 h | 20 déc. |
| Rédiger les mentions légales et la politique de confidentialité | 4 h | 10 janv. |
| Décider qui est responsable de traitement | 30 min | 20 déc. |

---

## 4. Phase 1 — Validation terrain (S1–S2)

L'objectif n'est pas de coder, c'est de vérifier que le test veut dire quelque chose.

| Tâche | Détail | Sortie |
|-------|--------|--------|
| Passer le site de démonstration à 10 étudiants | 5 minutes chacun, à voix haute | les questions qui font hésiter |
| Rejouer 3 fois le test avec les mêmes réponses | vérifier que le score est stable | seuils de jauge |
| Vérifier les cas extrêmes | deux personnes identiques, deux opposées | cohérence du classement |
| Simuler 300 profils | distribution des scores, taux de match attendu | décision top 3 ou top 5 |
| Choisir la stack | voir §6 | arbitrage technique |

**Critère de sortie** : on sait dire, chiffres en main, « sur 300 inscrits, environ
X % auront au moins un match ». Si on ne sait pas, on ne lance pas.

---

## 5. Phase 2 — Construction (S3–S6)

### Le socle technique recommandé

| Brique | Choix | Pourquoi |
|--------|-------|----------|
| Front | HTML, CSS et JavaScript natifs (site existant) | 9 écrans, sans étape de build |
| Back | Node ou Python, API simple | une seule logique : le scoring |
| Base | Postgres (hébergé) | comptes, réponses, choix |
| Auth | email universitaire + code à 6 chiffres | pas de mot de passe à gérer |
| Emails | service transactionnel (offre gratuite suffisante) | 2 envois de masse |
| Hébergement | plateforme au choix, offre gratuite | 300 utilisateurs, c'est petit |

### Découpage

| Semaine | Contenu | Sortie vérifiable |
|---------|---------|-------------------|
| S3 | domaine, hébergement, page de pré-inscription, base, comptes | un email s'inscrit et reçoit un code |
| S4 | profil, contacts, canal principal, les 30 questions, scoring | un test complet enregistre des réponses |
| S5 | attente, dévoilement, choix 72h, contact, écrans admin | le parcours complet fonctionne en local |
| S6 | emails, modération, statistiques, sécurité, **M1** | le site est en ligne, prêt pour la bêta |

### Règles de construction

- **Une seule source de vérité pour le scoring** : la fonction du site de démonstration.
- **Le calcul des paires ne tourne pas le 14 à 18h.** Il tourne à J-1, on le vérifie, on le rejoue au besoin.
- **Rien ne s'affiche avant l'heure** : un verrou serveur, pas un simple écran.
- **Aucune donnée sensible en clair** : la question d'orientation est chiffrée et jamais affichée.

---

## 6. Phase 3 — Bêta fermée (S7)

**30 personnes, pas une de plus.** Idéalement 15 filles et 15 garçons de filières
différentes, plus 3 personnes extérieures pour jouer les cas tordus.

| Ce qu'on teste | Comment |
|----------------|---------|
| Complétion du test | combien abandonnent, à quelle question |
| Compréhension des libellés | on demande de reformuler chaque question |
| Le dévoilement | est-ce que les points communs parlent ? |
| La réciprocité | est-ce que les gens comprennent pourquoi ils n'ont pas de match |
| Le contact | est-ce que le canal principal est cliquable et correct |

**Critère de sortie (M2)** : au moins 70 % des testeurs vont au bout sans aide,
et aucun bug bloquant. Sinon, on réduit le périmètre (§15) au lieu de décaler.

---

## 7. Phase 4 — Pré-lancement (S8 + janvier)

| Tâche | Détail |
|-------|--------|
| Gel du code | 30 janvier, 23h59. Après, on ne corrige que le bloquant. |
| Test de charge | 500 connexions simultanées le 14 à 18h |
| Sauvegarde | dump quotidien de la base, à partir du 1er février |
| Communication | visuels, affiches QR, messages de promo, ambassadeurs |
| Support | une adresse unique, une FAQ de 10 questions |
| Plan B | procédure si le calcul échoue ou si le site tombe (§11) |

---

## 8. Phase 5 — Février, jour par jour

| Date | Événement | Action |
|------|-----------|--------|
| 15 janv. | pré-inscription ouverte | rien à faire, on engrange |
| 1er fév. | ouverture complète | surveiller les inscriptions, répondre au support |
| 1–7 fév. | pic d'inscription | relance des pré-inscrits qui n'ont pas fini leur profil |
| 8–12 fév. | relance | « il reste 5 jours », ciblage des profils incomplets |
| 13 fév. 23h59 | fermeture du test | gel du pool, plus aucune modification |
| 14 fév. 10h | calcul des paires | exécution, vérification, sauvegarde |
| 14 fév. 17h30 | vérifications | échantillon de 20 paires, contrôle manuel |
| **14 fév. 18h00** | **dévoilement** | déverrouillage + envoi des emails |
| 14 fév. 18h–22h | pic de connexion | surveillance, support |
| 17 fév. 18h00 | fin des oui | calcul des matchs mutuels, révélation des contacts |
| 17–28 fév. | contact libre | support, signalements |
| 28 fév. 23h59 | fermeture | l'app s'éteint |
| 15 mars | purge | suppression définitive |

### La soirée du 14 février

C'est le seul moment où tout peut casser en public. La procédure :

1. **17h00** — sauvegarde de la base, vérification du calcul.
2. **17h30** — contrôle manuel de 20 paires tirées au hasard : le score est-il plausible ?
3. **17h45** — préparation des emails, envoi de test sur 3 adresses internes.
4. **18h00** — déverrouillage de l'écran, envoi par lots de 100.
5. **18h15** — premier contrôle : taux de connexion, erreurs serveur, plaintes.
6. **19h00** — bilan à chaud, décision de relancer les emails non délivrés.

**Si le calcul échoue à 17h30** : on garde l'écran verrouillé, on repousse à 20h00,
on prévient sur les réseaux. Un retard annoncé vaut mieux qu'un dévoilement faux.

---

## 9. Phase 6 — Après le 14 février

| Quand | Quoi |
|-------|------|
| 17 fév. | révélation des contacts, ouverture du formulaire de signalement |
| 28 fév. | fermeture, message d'au revoir |
| 1–14 mars | conservation des données pour le support, puis purge |
| 15 mars | suppression définitive, confirmation écrite |
| fin mars | post-mortem chiffré |

### Les cinq chiffres du post-mortem

| Indicateur | Cible | Pourquoi il compte |
|------------|-------|--------------------|
| Inscrits | 300 | la masse critique |
| Tests complétés | 240 | 80 % de complétion |
| Taux de oui | ≥ 50 % | le top 3 doit donner envie |
| Matchs mutuels | ≥ 30 % des participants | la promesse tenue |
| Plaintes / signalements | < 2 % | la sûreté |

Ces chiffres décident d'une deuxième édition. Pas l'enthousiasme de la soirée.

---

## 10. Risques et parades

| Risque | Probabilité | Impact | Parade |
|--------|-------------|--------|--------|
| Pas assez d'inscrits | **élevée** | fatal | pré-inscription en janvier, ambassadeurs par filière |
| Ratio déséquilibré | élevée | élevé | communication ciblée, top 5 si besoin, discours assumé |
| Le 14 à 18h, ça plante | moyenne | fatal | calcul à J-1, répétition générale le 13, plan de report |
| Fuite de coordonnées | faible | très grave | canal unique, chiffrement, accès restreint, purge |
| Signalements de harcèlement | moyenne | grave | procédure de retrait en 24 h, exclusion définitive |
| Personne ne valide les libellés | moyenne | élevé | 10 tests en S1, c'est 2 heures |
| L'équipe s'épuise | **élevée** | élevé | périmètre réduit dès le départ, pas de fonctionnalité en février |
| Les mentions légales sautent | moyenne | grave | les écrire en S2, pas en janvier |

---

## 11. Le périmètre de repli

Si le retard s'accumule au 24 janvier, on coupe dans cet ordre — jamais dans les
fonctionnalités qui protègent les gens.

| Ordre | Ce qu'on retire | Ce que ça coûte |
|-------|-----------------|-----------------|
| 1 | Les tags du profil | un peu de matière au dévoilement |
| 2 | La photo | rien d'essentiel |
| 3 | Les statistiques du campus pendant l'attente | l'écran d'attente devient nu |
| 4 | Le pari sur la majorité | une question en moins |
| 5 | Le passage à 12 questions | un peu de finesse de score |

**Jamais retiré** : la fenêtre de choix, la réciprocité, le canal unique, la purge,
le bouton de signalement.

---

## 12. Budget

| Poste | Estimation | Note |
|-------|------------|------|
| Nom de domaine | 10 – 15 € / an | `.fr` ou `.com` |
| Hébergement | 0 – 20 € / mois | offre gratuite suffisante à 300 utilisateurs |
| Emails transactionnels | 0 € | offres gratuites jusqu'à 3 000 mails/mois |
| Design / affiches | 0 – 150 € | peut être fait en interne |
| **Total édition** | **moins de 200 €** | l'argent n'est pas le facteur limitant |

Le facteur limitant, c'est le temps, et surtout le nombre de participants.

---

## 13. Le vrai chantier : remplir le pool

C'est la seule partie du plan qui ne se rattrape pas en retard.

| Étape | Cible | Comment |
|-------|-------|---------|
| Pré-inscrits (15–31 janv.) | 200 | affiches QR, stories, groupes de promo |
| Profils complets (1–7 fév.) | 170 | relance des pré-inscrits |
| Tests terminés (1–13 fév.) | 140 | rappels à J-3 et J-1 |
| Participants au dévoilement | 120 | — |

**Le seuil.** En dessous de 150 tests terminés, le top 3 perd son sens et le taux
de match s'effondre. C'est le chiffre à surveiller chaque jour, pas le nombre
d'inscriptions.

**Le levier le plus efficace** : 10 ambassadeurs, un par filière, qui relancent
personnellement. Une affiche ne convertit pas, un message d'un camarade si.

---

## 14. Ce qui reste à décider

| # | Décision | Échéance | Défaut si rien n'est tranché |
|---|----------|----------|------------------------------|
| 1 | Photo au profil : oui ou non | 12 déc. | non |
| 2 | Tags : oui ou non | 12 déc. | oui, c'est peu de travail |
| 3 | Un campus ou plusieurs écoles | 20 déc. | un seul campus |
| 4 | Qui est responsable de traitement | 20 déc. | le porteur du projet |
| 5 | Top 3 ou top 5 | après simulation (§4) | top 3 |
| 6 | Réduire à 12 questions si retard | 20 janv. | non, sauf retard |

---

## 15. Checklist des trois derniers jours

- [ ] Le calcul des paires a tourné sur les données réelles, et il est sauvegardé.
- [ ] Un email de test est arrivé dans une boîte externe, pas en spam.
- [ ] Le verrou du 14 à 18h fonctionne : personne ne peut voir avant.
- [ ] Le bouton « signaler » fonctionne et arrive quelque part.
- [ ] La FAQ répond aux 10 questions les plus probables.
- [ ] Quelqu'un est joignable le 14 entre 18h et 22h.
- [ ] La procédure de purge est écrite, avec la date du 15 mars.

---

## 16. Hors périmètre

À écrire noir sur blanc pour ne pas céder à la tentation en janvier :

- Application mobile native.
- Messagerie interne.
- Photos publiques ou feed de profils.
- Paiement, abonnement, fonctionnalité premium.
- Multi-écoles en v1.
- Deuxième édition dans la même année scolaire.

---

## 17. La phrase à garder

> Le projet ne réussit pas parce que l'algorithme est bon.
> Il réussit parce que 300 personnes ont répondu le même jour, et qu'à 18h
> elles ont découvert quelque chose de vrai.

Tout le plan sert cette phrase. Ce qui ne la sert pas est hors périmètre.
