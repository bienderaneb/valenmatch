/* ValenMatch — définition du test (18 questions)
   Prototype : aucune dépendance, chargé en script classique. */

window.VQ = (function () {
  var questions = [
    /* ---------- Bloc A — les faits ---------- */
    {
      id: "q1", block: "A", dim: "habitudes",
      text: "Tu fumes ?",
      type: "choice",
      options: [
        { v: "jamais", label: "Jamais" },
        { v: "occasionnel", label: "Occasionnellement" },
        { v: "quotidien", label: "Tous les jours" }
      ]
    },
    {
      id: "q2", block: "A", dim: "soirees",
      text: "Tu sors combien de soirs par semaine, en moyenne ?",
      type: "choice",
      options: [
        { v: "0-1", label: "0 à 1" },
        { v: "2-3", label: "2 à 3" },
        { v: "4plus", label: "4 et plus" }
      ]
    },
    {
      id: "q3", block: "A", dim: "soirees",
      text: "Tu te couches plutôt…",
      type: "choice",
      options: [
        { v: "avant", label: "Avant minuit" },
        { v: "apres", label: "Après minuit" }
      ]
    },
    {
      id: "q4", block: "A", dim: "habitudes", intensity: true,
      text: "Tu réponds aux messages…",
      type: "choice",
      options: [
        { v: "heure", label: "Dans l'heure" },
        { v: "journee", label: "Dans la journée" },
        { v: "pense", label: "Quand j'y pense" }
      ]
    },

    /* ---------- Bloc B — les mises en situation ---------- */
    {
      id: "q5", block: "B", dim: "soirees", free: true,
      text: "Vendredi 22h. Une soirée à 20 minutes. Demain, partiel à 8h.",
      topic: "la veille d'un partiel",
      type: "choice",
      options: [
        { v: "jyvais", label: "J'y vais", say: "vous feriez le déplacement un soir de partiel" },
        { v: "reviser", label: "Je révise", say: "vous savez dire non la veille d'un partiel" }
      ]
    },
    {
      id: "q6", block: "B", dim: "soirees", free: true,
      text: "Tu as 15 € et une soirée libre.",
      topic: "les soirées à 15 €",
      type: "choice",
      options: [
        { v: "cine", label: "Ciné, seule", say: "le cinéma en solo ne vous fait pas peur" },
        { v: "resto", label: "Resto avec la bande", say: "vous préférez dépenser 15 € à plusieurs" }
      ]
    },
    {
      id: "q7", block: "B", dim: "soirees", free: true, intensity: true,
      text: "Un pote te plante une heure avant le plan.",
      topic: "les plans qui tombent à l'eau",
      type: "choice",
      options: [
        { v: "rebondis", label: "Je rebondis", say: "vous ne laissez pas un plan tomber à l'eau" },
        { v: "rentre", label: "Je rentre", say: "vous assumez de rentrer chez vous" }
      ]
    },

    /* ---------- Bloc C — les valeurs ---------- */
    {
      id: "q8", block: "C", dim: "valeurs", free: true,
      text: "Dans une relation, ce qui compte le plus :",
      topic: "ce qui compte le plus dans un couple",
      type: "choice",
      options: [
        { v: "complicite", label: "La complicité", say: "vous cherchez la complicité avant la stabilité" },
        { v: "stabilite", label: "La stabilité", say: "vous cherchez la stabilité avant la complicité" }
      ]
    },
    {
      id: "q9", block: "P", type: "fun",
      text: "Cette question ne compte pas : tu préfères perdre…",
      options: [
        { v: "cles", label: "Tes clés" },
        { v: "tel", label: "Ton téléphone" }
      ]
    },
    {
      id: "q10", block: "C", dim: "valeurs", free: true,
      text: "Tu préfères quelqu'un qui…",
      topic: "ressemblance ou surprise",
      type: "choice",
      options: [
        { v: "ressemble", label: "Te ressemble", say: "vous voulez quelqu'un qui vous ressemble" },
        { v: "surprend", label: "Te surprenne", say: "vous voulez quelqu'un qui vous surprenne" }
      ]
    },
    {
      id: "q11", block: "C", dim: "valeurs", free: true,
      text: "L'argent dans un couple :",
      topic: "l'argent dans le couple",
      type: "choice",
      options: [
        { v: "parle", label: "On en parle ouvertement", say: "vous parlez d'argent sans détour" },
        { v: "discret", label: "Ça reste discret", say: "vous préférez garder l'argent discret" }
      ]
    },
    {
      id: "q12", block: "C", dim: "valeurs", free: true, intensity: true,
      text: "Un couple, c'est…",
      topic: "le temps passé ensemble",
      type: "choice",
      options: [
        { v: "ensemble", label: "Tout ensemble", say: "vous voyez le couple à deux, tout le temps" },
        { v: "espace", label: "Chacun son espace", say: "vous avez besoin de votre espace" }
      ]
    },

    /* ---------- Bloc D — les lignes rouges ---------- */
    {
      id: "q13", block: "D", type: "dealbreaker", target: "q1",
      text: "Fumer",
      options: [
        { v: "redhibitoire", label: "Rédhibitoire", hint: "Je ne pourrais pas" },
        { v: "gene", label: "Ça me gêne", hint: "Mais je peux faire avec" },
        { v: "pasgrave", label: "Pas grave", hint: "Ça ne me dérange pas" }
      ]
    },
    {
      id: "q14", block: "D", type: "dealbreaker", target: "q2",
      text: "Sortir 4 soirs ou plus par semaine",
      options: [
        { v: "redhibitoire", label: "Rédhibitoire", hint: "Je ne pourrais pas" },
        { v: "gene", label: "Ça me gêne", hint: "Mais je peux faire avec" },
        { v: "pasgrave", label: "Pas grave", hint: "Ça ne me dérange pas" }
      ]
    },
    {
      id: "q15", block: "D", type: "dealbreaker", target: "q4",
      text: "Mettre plusieurs heures à répondre",
      options: [
        { v: "redhibitoire", label: "Rédhibitoire", hint: "Je ne pourrais pas" },
        { v: "gene", label: "Ça me gêne", hint: "Mais je peux faire avec" },
        { v: "pasgrave", label: "Pas grave", hint: "Ça ne me dérange pas" }
      ]
    },

    /* ---------- Bloc E — le piment ---------- */
    {
      id: "q16", block: "E", type: "guess",
      text: "Selon toi, la majorité du campus préfère…",
      options: [
        { v: "calmes", label: "Les soirées calmes" },
        { v: "animees", label: "Les soirées animées" }
      ]
    },
    {
      id: "q17", block: "E", type: "text", max: 60,
      text: "Mon 14 février idéal, en 5 mots",
      placeholder: "un dimanche sans réveil"
    },
    {
      id: "q18", block: "E", type: "text", max: 80, optional: true,
      text: "La chose que ton match devra découvrir lui-même",
      placeholder: "qu'il sache faire des crêpes"
    }
  ];

  var BLOCK_LABELS = {
    A: "Tes habitudes",
    B: "Tes soirées",
    C: "Tes valeurs",
    D: "Tes lignes rouges",
    E: "Pour le plaisir",
    P: "La pause"
  };

  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  return {
    questions: questions,
    byId: byId,
    blockLabels: BLOCK_LABELS,
    total: questions.length
  };
})();
