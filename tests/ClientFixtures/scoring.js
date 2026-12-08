/* ValenMatch — moteur de scoring
   Règles : ../../docs/conception-test.md §3 et §5. */

window.ValenScoring = (function () {
  var DIM_WEIGHTS = { soirees: 0.40, valeurs: 0.35, habitudes: 0.25 };
  var DIM_LABELS = {
    soirees: "vos soirées",
    valeurs: "vos valeurs",
    habitudes: "vos habitudes"
  };
  var DIM_QUESTIONS = {
    soirees: ["q2", "q3", "q5", "q6", "q7", "q22", "q24", "q28"],
    valeurs: ["q8", "q10", "q11", "q12", "q21", "q23", "q25", "q27"],
    habitudes: ["q1", "q4", "q19", "q20", "q26"]
  };
  var OPINION = [
    "q5", "q6", "q7", "q8", "q10", "q11", "q12",
    "q19", "q20", "q21", "q22", "q23", "q24", "q25", "q26", "q27", "q28"
  ];

  /* Ce qui, chez l'autre, rend une ligne rouge incompatible.
     Les réponses sont stockées sous la forme { choice, free }. */
  function value(ans, qid) {
    var a = ans && ans[qid];
    return a && a.choice && a.choice !== "autre" ? a.choice : null;
  }

  var INCOMPATIBLE = {
    q13: function (ans) { var v = value(ans, "q1"); return v === "occasionnel" || v === "quotidien"; },
    q14: function (ans) { return value(ans, "q2") === "4plus"; },
    q15: function (ans) { var v = value(ans, "q4"); return v === "journee" || v === "pense"; }
  };

  var STOPWORDS = [
    "avec", "pour", "dans", "mon", "mais", "que", "qui", "les", "des", "une", "pas",
    "sur", "tout", "plus", "sans", "moins", "comme", "très", "bien", "fait", "faire",
    "être", "avoir", "mon", "ton", "son", "leur", "nous", "vous", "elle", "ils",
    "elles", "oui", "non", "peu", "beaucoup", "trop", "ici", "aussi", "alors",
    "quand", "cette", "cela", "dont", "car", "donc", "même", "autre", "jour",
    "soir", "nuit", "temps", "chose", "truc"
  ];

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(s) {
    var out = [];
    var parts = normalize(s).split(" ");
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i];
      if (t.length >= 4 && STOPWORDS.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  function keywordOverlap(a, b) {
    var ta = tokens(a), tb = tokens(b);
    if (!ta.length || !tb.length) return false;
    for (var i = 0; i < ta.length; i++) {
      if (tb.indexOf(ta[i]) !== -1) return true;
    }
    return false;
  }

  function weightOf(student, qid) {
    var n = student && student.intensity && student.intensity[qid];
    return typeof n === "number" && n >= 1 && n <= 3 ? n : 1;
  }

  function isFree(ans) {
    return !!ans && ans.choice === "autre";
  }

  /* Score d'une paire. */
  function score(a, b) {
    var dims = {};
    var dimsUsed = {};
    var penalty = 0;
    var excluded = false;
    var reasons = [];

    Object.keys(DIM_QUESTIONS).forEach(function (dim) {
      var num = 0, den = 0;
      DIM_QUESTIONS[dim].forEach(function (qid) {
        var ansA = a.answers && a.answers[qid];
        var ansB = b.answers && b.answers[qid];
        if (!ansA || !ansB) return;

        var freeA = isFree(ansA), freeB = isFree(ansB);

        if (freeA || freeB) {
          if (freeA && freeB) {
            if (keywordOverlap(ansA.free, ansB.free)) { num += 1; den += 1; }
            /* sinon : question neutralisée */
          }
          /* un choix + un texte libre : neutralisée */
          return;
        }

        var w = (weightOf(a, qid) + weightOf(b, qid)) / 2;
        num += (ansA.choice === ansB.choice ? 1 : 0) * w;
        den += w;
      });
      dims[dim] = den > 0 ? (num / den) * 100 : null;
      dimsUsed[dim] = den > 0;
    });

    var totalNum = 0, totalDen = 0;
    Object.keys(DIM_WEIGHTS).forEach(function (dim) {
      if (dims[dim] === null) return;
      totalNum += dims[dim] * DIM_WEIGHTS[dim];
      totalDen += DIM_WEIGHTS[dim];
    });
    var base = totalDen > 0 ? totalNum / totalDen : 50;

    /* Lignes rouges : barème progressif, plafonné. */
    ["q13", "q14", "q15"].forEach(function (dbId) {
      var lvA = (a.dealbreakers || {})[dbId];
      var lvB = (b.dealbreakers || {})[dbId];
      if (!lvA || !lvB) return;
      var test = INCOMPATIBLE[dbId];
      if (!test(a.answers || {}) && !test(b.answers || {})) return;

      var hardA = lvA === "redhibitoire", hardB = lvB === "redhibitoire";
      if (hardA && hardB) {
        excluded = true;
        reasons.push(dbId);
      } else if (hardA || hardB) {
        penalty += 6;
        reasons.push(dbId);
      } else if (lvA === "gene" && lvB === "gene") {
        penalty += 3;
      }
    });

    penalty = Math.min(penalty, 12);
    var total = Math.max(0, Math.min(100, Math.round(base - penalty)));

    return {
      total: total,
      base: Math.round(base),
      penalty: penalty,
      dims: dims,
      excluded: excluded,
      reasons: reasons
    };
  }

  function jauge(total) {
    if (total >= 82) return { label: "Très compatible", level: "tres" };
    if (total >= 68) return { label: "Compatible", level: "oui" };
    if (total >= 52) return { label: "À voir", level: "moyen" };
    return { label: "Peu compatible", level: "faible" };
  }

  function commonPoints(a, b, max) {
    var out = [];
    OPINION.forEach(function (qid) {
      var ansA = (a.answers || {})[qid];
      var ansB = (b.answers || {})[qid];
      if (!ansA || !ansB) return;
      if (isFree(ansA) || isFree(ansB)) return;
      if (ansA.choice !== ansB.choice) return;
      var q = window.VQ.byId[qid];
      var opt = q.options.filter(function (o) { return o.v === ansA.choice; })[0];
      if (opt && opt.say) out.push({ qid: qid, text: opt.say });
    });
    return out.slice(0, max || 3);
  }

  function divergence(a, b) {
    var best = null, bestW = -1;
    OPINION.forEach(function (qid) {
      var ansA = (a.answers || {})[qid];
      var ansB = (b.answers || {})[qid];
      if (!ansA || !ansB) return;
      if (isFree(ansA) || isFree(ansB)) return;
      if (ansA.choice === ansB.choice) return;
      var w = Math.max(weightOf(a, qid), weightOf(b, qid));
      if (w > bestW) { bestW = w; best = qid; }
    });
    if (!best) return null;
    var q = window.VQ.byId[best];
    return { qid: best, topic: q.topic || "ce point" };
  }

  function freeQuotes(student, max) {
    var out = [];
    ["q17", "q18"].forEach(function (qid) {
      var v = (student.answers || {})[qid];
      if (v && v.free) out.push(v.free);
    });
    if (max) out = out.slice(0, max);
    return out;
  }

  return {
    score: score,
    jauge: jauge,
    commonPoints: commonPoints,
    divergence: divergence,
    freeQuotes: freeQuotes,
    keywordOverlap: keywordOverlap,
    dimLabels: DIM_LABELS,
    dimWeights: DIM_WEIGHTS
  };
})();
