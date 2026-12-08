/* Charge les écrans HTML séparément avant l'initialisation de l'application. */
(function () {
  "use strict";

  var pages = [
    "home",
    "signup",
    "login",
    "dashboard",
    "profile",
    "test",
    "waiting"
  ];

  window.ValenLayoutReady = Promise.all(pages.map(function (name) {
    return fetch("/screens/" + name + "?v=20261208-audience1").then(function (response) {
      if (!response.ok) throw new Error("Impossible de charger l’écran " + name + ".");
      return response.text();
    });
  })).then(function (screens) {
    var host = document.getElementById("screens");
    if (!host) throw new Error("Le conteneur des écrans est introuvable.");
    host.innerHTML = screens.join("\n");
    host.querySelectorAll(".screen").forEach(function (screen) {
      if (!screen.querySelector(".topbar")) {
        var header = document.createElement("header");
        header.className = "topbar shared-topbar";
        header.innerHTML =
          '<a class="brand brand-link" href="#" data-go="home" aria-label="ValenMatch, accueil">' +
            '<span class="brand-mark">&#10084;</span>' +
            '<span><span data-config="appName">ValenMatch</span><small data-config="campusName">Ton campus</small></span>' +
          '</a>' +
          '<a class="header-home" href="#" data-go="home">Accueil <span aria-hidden="true">&#8594;</span></a>';
        screen.insertBefore(header, screen.firstChild);
      }

      var footer = document.createElement("footer");
      footer.className = "site-footer";
      footer.innerHTML =
        '<div class="footer-brand"><span class="brand-mark">&#10084;</span><strong>ValenMatch</strong></div>' +
        '<p>La rencontre, sans pression. Nous comptons les pages vues par jour, sans cookie analytique ni identifiant personnel.</p>' +
        '<nav aria-label="Liens de pied de page">' +
          '<a href="#" data-go="home">Accueil</a>' +
        '</nav>';
      screen.appendChild(footer);
    });
  });
})();
