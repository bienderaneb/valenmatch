/* ValenMatch — pool d'étudiants simulé et appariement de démonstration. */

window.VPool = (function () {
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var PRENOMS = [
    "Sarah", "Aïcha", "Léa", "Mariam", "Chloé", "Fatou", "Inès", "Nadia", "Camille", "Awa",
    "Manon", "Rokhaya", "Emma", "Sonia", "Julie", "Bintou", "Clara", "Estelle", "Rachida", "Hélène",
    "Nour", "Alice", "Yasmine", "Pauline", "Diane", "Assia", "Yanis", "Karim", "Théo", "Ibrahim",
    "Lucas", "Malik", "Hugo", "Sami", "Nathan", "Omar", "Enzo", "Adama", "Gabriel", "Rayan",
    "Jules", "Ismaël", "Adam", "Bilal", "Noé", "Souleymane", "Elias", "Cédric", "Marc", "Abdoul"
  ];
  var INITIALES = "ABCDEFGHJKLMNPRSTVW".split("");
  var FILIERES = [
    "L1 Droit", "L2 Sociologie", "L3 Informatique", "M1 Gestion", "L2 Biologie",
    "M2 Génie civil", "L3 Lettres", "L1 Économie", "M1 Comptabilité",
    "L3 Communication", "M2 Mathématiques", "L2 Psychologie"
  ];
  var TAGS = [
    "cinéma", "séries", "sport", "musique", "cuisine", "voyages",
    "jeux vidéo", "lecture", "danse", "photo", "nature", "animaux"
  ];
  var PHRASES = [
    "un dimanche sans réveil", "une balade au bord de l'eau", "un dîner raté mais drôle",
    "du chocolat et un film", "une surprise, pas un restaurant",
    "quelqu'un qui rit de ses propres blagues", "un silence confortable",
    "une playlist et deux tasses", "un pique-nique improvisé", "une nuit à discuter"
  ];
  var SECRETS = [
    "qu'il sache faire des crêpes", "que je connais tous les épisodes par cœur",
    "que je chante faux et que j'assume", "que j'ai peur des ascenseurs",
    "que je collectionne les tickets de cinéma", "que je ne sais pas nager",
    "que je dors avec trois oreillers", "que j'écris des listes tout le temps"
  ];

  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function chance(rnd, p) { return rnd() < p; }

  function makeAnswers(rnd) {
    var c = function (v) { return { choice: v, free: null }; };
    return {
      q1: c(pick(rnd, ["jamais", "jamais", "jamais", "occasionnel", "quotidien"])),
      q2: c(pick(rnd, ["0-1", "2-3", "2-3", "4plus"])),
      q3: c(pick(rnd, ["avant", "apres", "apres"])),
      q4: c(pick(rnd, ["heure", "journee", "journee", "pense"])),
      q5: c(pick(rnd, ["jyvais", "reviser", "jyvais"])),
      q6: c(pick(rnd, ["cine", "resto", "resto"])),
      q7: c(pick(rnd, ["rebondis", "rentre", "rebondis"])),
      q8: c(pick(rnd, ["complicite", "stabilite", "complicite"])),
      q9: c(pick(rnd, ["cles", "tel"])),
      q10: c(pick(rnd, ["ressemble", "surprend", "surprend"])),
      q11: c(pick(rnd, ["parle", "discret", "parle"])),
      q12: c(pick(rnd, ["ensemble", "espace", "espace"])),
      q16: c(pick(rnd, ["calmes", "animees"])),
      q17: { choice: "texte", free: pick(rnd, PHRASES) },
      q18: chance(rnd, 0.55) ? { choice: "texte", free: pick(rnd, SECRETS) } : null
    };
  }

  function makeStudent(rnd, i) {
    var prenom = PRENOMS[i % PRENOMS.length];
    var answers = makeAnswers(rnd);
    var handle = prenom.toLowerCase().replace(/[^a-z]/g, "") + (10 + Math.floor(rnd() * 89));

    /* Quelques rares réponses libres sur les questions d'opinion, pour
       démontrer la convergence par mot-clé. */
    if (chance(rnd, 0.12)) {
      answers.q6 = { choice: "autre", free: pick(rnd, ["kebab à 3h", "série sous un plaid", "marche nocturne"]) };
    }
    if (chance(rnd, 0.10)) {
      answers.q11 = { choice: "autre", free: pick(rnd, ["on divise tout", "chacun paie son tour"]) };
    }

    var networks = ["whatsapp", "instagram", "snapchat", "facebook"];
    var principal = pick(rnd, networks);
    var contacts = {};
    contacts[principal] = principal === "whatsapp" ? "+229 9" + (1000000 + Math.floor(rnd() * 8999999)) : handle;

    var tags = [];
    var available = TAGS.slice();
    for (var t = 0; t < 2; t++) {
      if (!available.length) break;
      tags.push(available.splice(Math.floor(rnd() * available.length), 1)[0]);
    }

    return {
      id: "s" + i,
      prenom: prenom,
      initiale: pick(rnd, INITIALES),
      filiere: pick(rnd, FILIERES),
      contacts: contacts,
      canalPrincipal: principal,
      answers: answers,
      intensity: {
        q4: 1 + Math.floor(rnd() * 3),
        q7: 1 + Math.floor(rnd() * 3),
        q12: 1 + Math.floor(rnd() * 3)
      },
      dealbreakers: {
        q13: pick(rnd, ["pasgrave", "pasgrave", "gene", "redhibitoire"]),
        q14: pick(rnd, ["pasgrave", "gene", "pasgrave", "redhibitoire"]),
        q15: pick(rnd, ["pasgrave", "pasgrave", "gene", "redhibitoire"])
      },
      tags: tags
    };
  }

  var pool = null;
  function getPool() {
    if (pool) return pool;
    var config = window.ValenConfig.demo;
    var rnd = mulberry32(config.seed);
    pool = [];
    for (var i = 0; i < config.poolSize; i++) pool.push(makeStudent(rnd, i));
    return pool;
  }

  function withUser(user) {
    var list = getPool().slice();
    list.push(user);
    return list;
  }

  /* Classement des candidats pour un utilisateur donné. */
  function rankFor(user, limit) {
    var S = window.ValenScoring;
    var list = getPool().map(function (s) {
      var r = S.score(user, s);
      return { student: s, result: r };
    }).filter(function (x) { return !x.result.excluded; });

    list.sort(function (a, b) { return b.result.total - a.result.total; });
    return list.slice(0, limit || 3);
  }

  /* Le candidat dit-il oui ? Règle de démonstration : au-dessus de 66, oui. */
  function theySayYes(result) {
    return result.total >= 66 && !result.excluded;
  }

  /* Statistiques anonymes du campus, pour l'écran d'attente. */
  function campusStats() {
    var all = getPool();
    var calmes = 0, animees = 0, sorties4 = 0, complicite = 0;
    all.forEach(function (s) {
      var g = s.answers.q16 && s.answers.q16.choice;
      if (g === "calmes") calmes++;
      else if (g === "animees") animees++;
      if (s.answers.q2 && s.answers.q2.choice === "4plus") sorties4++;
      if (s.answers.q8 && s.answers.q8.choice === "complicite") complicite++;
    });
    var total = all.length || 1;
    return {
      participants: all.length,
      calmesPct: Math.round((calmes / total) * 100),
      animeesPct: Math.round((animees / total) * 100),
      sorties4Pct: Math.round((sorties4 / total) * 100),
      complicitePct: Math.round((complicite / total) * 100)
    };
  }

  return {
    getPool: getPool,
    withUser: withUser,
    rankFor: rankFor,
    theySayYes: theySayYes,
    campusStats: campusStats,
    TAGS: TAGS
  };
})();
