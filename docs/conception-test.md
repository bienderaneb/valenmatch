# ValenMatch — Conception du test v2

> 18 questions, 4 minutes. Précision sans longueur, et une réponse libre qui
> compte sans rendre le score arbitraire.

---

## 1. Le diagnostic

Quatre causes rendent un questionnaire binaire « vague », toutes réparables sans rallonger le test.

1. **Une réponse binaire ne dit pas l'intensité.** Deux personnes qui répondent « soirées animées » peuvent être l'une fêtarde invétérée, l'autre occasionnelle.
2. **Une question abstraite ne prédit rien.** Elle ne dit pas ce que la personne fait un vendredi de partiel.
3. **Une ligne rouge sans fait mesuré est décorative.** « Je ne pourrais pas être avec quelqu'un qui fume » ne sert à rien si on ne demande jamais qui fume.
4. **Douze réponses identiques donnent 100 %.** Un score parfait est un signal d'algorithme, pas de compatibilité.

---

## 2. Les correctifs

| Correctif | Effet |
|-----------|-------|
| Mesurer des **faits** plutôt que des goûts | deux profils deviennent comparables |
| Ajouter l'**intensité** sur la dernière question de chaque bloc | la même réponse peut valoir 1 ou 3 points |
| Confronter chaque **ligne rouge** à un fait mesuré | le dealbreaker devient une contrainte réelle |

### L'intensité, bloc par bloc

L'intensité n'est pas posée sur toutes les questions — ce serait un questionnaire administratif. Elle arrive **une fois par bloc, sur la dernière question**, comme une respiration avant de changer de sujet.

| Bloc | Question portant l'intensité | Libellé |
|------|------------------------------|---------|
| A — Les faits | Q4, sur les messages | « À quel point ça compte pour toi ? » |
| B — Les mises en situation | Q7, le pote qui plante | idem |
| C — Les valeurs | Q12, le couple tout ensemble ou chacun son espace | idem |

Trois niveaux : *beaucoup* (3), *un peu* (2), *pas vraiment* (1). Le poids multiplie la contribution de la question au score de sa dimension.

### Les lignes rouges passent à trois niveaux

Un « oui / non » sur un dealbreaker est trop binaire, et surtout trop violent : dire « rédhibitoire » à quelqu'un qui fume occasionnellement, c'est exclure un tiers du campus. Trois niveaux, et un barème progressif :

| Niveau | Effet |
|--------|-------|
| **Rédhibitoire** (les deux) et fait incompatible | exclusion de la paire |
| **Rédhibitoire** d'un seul côté, fait incompatible | −6 points, pas d'exclusion |
| **Ça me gêne** des deux côtés | −3 points |
| **Pas grave**, ou fait compatible | rien |

Le malus total est plafonné à −12 points. On garde la règle de réciprocité — personne ne peut exclure seul — mais une ligne rouge unilatérale laisse une trace au lieu de disparaître.

---

## 3. La règle de la réponse libre

Sous chaque question d'opinion, un lien discret : **« Autre — écris ta réponse »**. 60 caractères, facultatif. Elle existe pour un cas précis : quand aucune des deux propositions ne correspond.

Le piège serait de la comparer comme un choix. Deux textes différents ne sont pas comparables, et les noter demande un modèle de langage — donc du biais et de l'imprévisibilité. La règle retenue :

| Cas | Effet sur le score |
|-----|--------------------|
| Les deux ont choisi, réponses identiques | accord, pondéré par l'intensité |
| Les deux ont choisi, réponses différentes | désaccord |
| Un choix + un texte libre | **question neutralisée** — elle ne compte ni pour ni contre |
| Deux textes libres partageant un mot-clé significatif | **accord plein** |
| Deux textes libres sans mot commun | question neutralisée, aucune pénalité |

Trois propriétés qui rendent la règle défendable :

- **Elle ne peut jamais pénaliser.** Écrire un texte libre ne fait jamais baisser le score, seulement monter ou rester neutre.
- **Elle est explicable.** « Vous avez écrit tous les deux *dimanche* » se comprend en une seconde, là où un modèle de langage ne s'explique pas.
- **Elle reste rare.** Le lien est discret, donc l'immense majorité des étudiants choisira parmi les deux options — et les questions gardent leur pouvoir discriminant.

**Techniquement** : minuscules, accents retirés, mots vides supprimés, jetons de 4 lettres minimum, petite table de synonymes. C'est approximatif, et c'est assumé : la convergence de mots-clés est un bonus, pas une mesure.

**Où elle n'est pas proposée** : sur les faits (Q1–Q4) et les lignes rouges (Q13–Q15). Là, il faut une réponse fermée, sinon la comparaison devient impossible.

