(function () {
  "use strict";

  var API = window.ValenConfig.apiUrl + "/admin";
  var currentPage = 1;
  var lastPage = 1;
  var profileSearchTimer;
  var $ = function (selector) { return document.querySelector(selector); };

  function showError(element, message) {
    element.textContent = message;
    element.hidden = false;
  }

  async function csrfToken() {
    var response = await fetch(API + "/csrf-token", {
      credentials: "include",
      headers: { "Accept": "application/json" }
    });
    if (!response.ok) throw new Error("Impossible d’ouvrir une session sécurisée.");
    return (await response.json()).token;
  }

  async function request(path, options) {
    options = options || {};
    var headers = Object.assign({ "Accept": "application/json" }, options.headers || {});
    if (options.body) headers["Content-Type"] = "application/json";
    if (options.csrf) headers["X-CSRF-TOKEN"] = await csrfToken();

    var response = await fetch(API + path, {
      method: options.method || "GET",
      credentials: "include",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      var firstError = data.errors && Object.keys(data.errors)[0];
      throw new Error(firstError ? data.errors[firstError][0] : data.message || "Une erreur est survenue.");
    }
    return data;
  }

  function setLoggedIn(email) {
    $("#admin-login-panel").hidden = true;
    $("#admin-dashboard").hidden = false;
    $("#admin-sidebar").hidden = false;
    $("#admin-workspace").classList.add("is-authenticated");
    $("#admin-account").textContent = email;
    $("#admin-account-heading").textContent = email;
    setActiveNavigation("admin-overview");
  }

  function setLoggedOut() {
    $("#admin-login-panel").hidden = false;
    $("#admin-dashboard").hidden = true;
    $("#admin-sidebar").hidden = true;
    $("#admin-workspace").classList.remove("is-authenticated");
    $("#admin-password").value = "";
  }

  function setActiveNavigation(targetId) {
    document.querySelectorAll("[data-admin-nav]").forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + targetId;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function cell(row, value) {
    var td = document.createElement("td");
    td.textContent = value == null || value === "" ? "—" : String(value);
    row.appendChild(td);
  }

  function renderProfiles(page) {
    var rows = $("#profile-rows");
    rows.replaceChildren();
    page.data.forEach(function (profile) {
      var row = document.createElement("tr");
      cell(row, profile.id);
      cell(row, profile.prenom + " " + profile.initiale + ".");
      cell(row, profile.filiere);
      cell(row, profile.test_completed ? "Complété" : "En attente");
      cell(row, new Intl.DateTimeFormat("fr-FR").format(new Date(profile.created_at)));
      rows.appendChild(row);
    });

    $("#profiles-empty").hidden = page.data.length !== 0;
    $("#profile-count").textContent = page.total + (page.total > 1 ? " profils" : " profil");
    $("#profiles-page").textContent = "Page " + page.current_page + " / " + page.last_page;
    $("#profiles-previous").disabled = page.current_page <= 1;
    $("#profiles-next").disabled = page.current_page >= page.last_page;
    currentPage = page.current_page;
    lastPage = page.last_page;
  }

  async function loadDashboard() {
    var error = $("#admin-load-error");
    error.hidden = true;
    try {
      var results = await Promise.all([
        request("/summary"),
        loadProfiles(1)
      ]);
      $("#metric-profiles").textContent = results[0].profiles;
      $("#metric-completed").textContent = results[0].completed_tests;
      $("#metric-pending").textContent = results[0].pending_tests;
      $("#metric-preregistrations").textContent = results[0].preregistrations;
      $("#metric-page-views").textContent = results[0].page_views_today;
    } catch (e) {
      if (e.message.indexOf("Authentification administrateur") !== -1) setLoggedOut();
      showError(error, e.message);
    }
  }

  async function loadProfiles(pageNumber) {
    var params = new URLSearchParams({
      q: $("#profile-search").value.trim(),
      status: $("#profile-status").value,
      page: String(pageNumber)
    });
    var result = await request("/profiles?" + params.toString());
    renderProfiles(result);
    return result;
  }

  $("#admin-login-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    var error = $("#admin-login-error");
    var button = $("#admin-login-submit");
    error.hidden = true;
    button.disabled = true;

    try {
      await request("/login", {
        method: "POST",
        csrf: true,
        body: {
          email: $("#admin-email").value.trim(),
          password: $("#admin-password").value
        }
      });
      var admin = await request("/me");
      $("#admin-password").value = "";
      setLoggedIn(admin.email);
      await loadDashboard();
    } catch (e) {
      showError(error, e.message);
    } finally {
      button.disabled = false;
    }
  });

  $("#admin-logout").addEventListener("click", async function () {
    try {
      await request("/logout", { method: "POST", csrf: true });
      setLoggedOut();
    } catch (e) {
      showError($("#admin-load-error"), e.message);
    }
  });

  $("#profile-filters").addEventListener("submit", function (event) {
    event.preventDefault();
    loadProfiles(1).catch(function (e) { showError($("#admin-load-error"), e.message); });
  });
  $("#profile-search").addEventListener("input", function () {
    clearTimeout(profileSearchTimer);
    profileSearchTimer = setTimeout(function () {
      loadProfiles(1).catch(function (e) { showError($("#admin-load-error"), e.message); });
    }, 250);
  });
  $("#profile-status").addEventListener("change", function () {
    loadProfiles(1).catch(function (e) { showError($("#admin-load-error"), e.message); });
  });
  $("#admin-refresh").addEventListener("click", loadDashboard);
  $("#profiles-previous").addEventListener("click", function () {
    if (currentPage > 1) loadProfiles(currentPage - 1).catch(function (e) { showError($("#admin-load-error"), e.message); });
  });
  $("#profiles-next").addEventListener("click", function () {
    if (currentPage < lastPage) loadProfiles(currentPage + 1).catch(function (e) { showError($("#admin-load-error"), e.message); });
  });
  document.querySelectorAll("[data-admin-nav]").forEach(function (link) {
    link.addEventListener("click", function () {
      setActiveNavigation(link.getAttribute("href").slice(1));
    });
  });

  request("/session").then(function (session) {
    if (!session.authenticated) {
      setLoggedOut();
      return;
    }
    setLoggedIn(session.email);
    return loadDashboard();
  }).catch(function () {
    setLoggedOut();
  });
})();
