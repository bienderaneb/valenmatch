/* Vérification du moteur de scoring en Node (sans navigateur). */
import fs from "node:fs";

globalThis.window = globalThis;
const files = [
  "../public/assets/config.js",
  "../public/assets/questions.js",
  "./ClientFixtures/scoring.js",
  "./ClientFixtures/demo-pool.js"
];
for (const file of files) {
  eval(fs.readFileSync(new URL(file, import.meta.url), "utf8"));
}

const S = window.ValenScoring;
const VQ = window.VQ;
const VP = window.VPool;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (extra ? "  → " + extra : "")); }
}

function baseAnswers() {
  return {
    q1: { choice: "jamais" }, q2: { choice: "2-3" }, q3: { choice: "apres" }, q4: { choice: "journee" },
    q5: { choice: "jyvais" }, q6: { choice: "resto" }, q7: { choice: "rebondis" },
    q8: { choice: "complicite" }, q10: { choice: "surprend" }, q11: { choice: "parle" }, q12: { choice: "espace" }
  };
}
function mk(over) {
  return Object.assign({
    answers: baseAnswers(),
    intensity: {},
    dealbreakers: { q13: "pasgrave", q14: "pasgrave", q15: "pasgrave" }
  }, over || {});
}

console.log("\n— score —");
const a = mk(), b = mk();
check("profils identiques → 100", S.score(a, b).total === 100, S.score(a, b).total);
check("aucune exclusion", S.score(a, b).excluded === false);

const c = mk();
c.answers.q8 = { choice: "stabilite" };
const sc = S.score(a, c);
check("un désaccord fait baisser le score", sc.total < 100, sc.total);
check("la dimension valeurs baisse", sc.dims.valeurs < 100, sc.dims.valeurs);
check("la dimension soirées reste à 100", Math.round(sc.dims.soirees) === 100, sc.dims.soirees);

console.log("\n— intensité —");
const w1 = mk({ intensity: { q8: 3 } });
const d1 = mk({ intensity: { q8: 1 } });
const hi = S.score(w1, c).base;
const lo = S.score(d1, c).base;
check("un désaccord pondéré 3 coûte plus qu'un pondéré 1", hi < lo, hi + " < " + lo);

console.log("\n— réponses libres —");
const f1 = mk(); f1.answers.q6 = { choice: "autre", free: "kebab à 3h" };
const f2 = mk(); f2.answers.q6 = { choice: "autre", free: "kebab à trois heures" };
check("mot commun → accord", S.keywordOverlap(f1.answers.q6.free, f2.answers.q6.free) === true);
const f3 = mk(); f3.answers.q6 = { choice: "autre", free: "série sous un plaid" };
check("aucun mot commun → neutralisé", S.keywordOverlap(f1.answers.q6.free, f3.answers.q6.free) === false);
const neutral = mk(); neutral.answers.q6 = { choice: "autre", free: "zzz" };
const nSc = S.score(f1, neutral);
check("texte libre sans convergence ne pénalise pas", nSc.total >= 60, nSc.total);

console.log("\n— lignes rouges —");
const smoker = mk(); smoker.answers.q1 = { choice: "quotidien" };
const bothHard = mk({ dealbreakers: { q13: "redhibitoire", q14: "pasgrave", q15: "pasgrave" } });
smoker.dealbreakers.q13 = "redhibitoire";
check("rédhibitoire des deux côtés → exclusion", S.score(bothHard, smoker).excluded === true);
smoker.dealbreakers.q13 = "pasgrave";
check("rédhibitoire d'un seul côté → pas d'exclusion", S.score(bothHard, smoker).excluded === false);
check("rédhibitoire d'un seul côté → malus de 6", S.score(bothHard, smoker).penalty === 6, S.score(bothHard, smoker).penalty);
const soft = mk({ dealbreakers: { q13: "gene", q14: "pasgrave", q15: "pasgrave" } });
smoker.dealbreakers.q13 = "gene";
check("« ça me gêne » des deux côtés → −3", S.score(soft, smoker).penalty === 3, S.score(soft, smoker).penalty);
smoker.dealbreakers = { q13: "redhibitoire", q14: "redhibitoire", q15: "redhibitoire" };
const heavy = mk({ dealbreakers: { q13: "redhibitoire", q14: "redhibitoire", q15: "redhibitoire" } });
smoker.answers = { q1: { choice: "quotidien" }, q2: { choice: "4plus" }, q4: { choice: "pense" } };
check("malus plafonné à 12", S.score(heavy, smoker).penalty <= 12, S.score(heavy, smoker).penalty);

console.log("\n— jauge & points communs —");
check("jauge 90 → Très compatible", S.jauge(90).label === "Très compatible");
check("jauge 40 → Peu compatible", S.jauge(40).label === "Peu compatible");
check("3 points communs max", S.commonPoints(a, b, 3).length === 3);
const div = S.divergence(a, c);
check("divergence détectée", div && div.qid === "q8", JSON.stringify(div));

const discoveryA = mk(), discoveryB = mk();
discoveryA.answers.q19 = { choice: "idees" };
discoveryB.answers.q19 = { choice: "ecoute" };
const discoveryScore = S.score(discoveryA, discoveryB);
check("une nouvelle question alimente le score habitudes", discoveryScore.dims.habitudes < 100, discoveryScore.dims.habitudes);
check("une nouvelle divergence est expliquée", S.divergence(discoveryA, discoveryB).qid === "q19");

console.log("\n— pool & appariement —");
const pool = VP.getPool();
check("pool généré selon la configuration", pool.length === window.ValenConfig.demo.poolSize, pool.length);
const ranked = VP.rankFor(a, 3);
check("3 candidats", ranked.length === 3, ranked.length);
check("tri décroissant", ranked[0].result.total >= ranked[1].result.total);
check("aucun exclu proposé", ranked.every((x) => !x.result.excluded));
check("scores plausibles", ranked.every((x) => x.result.total >= 0 && x.result.total <= 100));

console.log("\n— cohérence des questions —");
check("30 questions", VQ.total === 30, VQ.total);
const ids = VQ.questions.map((q) => q.id);
check("identifiants uniques", new Set(ids).size === 30);
check("le tabac n'est pas posé au début", ids[0] !== "q1" && ids.indexOf("q1") > 20, ids.indexOf("q1"));
check("Q9 ne compte pas", !VQ.byId.q9.dim);

console.log("\n" + pass + " réussites, " + fail + " échec(s)\n");
process.exit(fail ? 1 : 0);