**Modération** : liste de mots interdits à la saisie, et signalement possible après la révélation. 60 caractères suffisent pour insulter quelqu'un.

---

## 4. Les 18 questions

### Bloc A — Les faits (Q1–Q4) · aucun jugement, pas d'intensité

| # | Question | Réponses |
|---|----------|----------|
| Q1 | Tu fumes ? | Jamais / Occasionnellement / Tous les jours |
| Q2 | Tu sors combien de soirs par semaine, en moyenne ? | 0–1 / 2–3 / 4 et plus |
| Q3 | Tu te couches plutôt… | avant minuit / après minuit |
| Q4 | Tu réponds aux messages… | dans l'heure / dans la journée / quand j'y pense |

### Bloc B — Les mises en situation (Q5–Q7) · binaire + intensité + libre

| # | Question | A | B |
|---|----------|---|---|
| Q5 | Vendredi 22h. Une soirée à 20 minutes. Demain, partiel à 8h. | J'y vais | Je révise |
| Q6 | Tu as 15 € et une soirée libre. | Ciné, seule | Resto avec la bande |
| Q7 | Un pote te plante une heure avant le plan. | Je rebondis | Je rentre |

### Bloc C — Les valeurs (Q8, Q10–Q12) · binaire + intensité + libre

| # | Question | A | B |
|---|----------|---|---|
| Q8 | Dans une relation, ce qui compte le plus : | la complicité | la stabilité |
| Q10 | Tu préfères quelqu'un qui… | te ressemble | te surprenne |
| Q11 | L'argent dans un couple : | on en parle ouvertement | ça reste discret |
| Q12 | Un couple, c'est… | tout ensemble | chacun son espace |

### La pause (Q9) · ne compte pas

| # | Question | A | B |
|---|----------|---|---|
| Q9 | Cette question ne compte pas : tu préfères perdre… | tes clés | ton téléphone |

Placée au milieu, elle casse le rythme d'interrogatoire et rappelle que le test n'est pas un examen.

### Bloc D — Les lignes rouges (Q13–Q15) · trois niveaux

| # | Ligne rouge | Confrontée à |
|---|-------------|--------------|
| Q13 | Fumer | Q1 |
| Q14 | Sortir 4 soirs ou plus par semaine | Q2 |
| Q15 | Mettre plusieurs heures à répondre | Q4 |

Réponses : *rédhibitoire / ça me gêne / pas grave*. Une exclusion exige que **les deux** aient dit « rédhibitoire » et que le fait mesuré chez l'autre soit incompatible.

### Bloc E — Le piment (Q16–Q18)

| # | Question | Type | Ce qu'on en fait |
|---|----------|------|------------------|
| Q16 | « Selon toi, la majorité du campus préfère… » (soirées calmes / animées) | pari | statistiques du campus, écran d'attente, révélation |
| Q17 | « Mon 14 février idéal, en 5 mots » | libre, 60 car. | première phrase lue par le match |
| Q18 | « La chose que ton match devra découvrir lui-même » | libre, 80 car., facultatif | brise-glace |

---

## 5. Le scoring

Pour chaque question d'opinion *i* :

```
s_i = 1 si même réponse, sinon 0
p_i = (importance_A + importance_B) / 2        (1 à 3)
```

Score de la dimension = `Σ (s_i × p_i) / Σ p_i`, ramené sur 100.

| Dimension | Questions | Poids |
|-----------|-----------|-------|
| Vos soirées | Q2, Q3, Q5, Q6, Q7 | 40 % |
| Vos valeurs | Q8, Q10, Q11, Q12 | 35 % |
| Vos habitudes | Q1, Q4 | 25 % |

Q9, Q16, Q17 et Q18 ne comptent pas. Q13–Q15 excluent ou ne font rien.

**Affichage** : une jauge + trois libellés — *vos soirées*, *vos valeurs*, *vos habitudes*. Jamais un pourcentage à deux chiffres.

---

## 6. Ce que le match voit

```
Sarah D.  —  L3 Sociologie
jauge : très compatible
vos soirées · vos valeurs · vos habitudes

3 points communs
  · vous fuyez les réveils du dimanche
  · vous répondez dans l'heure
  · vous préférez la complicité à la stabilité

1 divergence
  · l'argent : vous n'en parlez pas pareil

ce qu'elle a écrit
  « un dimanche sans réveil »
  « qu'elle sache faire des crêpes »
```

Les coordonnées n'apparaissent pas ici. Elles n'arrivent qu'après le double oui, le 17 février — et seulement le canal principal.

---

## 7. Ce qu'il reste ouvert

1. **Le libellé exact** de chaque question : à faire valider par 10 étudiants avant de figer.
2. **Le nombre de personnes dévoilées** : 3, décidé pour la v1.
