/* ValenMatch — logique du frontend et persistance locale. */

(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var CONFIG = window.ValenConfig;
  var TARGET = new Date(CONFIG.dates.reveal);
  var STORE = "valenmatch_proto_v2";
  var NETWORKS = {
    whatsapp: { label: "WhatsApp", ph: "+229 97 00 00 00" },
    instagram: { label: "Instagram", ph: "@pseudo" },
    snapchat: { label: "Snapchat", ph: "pseudo" },
    facebook: { label: "Facebook", ph: "pseudo" }
  };

  var S = {
    screen: "home",
    user: null,
    testIndex: 0,
    reveal: null,
    choices: {},
    match: null
  };

  /* ---------------- persistance ---------------- */

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ user: S.user, testIndex: S.testIndex, choices: S.choices }));
    } catch (e) { /* quota : on ignore */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return false;
      var d = JSON.parse(raw);
      if (!d || !d.user) return false;
      S.user = d.user;
      S.testIndex = d.testIndex || 0;
      S.choices = d.choices || {};
      return true;
    } catch (e) { return false; }
  }

  async function apiRequest(path, method, body) {
    var headers = { "Content-Type": "application/json", "Accept": "application/json" };
    var csrfToken = $('meta[name="csrf-token"]');
    if (csrfToken) headers["X-CSRF-TOKEN"] = csrfToken.content;

    var response = await fetch(CONFIG.apiUrl + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      var message = data.message;
      if (data.errors) {
        var first = Object.keys(data.errors)[0];
        if (first) message = data.errors[first][0];
      }
      var error = new Error(message || "Le serveur ValenMatch n'a pas pu enregistrer les données.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function newUser() {
    return {
      id: "me",
      prenom: "",
      initiale: "",
      email: "",
      filiere: "",
      contacts: {},
      canalPrincipal: "",
      photo: null,
      tags: [],
      answers: {},
      intensity: {},
      dealbreakers: {}
    };
  }

  /* ---------------- utilitaires ---------------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(user) {
    var p = (user.prenom || "?").trim().charAt(0).toUpperCase();
    var i = (user.initiale || "").trim().charAt(0).toUpperCase();
    return p + (i || "");
  }

  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function formatDate(date, withTime) {
    var day = new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      timeZone: CONFIG.timeZone
    }).format(date);
    if (!withTime) return day;
    var time = new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: CONFIG.timeZone
    }).format(date).replace(":", "h");
    return day + " à " + time;
  }

  function initConfig() {
    var dates = {
      "reveal": [CONFIG.dates.reveal, true],
      "reveal-day": [CONFIG.dates.reveal, false],
      "answers-close": [CONFIG.dates.answersClose, true],
      "choices-close": [CONFIG.dates.choicesClose, true]
    };
    Object.keys(dates).forEach(function (key) {
      var config = dates[key];
      $$('[data-date="' + key + '"]').forEach(function (el) {
        el.textContent = formatDate(new Date(config[0]), config[1]);
      });
    });
    $$("[data-config='appName']").forEach(function (el) { el.textContent = CONFIG.appName; });
    $$("[data-config='campusName']").forEach(function (el) { el.textContent = CONFIG.campusName; });
    document.title = CONFIG.appName + " " + CONFIG.edition + " — rencontres sur " + CONFIG.campusName;
  }

  function show(name) {
    S.screen = name;
    $$(".screen").forEach(function (s) { s.classList.remove("active"); });
    var el = $("#s-" + name);
    if (el) {
      el.classList.add("active");
      el.scrollTop = 0;
    }
  }

  function initHome() {
    var questionCount = $("#home-question-count");
    var countdown = $("#reveal-countdown");
    if (questionCount) questionCount.textContent = String(window.VQ.total);
    if (!countdown) return;

    function updateCountdown() {
      var remaining = Math.max(0, TARGET.getTime() - Date.now());
      if (!remaining) {
        countdown.textContent = "C’est le grand jour !";
        return;
      }
      var days = Math.floor(remaining / 86400000);
      var hours = Math.floor((remaining % 86400000) / 3600000);
      var minutes = Math.floor((remaining % 3600000) / 60000);
      countdown.textContent = days + " j " + hours + " h " + minutes + " min";
    }

    updateCountdown();
    window.setInterval(updateCountdown, 60000);
  }

  /* ---------------- accueil ---------------- */

  /* ---------------- inscription ---------------- */

  function initSignup() {
    $("#signup-form").addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!S.user) S.user = newUser();
      var prenom = $("#in-prenom").value.trim();
      var initiale = $("#in-initiale").value.trim();
      var email = $("#in-email").value.trim();
      var pass = $("#in-pass").value;
      var err = $("#signup-error");

      if (!prenom) return fail(err, "Il manque ton prénom.");
      if (!initiale) return fail(err, "Il manque l'initiale de ton nom.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(err, "Cet email n'a pas l'air valide.");
      if (pass.length < 8) return fail(err, "Le mot de passe doit faire 8 caractères minimum.");

      err.hidden = true;
      var button = $("#btn-signup");
      button.disabled = true;
      try {
        await apiRequest("/register", "POST", {
          prenom: prenom,
          initiale: initiale.toUpperCase(),
          email: email,
          password: pass,
          website: $("#in-website").value
        });
      } catch (e) {
        button.disabled = false;
        return fail(err, e.message);
      }
      button.disabled = false;
      S.user = newUser();
      S.user.prenom = prenom;
      S.user.initiale = initiale.toUpperCase();
      S.user.email = email.toLowerCase();
      save();
      renderDashboard();
      show("dashboard");
    });
  }

  function initLogin() {
    $("#login-form").addEventListener("submit", async function (event) {
      event.preventDefault();
      var email = $("#in-login-email").value.trim();
      var password = $("#in-login-pass").value;
      var err = $("#login-error");
      var button = $("#btn-login");

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(err, "Cet email n'a pas l'air valide.");
      if (!password) return fail(err, "Saisis ton mot de passe.");

      err.hidden = true;
      button.disabled = true;
      try {
        var data = await apiRequest("/login", "POST", { email: email, password: password });
        var profile = data.profile;
        S.user = newUser();
        S.user.prenom = profile.prenom;
        S.user.initiale = profile.initiale;
        S.user.email = profile.email;
        S.user.filiere = profile.filiere || "";
        S.user.contacts = profile.contacts || {};
        S.user.canalPrincipal = profile.canal_principal || "";
        S.user.tags = profile.tags || [];
        save();
        renderDashboard();
        show("dashboard");
        toast("Connexion réussie");
      } catch (e) {
        fail(err, e.message);
      } finally {
        button.disabled = false;
      }
    });
  }

  function handleExpiredSession(error) {
    if (error.status !== 401) return false;
    S.user = newUser();
    S.testIndex = 0;
    localStorage.removeItem(STORE);
    show("login");
    toast("Ta session a expiré. Reconnecte-toi.");
    return true;
  }

  function fail(el, msg) {
    el.textContent = msg;
    el.hidden = false;
    return false;
  }

  /* ---------------- tableau de bord ---------------- */

  function profileProgress() {
    var u = S.user || {};
    var contacts = Object.keys(u.contacts || {}).filter(function (k) { return !!u.contacts[k]; });
    return {
      filiere: !!u.filiere,
      contacts: contacts.length > 0,
      canal: !!u.canalPrincipal,
      count: (u.filiere ? 1 : 0) + (contacts.length ? 1 : 0) + (u.canalPrincipal ? 1 : 0),
      all: !!(u.filiere && contacts.length && u.canalPrincipal)
    };
  }

  function renderDashboard() {
    if (!S.user) return;
    var p = profileProgress();
    $("#dash-avatar").textContent = initials(S.user);
    $("#dash-hello").textContent = "Bonjour " + (S.user.prenom || "");
    $("#dash-title").textContent = p.all ? "Tout est prêt" : "Il te reste une étape";

    var items = [
      ["filiere", "Filière et année renseignées"],
      ["contacts", "Au moins une coordonnée"],
      ["canal", "Canal principal choisi"]
    ];
    $("#dash-checklist").innerHTML = items.map(function (it) {
      return '<li class="' + (p[it[0]] ? "done" : "") + '"><span class="dot">&#10003;</span>' + it[1] + "</li>";
    }).join("");

    $("#dash-alert").hidden = p.all;
    $("#dash-ready").hidden = !p.all;
    if (p.all) {
      $("#dash-canal").textContent = NETWORKS[S.user.canalPrincipal] ? NETWORKS[S.user.canalPrincipal].label : "—";
    }
  }

  /* ---------------- profil ---------------- */

  function renderProfile() {
    var u = S.user;

    if (u.filiere) {
      var filiereSelect = $("#pf-filiere");
      filiereSelect.value = u.filiere;
      filiereSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }

    var entries = Object.keys(NETWORKS).filter(function (network) {
      return u.contacts && u.contacts[network];
    }).map(function (network) {
      return { network: network, handle: u.contacts[network] };
    });
    renderContactRows(entries.length ? entries : [{ network: "", handle: "" }]);

    renderCanalChips();
    renderPhotoPreview();
    renderTags();
  }

  function readContactEntries() {
    return $$("#contact-rows .contact-row").map(function (row) {
      return {
        network: $(".contact-network", row).value,
        handle: $(".contact-handle", row).value.trim()
      };
    });
  }

  function renderContactRows(entries) {
    var rows = $("#contact-rows");
    var selectedNetworks = entries.map(function (entry) { return entry.network; });
    var availableNetworks = Object.keys(NETWORKS);

    rows.innerHTML = entries.map(function (entry, index) {
      var selectedElsewhere = selectedNetworks.filter(function (network, otherIndex) {
        return network && otherIndex !== index;
      });
      var options = '<option value="">Choisir un canal</option>' + availableNetworks
        .filter(function (network) {
          return network === entry.network || selectedElsewhere.indexOf(network) === -1;
        })
        .map(function (network) {
          return '<option value="' + network + '"' + (network === entry.network ? " selected" : "") + ">" +
            NETWORKS[network].label + "</option>";
        }).join("");

      return '<div class="contact-row">' +
        '<label class="sr-only" for="contact-network-' + index + '">Canal de contact ' + (index + 1) + '</label>' +
        '<select class="select contact-network" id="contact-network-' + index + '">' + options + "</select>" +
        '<label class="sr-only" for="contact-handle-' + index + '">Coordonnée ' + (index + 1) + '</label>' +
        '<input class="input contact-handle" id="contact-handle-' + index + '" placeholder="' +
          esc(NETWORKS[entry.network] ? NETWORKS[entry.network].ph : "Coordonnée") + '" value="' +
          esc(entry.handle) + '" />' +
        '<button class="contact-remove" type="button" data-remove-contact aria-label="Supprimer cette coordonnée"' +
          (entries.length === 1 ? " disabled" : "") + '>&times;</button>' +
        "</div>";
    }).join("");

    $("#btn-contact-add").disabled = entries.length >= availableNetworks.length;
  }

  function readContactRows() {
    var out = {};
    readContactEntries().forEach(function (entry) {
      if (entry.network && entry.handle) {
        out[entry.network] = entry.handle;
      }
    });
    return out;
  }

  function renderCanalChips() {
    var contacts = readContactRows();
    var keys = Object.keys(contacts);
    var box = $("#canal-chips");

    if (!keys.length) {
      box.innerHTML = '<span class="tiny" style="padding:4px 2px">Ajoute d\'abord une coordonnée.</span>';
      return;
    }
    if (!S.user.canalPrincipal || keys.indexOf(S.user.canalPrincipal) === -1) {
      S.user.canalPrincipal = keys[0];
    }
    box.innerHTML = keys.map(function (k) {
      return '<button class="chip ' + (S.user.canalPrincipal === k ? "selected" : "") + '" data-canal="' + k + '">' +
        NETWORKS[k].label + "</button>";
    }).join("");
  }

  function renderPhotoPreview() {
    var el = $("#pf-photo-preview");
    if (S.user.photo) {
      el.innerHTML = "";
      el.style.backgroundImage = "url(" + S.user.photo + ")";
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    } else {
      el.style.backgroundImage = "";
      el.innerHTML = '<span style="font-size:22px;color:var(--muted);font-weight:400">+</span>';
      el.style.fontSize = "18px";
    }
  }

  function renderTags() {
    var box = $("#tag-chips");
    box.innerHTML = CONFIG.profileTags.map(function (t) {
      var on = S.user.tags.indexOf(t) !== -1;
      return '<button class="tag" data-tag="' + esc(t) + '" style="' +
        (on ? "background:var(--primary);color:#fff;" : "cursor:pointer;") + '">' + esc(t) + "</button>";
    }).join("");
  }

  function onPhoto(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var size = 220;
        var c = document.createElement("canvas");
        c.width = size; c.height = size;
        var ctx = c.getContext("2d");
        var s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        S.user.photo = c.toDataURL("image/jpeg", 0.82);
        renderPhotoPreview();
        save();
        toast("Photo ajoutée");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initProfile() {
    $("#pf-photo").addEventListener("change", onPhoto);
    $("#contact-rows").addEventListener("input", function () { renderCanalChips(); renderDashboard(); });
    $("#contact-rows").addEventListener("change", function (event) {
      if (event.target.matches(".contact-network")) {
        renderContactRows(readContactEntries());
      }
      renderCanalChips();
      renderDashboard();
    });
    $("#btn-contact-add").addEventListener("click", function () {
      renderContactRows(readContactEntries().concat([{ network: "", handle: "" }]));
      $("#contact-rows .contact-row:last-child .contact-handle").focus();
    });
    $("#contact-rows").addEventListener("click", function (event) {
      var removeButton = event.target.closest("[data-remove-contact]");
      if (!removeButton || $("#contact-rows .contact-row").length <= 1) return;
      var row = removeButton.closest(".contact-row");
      var entries = readContactEntries();
      entries.splice(Array.prototype.indexOf.call(row.parentNode.children, row), 1);
      renderContactRows(entries);
      renderCanalChips();
      renderDashboard();
    });

    $("#canal-chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-canal]");
      if (!b) return;
      S.user.canalPrincipal = b.getAttribute("data-canal");
      renderCanalChips();
    });

    $("#tag-chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tag]");
      if (!b) return;
      var t = b.getAttribute("data-tag");
      var i = S.user.tags.indexOf(t);
      if (i !== -1) S.user.tags.splice(i, 1);
      else if (S.user.tags.length < 3) S.user.tags.push(t);
      else toast("Trois tags maximum");
      renderTags();
    });

    $("#btn-photo").addEventListener("click", function () { $("#pf-photo").click(); });

    $("#btn-profile-save").addEventListener("click", async function () {
      var err = $("#profile-error");
      var filiere = $("#pf-filiere").value;
      var contacts = readContactRows();

      if (!filiere) return fail(err, "Choisis ta filière.");
      if (!Object.keys(contacts).length) return fail(err, "Ajoute au moins une coordonnée.");
      /* validation de format minimale */
      var bad = null;
      Object.keys(contacts).forEach(function (k) {
        var v = contacts[k];
        if (k === "whatsapp") {
          if (v.replace(/[^0-9]/g, "").length < 8) bad = "Le numéro WhatsApp semble incomplet.";
        } else if (v.replace(/[@\s]/g, "").length < 3) {
          bad = "Le pseudo " + NETWORKS[k].label + " semble trop court.";
        }
      });
      if (bad) return fail(err, bad);

      err.hidden = true;
      S.user.filiere = filiere;
      S.user.contacts = contacts;
      if (!S.user.canalPrincipal || !contacts[S.user.canalPrincipal]) {
        S.user.canalPrincipal = Object.keys(contacts)[0];
      }
      var button = $("#btn-profile-save");
      button.disabled = true;
      try {
        await apiRequest("/profile", "PUT", {
          filiere: S.user.filiere,
          contacts: S.user.contacts,
          canal_principal: S.user.canalPrincipal,
          tags: S.user.tags
        });
      } catch (e) {
        button.disabled = false;
        if (handleExpiredSession(e)) return;
        return fail(err, e.message);
      }
      button.disabled = false;
      save();
      renderDashboard();
      show("dashboard");
      toast("Profil enregistré");
    });
  }

  /* ---------------- test ---------------- */

  function currentQuestion() {
    return window.VQ.questions[S.testIndex];
  }

  function answerOf(q) {
    if (q.type === "dealbreaker") return S.user.dealbreakers[q.id];
    var a = S.user.answers[q.id];
    if (!a) return null;
    return a.choice;
  }

  function isAnswered(q) {
    if (q.type === "dealbreaker") return !!S.user.dealbreakers[q.id];
    if (q.type === "text") {
      var a = S.user.answers[q.id];
      return q.optional ? true : !!(a && a.free && a.free.trim());
    }
    var ans = S.user.answers[q.id];
    if (!ans) return false;
    if (ans.choice === "autre") return !!(ans.free && ans.free.trim());
    return true;
  }

  function renderTest() {
    var q = currentQuestion();
    var n = window.VQ.total;
    var pct = Math.round(((S.testIndex + 1) / n) * 100);

    $("#test-block").textContent = window.VQ.blockLabels[q.block] || "";
    $("#test-count").textContent = "Question " + (S.testIndex + 1) + " sur " + n;
    $("#test-bar").style.width = pct + "%";
    $("#test-back").style.visibility = S.testIndex === 0 ? "hidden" : "visible";

    var body = $("#test-body");
    var html = '<div class="q-body"><p class="q-text">' + esc(q.text) + "</p>";

    if (q.type === "text") {
      var prev = (S.user.answers[q.id] && S.user.answers[q.id].free) || "";
      html += '<div class="field"><input class="input" id="free-input" maxlength="' + q.max +
        '" placeholder="' + esc(q.placeholder || "") + '" value="' + esc(prev) + '" /></div>' +
        '<div class="counter"><span id="free-count">' + prev.length + "</span>/" + q.max + "</div>";
      if (q.optional) html += '<button class="btn btn-ghost" id="btn-skip" style="align-self:flex-start;padding-left:0">Passer cette question</button>';
    } else {
      html += '<div class="q-choices">' + q.options.map(function (o) {
        var sel = answerOf(q) === o.v ? " selected" : "";
        return '<button class="choice' + sel + '" data-choice="' + o.v + '">' + esc(o.label) +
          (o.hint ? '<span class="hint">' + esc(o.hint) + "</span>" : "") + "</button>";
      }).join("") + "</div>";

      if (q.free) {
        var cur = S.user.answers[q.id];
        var isOther = cur && cur.choice === "autre";
        html += '<div class="other-link">' +
          '<button class="btn btn-ghost" id="btn-other" style="padding-left:0">' +
          (isOther ? "&#10003; Autre réponse" : "Autre — écris ta réponse") + "</button></div>";
        if (isOther) {
          html += '<div class="text-answer"><input class="input" id="other-input" maxlength="60" placeholder="en quelques mots" value="' +
            esc(cur.free || "") + '" /><div class="counter"><span id="other-count">' +
            (cur.free || "").length + "</span>/60</div></div>";
        }
      }

      if (q.intensity) {
        var lvl = S.user.intensity[q.id];
        html += '<div class="intensity"><span class="label">À quel point ça compte pour toi ?</span><div class="chips">' +
          [[3, "Beaucoup"], [2, "Un peu"], [1, "Pas vraiment"]].map(function (p) {
            return '<button class="chip' + (lvl === p[0] ? " selected" : "") + '" data-intensity="' + p[0] + '">' + p[1] + "</button>";
          }).join("") + "</div></div>";
      }
    }

    var last = S.testIndex === n - 1;
    html += '</div><div class="q-foot"><button class="btn btn-primary btn-block" id="btn-next"' +
      (isAnswered(q) ? "" : " disabled") + ">" + (last ? "Terminer et enregistrer" : "Continuer") + "</button></div>";

    body.innerHTML = html;
    bindTest();
  }

  function bindTest() {
    var q = currentQuestion();
    var body = $("#test-body");

    body.onclick = function (e) {
      var c = e.target.closest("[data-choice]");
      if (c) {
        var v = c.getAttribute("data-choice");
        if (q.type === "dealbreaker") S.user.dealbreakers[q.id] = v;
        else {
          if (!S.user.answers[q.id]) S.user.answers[q.id] = { choice: null, free: null };
          S.user.answers[q.id].choice = v;
          S.user.answers[q.id].free = null;
        }
        save();
        renderTest();
        return;
      }

      var it = e.target.closest("[data-intensity]");
      if (it) {
        S.user.intensity[q.id] = parseInt(it.getAttribute("data-intensity"), 10);
        save();
        renderTest();
        return;
      }

      if (e.target.closest("#btn-other")) {
        if (!S.user.answers[q.id]) S.user.answers[q.id] = { choice: null, free: null };
        S.user.answers[q.id].choice = "autre";
        S.user.answers[q.id].free = "";
        save();
        renderTest();
        var inp = $("#other-input");
        if (inp) inp.focus();
        return;
      }

      if (e.target.closest("#btn-skip")) {
        advance();
        return;
      }

      if (e.target.closest("#btn-next")) {
        advance();
        return;
      }
    };

    var inp = $("#other-input");
    if (inp) {
      inp.addEventListener("input", function () {
        S.user.answers[q.id].free = inp.value;
        var cnt = $("#other-count");
        if (cnt) cnt.textContent = inp.value.length;
        var next = $("#btn-next");
        if (next) next.disabled = !inp.value.trim();
        save();
      });
    }

    var free = $("#free-input");
    if (free) {
      free.addEventListener("input", function () {
        if (!S.user.answers[q.id]) S.user.answers[q.id] = { choice: "texte", free: "" };
        S.user.answers[q.id].free = free.value;
        var cnt = $("#free-count");
        if (cnt) cnt.textContent = free.value.length;
        var next = $("#btn-next");
        if (next) next.disabled = !q.optional && !free.value.trim();
        save();
      });
    }
  }

  function advance() {
    var q = currentQuestion();
    if (q.intensity && !S.user.intensity[q.id]) {
      toast("Dis-nous à quel point ça compte");
      return;
    }
    if (S.testIndex < window.VQ.total - 1) {
      S.testIndex++;
      save();
      renderTest();
    } else {
      finishTest();
    }
  }

  function finishTest() {
    apiRequest("/test", "PUT", {
      answers: S.user.answers,
      intensity: S.user.intensity,
      dealbreakers: S.user.dealbreakers,
      completed: true
    }).then(function () {
      save();
      renderWaiting();
      show("waiting");
      toast("Test enregistré");
    }).catch(function (e) {
      if (handleExpiredSession(e)) return;
      toast(e.message);
    });
  }

  function initTest() {
    $("#test-back").addEventListener("click", function () {
      if (S.testIndex === 0) { show("dashboard"); return; }
      S.testIndex--;
      save();
      renderTest();
    });
  }

  /* ---------------- attente ---------------- */

  function renderWaiting() {
    updateCountdown();
  }

  function updateCountdown() {
    var now = new Date();
    var diff = Math.max(0, TARGET - now);
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    setCd("d", d); setCd("h", h); setCd("m", m); setCd("s", s);
  }

  function setCd(k, v) {
    var el = $('[data-cd="' + k + '"]');
    if (el) el.textContent = String(v).padStart(2, "0");
  }

  function initWaiting() {
    setInterval(function () {
      if (S.screen === "waiting") updateCountdown();
    }, 1000);

    $("#btn-edit-answers").addEventListener("click", function () {
      S.testIndex = 0;
      save();
      renderTest();
      show("test");
    });

  }

  /* ---------------- dévoilement ---------------- */

  function buildReveal() {
    var incomplete = window.VQ.questions.some(function (q) { return !isAnswered(q); });
    if (incomplete) {
      toast("Termine le questionnaire avant de consulter les résultats.");
      return;
    }
    toast("Les résultats de compatibilité ne sont pas encore disponibles.");
  }

  function renderReveal() {
    var list = $("#reveal-list");
    var html = S.reveal.map(function (cand) {
      var s = cand.student;
      var r = cand.result;
      var j = window.ValenScoring.jauge(r.total);
      var commons = window.ValenScoring.commonPoints(S.user, s, 3);
      var diff = window.ValenScoring.divergence(S.user, s);
      var quotes = window.ValenScoring.freeQuotes(s, 2);
      var dims = ["soirees", "valeurs", "habitudes"].filter(function (d) { return r.dims[d] != null; });

      return '<div class="candidate" data-cand="' + s.id + '">' +
        '<div class="cand-head">' +
          '<div class="avatar">' + esc(s.prenom.charAt(0).toUpperCase() + s.initiale) + "</div>" +
          "<div>" +
            '<div class="cand-name">' + esc(s.prenom) + " " + esc(s.initiale) + ".</div>" +
            '<div class="cand-meta">' + esc(s.filiere) + "</div>" +
          "</div>" +
        "</div>" +

        '<div class="jauge-row"><div class="jauge"><div class="bar"><span style="width:' + r.total + '%"></span></div></div>' +
          '<span class="jauge-label">' + j.label + "</span></div>" +

        '<div class="dims">' + dims.map(function (d) {
          return '<div class="dim"><span>' + window.ValenScoring.dimLabels[d] + "</span>" +
            '<div class="bar"><span style="width:' + Math.round(r.dims[d]) + '%"></span></div></div>';
        }).join("") + "</div>" +

        (commons.length ? '<div class="list-block"><div class="lbl">Points communs</div>' +
          commons.map(function (c) { return '<div class="point"><span class="mark">&#10003;</span>' + esc(c.text) + "</div>"; }).join("") +
          "</div>" : "") +

        (diff ? '<div class="list-block"><div class="lbl">Et une divergence</div>' +
          '<div class="point warn"><span class="mark">&#8776;</span>vous n\'êtes pas d\'accord sur ' + esc(diff.topic) + "</div></div>" : "") +

        (quotes.length ? '<div class="list-block"><div class="lbl">Ses mots</div>' +
          quotes.map(function (q) { return '<p class="quote">&laquo; ' + esc(q) + " &raquo;</p>"; }).join("") + "</div>" : "") +

        (s.tags && s.tags.length ? '<div class="tags">' + s.tags.map(function (t) {
          return '<span class="tag">' + esc(t) + "</span>";
        }).join("") + "</div>" : "") +

        '<div class="cand-actions">' +
          '<button class="btn btn-line" data-vote="no">Pas cette fois</button>' +
          '<button class="btn btn-soft" data-vote="yes">Je dis oui &#10084;</button>' +
        "</div>" +
      "</div>";
    }).join("");

    list.innerHTML = html;
    syncVotes();
  }

  function syncVotes() {
    $$("#reveal-list .candidate").forEach(function (card) {
      var id = card.getAttribute("data-cand");
      card.classList.toggle("yes", !!S.choices[id]);
      $$("[data-vote]", card).forEach(function (b) {
        var v = b.getAttribute("data-vote");
        b.classList.toggle("btn-primary", S.choices[id] && v === "yes");
        b.classList.toggle("btn-soft", !(S.choices[id] && v === "yes") && v === "yes");
      });
    });
    var n = Object.keys(S.choices).filter(function (k) { return S.choices[k]; }).length;
    $("#btn-validate-choices").disabled = n === 0;
    $("#btn-validate-choices").textContent = n === 0 ? "Valider mes oui" : (n === 1 ? "Valider 1 oui" : "Valider " + n + " oui");
  }

  function initReveal() {
    $("#reveal-list").addEventListener("click", function (e) {
      var b = e.target.closest("[data-vote]");
      if (!b) return;
      var card = b.closest("[data-cand]");
      var id = card.getAttribute("data-cand");
      if (b.getAttribute("data-vote") === "yes") S.choices[id] = true;
      else S.choices[id] = false;
      save();
      syncVotes();
    });

    $("#btn-validate-choices").addEventListener("click", function () {
      var n = Object.keys(S.choices).filter(function (k) { return S.choices[k]; }).length;
      $("#done-count").textContent = n + (n > 1 ? " oui enregistrés" : " oui enregistré");
      show("done");
    });
  }

  /* ---------------- match ---------------- */

  function buildMatch() {
    var chosen = S.reveal.filter(function (c) { return S.choices[c.student.id]; });
    var confirmed = chosen.filter(function (c) { return window.VPool.theySayYes(c.result); });

    var body = $("#match-body");

    if (!confirmed.length) {
      body.innerHTML =
        '<div class="lockbox">' +
          '<div style="font-size:34px">&#128173;</div>' +
          '<h2 class="h2" style="margin-top:12px">Pas de match cette fois</h2>' +
          '<p class="sub">Aucun de tes oui n\'était réciproque — et personne ne le saura, ni toi ni eux.</p>' +
          '<div class="spacer-16"></div>' +
          '<div class="card" style="text-align:left"><p class="tiny" style="margin:0">Le résultat sera affiché après la fermeture de la période de choix.</p></div>' +
        "</div>";
      return;
    }

    var m = confirmed[0];
    var s = m.student;
    var r = m.result;
    var j = window.ValenScoring.jauge(r.total);
    var net = NETWORKS[s.canalPrincipal];
    var handle = s.contacts[s.canalPrincipal] || "";
    var link = contactLink(s.canalPrincipal, handle);

    body.innerHTML =
      '<p class="eyebrow center" style="margin-top:18px">' + esc(formatDate(new Date(CONFIG.dates.choicesClose), true)) + ' · match confirmé</p>' +
      '<div class="match-card">' +
        '<div class="spacer-16"></div>' +
        '<div class="avatar lg" id="match-avatar">' + esc(s.prenom.charAt(0).toUpperCase() + s.initiale) + "</div>" +
        '<h2 class="h2">' + esc(s.prenom) + " " + esc(s.initiale) + ".</h2>" +
        '<p class="sub">' + esc(s.filiere) + " · " + j.label + "</p>" +
      "</div>" +

      '<div class="spacer-16"></div>' +
      '<div class="card" style="text-align:left">' +
        '<p class="label" style="margin-left:0">Son contact</p>' +
        '<a class="contact-btn" href="' + esc(link) + '" target="_blank" rel="noopener">' +
          "<div><div class=\"net\">" + net.label + "</div>" +
          '<div class="handle">' + esc(handle) + "</div></div>" +
          '<span class="go">Écrire &#8594;</span>' +
        "</a>" +
        '<p class="tiny" style="margin:12px 0 0">C\'est le seul canal que cette personne a accepté de partager.</p>' +
      "</div>" +

      '<div class="spacer-16"></div>' +
      '<div class="card-white" style="text-align:left">' +
        '<p class="tiny" style="margin:0 0 6px"><strong style="color:var(--ink)">Avant d\'écrire</strong></p>' +
        '<div class="point"><span class="mark">&#10003;</span> Ce contact vient d\'un élève, pas de l\'application.</div>' +
        '<div class="point"><span class="mark">&#10003;</span> Un message déplacé peut être signalé, et le profil retiré.</div>' +
        '<div class="point"><span class="mark">&#10003;</span> Tu peux retirer tes coordonnées jusqu\'au ' + esc(formatDate(new Date(CONFIG.dates.appClose), true)) + '.</div>' +
      "</div>" +

      "";

    if (S.user.photo) {
      var av = $("#match-avatar");
      av.innerHTML = "";
      av.style.backgroundImage = "url(" + S.user.photo + ")";
      av.style.backgroundSize = "cover";
      av.style.backgroundPosition = "center";
    }

  }

  function contactLink(net, handle) {
    var h = String(handle || "").replace(/^@/, "").trim();
    if (net === "whatsapp") return "https://wa.me/" + h.replace(/[^0-9]/g, "");
    if (net === "instagram") return "https://instagram.com/" + encodeURIComponent(h);
    if (net === "snapchat") return "https://snapchat.com/add/" + encodeURIComponent(h);
    return "https://facebook.com/" + encodeURIComponent(h);
  }

  /* ---------------- démarrage ---------------- */

  function init() {
    S.user = newUser();
    load();

    if ((location.search || "").indexOf("shot") !== -1) document.body.classList.add("no-anim");

    initConfig();
    initHome();
    initSignup();
    initLogin();
    initProfile();
    initTest();
    initWaiting();

    $("#btn-logout").addEventListener("click", async function () {
      var button = $("#btn-logout");
      button.disabled = true;
      try {
        await apiRequest("/logout", "POST", {});
        localStorage.removeItem(STORE);
        S.user = newUser();
        S.testIndex = 0;
        show("home");
        toast("Déconnexion réussie");
      } catch (error) {
        if (!handleExpiredSession(error)) toast(error.message);
      } finally {
        button.disabled = false;
      }
    });

    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-go]");
      if (!t) return;
      var dest = t.getAttribute("data-go");
      if (dest === "signup" && S.user && S.user.prenom) { renderDashboard(); show("dashboard"); return; }
      if (dest === "dashboard") renderDashboard();
      if (dest === "profile") { renderProfile(); }
      if (dest === "test") { S.testIndex = 0; renderTest(); }
      show(dest);
      e.preventDefault();
    });

    /* reprise de session */
    if (S.user && S.user.prenom) {
      renderDashboard();
      show("dashboard");
    } else {
      show("home");
    }

  }

  function showLayoutError(error) {
    console.error("Impossible de charger les écrans du site.", error);
    var message = $("#layout-error");
    if (message) {
      message.hidden = false;
      message.textContent = "Le site n'a pas pu charger son contenu. Recharge la page.";
    }
  }

  function start() {
    if (!window.ValenLayoutReady) {
      showLayoutError(new Error("Le chargeur des écrans n'est pas disponible."));
      return;
    }
    window.ValenLayoutReady.then(init).catch(showLayoutError);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
