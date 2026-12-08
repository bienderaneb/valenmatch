/* ValenMatch — définition du test (30 questions)
   Aucune dépendance, chargé en script classique. */

window.VQ = (function () {
  var questions = [
    /* ---------- Bloc A — faire connaissance ---------- */
    {
      id: "q19", block: "A", dim: "habitudes", free: true,
      text: "Dans une bande de potes, tu es plutôt…",
      topic: "ta place dans la bande",
      type: "choice",
      options: [
        { v: "idees", label: "Je lance les idées", say: "vous aimez lancer les idées" },
        { v: "ecoute", label: "Je suis à l'écoute", say: "vous êtes à l'écoute du groupe" },
        { v: "ambiance", label: "Je mets l'ambiance", say: "vous aimez mettre l'ambiance" }
      ]
    },
    {
      id: "q20", block: "A", dim: "habitudes", free: true,
      text: "Pour recharger tes batteries, tu choisis plutôt…",
      topic: "ta façon de recharger les batteries",
      type: "choice",
      options: [
        { v: "calme", label: "Un moment tranquille", say: "vous aimez recharger au calme" },
        { v: "bande", label: "Retrouver ma bande", say: "vous rechargez entouré·e de vos proches" },
        { v: "mix", label: "Un peu des deux", say: "vous aimez alterner entre calme et moments en groupe" }
      ]
    },
    {
      id: "q21", block: "A", dim: "valeurs", free: true,
      text: "Une conversation qui te plaît, c'est une conversation où…",
      topic: "les conversations qui te ressemblent",
      type: "choice",
      options: [
        { v: "rire", label: "On rigole autant qu'on parle", say: "vous aimez rire autant que discuter" },
        { v: "sujets", label: "On peut parler de tout", say: "vous aimez les conversations sans sujet interdit" },
        { v: "silences", label: "Les silences ne gênent pas", say: "vous êtes à l'aise même dans les silences" }
      ]
    },
    {
      id: "q23", block: "A", dim: "valeurs", free: true,
      text: "Tu te sens apprécié·e quand quelqu'un…",
      topic: "les petites attentions",
      type: "choice",
      options: [
        { v: "details", label: "Se souvient d'un petit détail", say: "vous remarquez les petites attentions" },
        { v: "temps", label: "Prend du temps pour moi", say: "vous appréciez le temps passé ensemble" },
        { v: "nouvelles", label: "Prend de mes nouvelles", say: "vous aimez qu'on prenne de vos nouvelles" }
      ]
    },
    {
      id: "q25", block: "A", dim: "valeurs", free: true,
      text: "Quand tu rencontres quelqu'un, tu remarques d'abord…",
      topic: "ce qui attire ton attention",
      type: "choice",
      options: [
        { v: "humour", label: "Son humour", say: "l'humour attire d'abord votre attention" },
        { v: "curiosite", label: "Sa curiosité", say: "la curiosité attire d'abord votre attention" },
        { v: "gentillesse", label: "Sa gentillesse", say: "la gentillesse attire d'abord votre attention" }
      ]
    },

    /* ---------- Bloc B — tes plans et ta vibe ---------- */
    {
      id: "q22", block: "B", dim: "soirees", free: true,
      text: "Ton samedi idéal, c'est plutôt…",
      topic: "ton samedi idéal",
      type: "choice",
      options: [
        { v: "prevu", label: "Un plan prévu à l'avance", say: "vous aimez prévoir les bons plans" },
        { v: "improvise", label: "Une idée de dernière minute", say: "vous aimez les plans improvisés" },
        { v: "tranquille", label: "Une journée sans obligation", say: "vous aimez garder du temps sans programme" }
      ]
    },
    {
      id: "q24", block: "B", dim: "soirees", free: true,
      text: "Pour un premier rendez-vous, tu choisirais…",
      topic: "ton premier rendez-vous idéal",
      type: "choice",
      options: [
        { v: "cafe", label: "Un café tranquille", say: "vous aimez les premiers rendez-vous autour d'un café" },
        { v: "activite", label: "Une activité qui fait rire", say: "vous aimez les rendez-vous qui bougent et font rire" },
        { v: "balade", label: "Une balade sans horaire serré", say: "vous aimez les rendez-vous sans pression" }
      ]
    },
    {
      id: "q26", block: "B", dim: "habitudes", free: true,
      text: "Pour garder le contact, tu préfères…",
      topic: "ta façon de garder le contact",
      type: "choice",
      options: [
        { v: "messages", label: "Quelques messages", say: "vous aimez garder le contact par messages" },
        { v: "vocal", label: "Un vocal qui raconte tout", say: "vous aimez raconter votre journée en vocal" },
        { v: "appel", label: "Un appel pour tout se dire", say: "vous préférez vous appeler pour prendre des nouvelles" }
      ]
    },
    {
      id: "q28", block: "B", dim: "soirees", free: true,
      text: "Quand tu arrives à une soirée, tu es plutôt…",
      topic: "ta façon de vivre une soirée",
      type: "choice",
      options: [
        { v: "rencontres", label: "Je vais vite parler à tout le monde", say: "vous aimez aller vers les gens en soirée" },
        { v: "connus", label: "Je commence avec les gens que je connais", say: "vous aimez prendre vos repères en soirée" },
        { v: "mouvements", label: "Je passe d'un groupe à l'autre", say: "vous aimez suivre le mouvement en soirée" }
      ]
    },

    /* ---------- La pause ---------- */
    {
      id: "q9", block: "P", type: "fun",
      text: "Cette question ne compte pas : tu préfères perdre…",
      options: [
        { v: "cles", label: "Tes clés" },
        { v: "tel", label: "Ton téléphone" }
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

    /* ---------- Bloc C — ce qui compte pour toi ---------- */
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

    {
      id: "q27", block: "C", dim: "valeurs", free: true,
      text: "Pour montrer que quelqu'un compte pour toi, tu…",
      topic: "ta façon de montrer ton attachement",
      type: "choice",
      options: [
        { v: "dire", label: "Le dis franchement", say: "vous dites franchement aux gens qu'ils comptent pour vous" },
        { v: "attention", label: "Trouves une petite attention", say: "vous aimez montrer votre attachement par de petites attentions" },
        { v: "present", label: "Es là quand il faut", say: "vous montrez votre attachement en étant présent·e" }
      ]
    },

    /* ---------- Bloc F — ton quotidien ---------- */
    {
      id: "q2", block: "F", dim: "soirees",
      text: "Tu sors combien de soirs par semaine, en moyenne ?",
      type: "choice",
      options: [
        { v: "0-1", label: "0 à 1" },
        { v: "2-3", label: "2 à 3" },
        { v: "4plus", label: "4 et plus" }
      ]
    },
    {
      id: "q3", block: "F", dim: "soirees",
      text: "Tu te couches plutôt…",
      type: "choice",
      options: [
        { v: "avant", label: "Avant minuit" },
        { v: "apres", label: "Après minuit" }
      ]
    },
    {
      id: "q4", block: "F", dim: "habitudes", intensity: true,
      text: "Tu réponds aux messages…",
      type: "choice",
      options: [
        { v: "heure", label: "Dans l'heure" },
        { v: "journee", label: "Dans la journée" },
        { v: "pense", label: "Quand j'y pense" }
      ]
    },
    {
      id: "q1", block: "F", dim: "habitudes",
      text: "Tu fumes ?",
      type: "choice",
      options: [
        { v: "jamais", label: "Jamais" },
        { v: "occasionnel", label: "Occasionnellement" },
        { v: "quotidien", label: "Tous les jours" }
      ]
    },

    /* ---------- Bloc D — tes préférences ---------- */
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
    },
    {
      id: "q29", block: "E", type: "fun",
      text: "On te confie la playlist du trajet. Tu choisis…",
      options: [
        { v: "sons", label: "Mes sons du moment" },
        { v: "classiques", label: "Les classiques que tout le monde chante" },
        { v: "surprise", label: "La chanson qui va surprendre tout le monde" }
      ]
    },
    {
      id: "q30", block: "E", type: "fun",
      text: "Pour sauver une journée bof, il te faut…",
      options: [
        { v: "snack", label: "Un bon snack" },
        { v: "sortie", label: "Une sortie improvisée" },
        { v: "message", label: "Un message de ma personne préférée" }
      ]
    }
  ];

  var BLOCK_LABELS = {
    A: "Pour faire connaissance",
    B: "Tes plans et ta vibe",
    C: "Ce qui compte pour toi",
    D: "Tes préférences",
    E: "Pour le plaisir",
    F: "Ton quotidien",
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
