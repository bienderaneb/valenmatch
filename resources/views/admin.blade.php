<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#fff5f5" />
  <meta name="description" content="Espace organisateur ValenMatch." />
  <title>Administration — ValenMatch</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}?v=1" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('assets/styles.css') }}?v=20261208-audience1" />
</head>
<body>
  <div class="admin-shell">
    <header class="admin-header">
      <a class="brand brand-link" href="/" aria-label="ValenMatch, accueil">
        <span class="brand-mark">&#10084;</span>
        <span><span>ValenMatch</span><small>Espace organisateur</small></span>
      </a>
      <div class="admin-header-actions">
        <a class="admin-back-link" href="/">Retour au site <span aria-hidden="true">&#8599;</span></a>
      </div>
    </header>

    <div class="admin-workspace" id="admin-workspace">
      <aside class="admin-sidebar" id="admin-sidebar" aria-label="Navigation de l’administration" hidden>
        <p class="admin-sidebar-label">Espace organisateur</p>
        <nav class="admin-sidebar-nav">
          <a class="admin-sidebar-link is-active" href="#admin-overview" data-admin-nav aria-current="page">
            <span aria-hidden="true">&#9632;</span> Vue d’ensemble
          </a>
          <a class="admin-sidebar-link" href="#admin-profiles" data-admin-nav>
            <span aria-hidden="true">&#9776;</span> Profils
          </a>
        </nav>
        <div class="admin-sidebar-account">
          <span class="admin-sidebar-avatar" aria-hidden="true">&#9829;</span>
          <span class="admin-sidebar-email" id="admin-account"></span>
          <button class="btn btn-line admin-sidebar-logout" id="admin-logout" type="button">Se déconnecter</button>
        </div>
      </aside>

      <main class="admin-content">
        <section class="admin-panel admin-login-card" id="admin-login-panel">
          <p class="eyebrow">Espace organisateur</p>
          <h1 class="admin-title">Connexion administrateur</h1>
          <p class="admin-subtitle">Connecte-toi pour consulter les profils enregistrés.</p>

          <form id="admin-login-form" style="margin-top:24px">
            <div class="field">
              <label class="label" for="admin-email">Adresse email</label>
              <input class="input" id="admin-email" name="email" type="email" autocomplete="username" required />
            </div>
            <div class="field">
              <label class="label" for="admin-password">Mot de passe</label>
              <input class="input" id="admin-password" name="password" type="password" autocomplete="current-password" required />
            </div>
            <p class="form-error" id="admin-login-error" role="alert" hidden></p>
            <button class="btn btn-primary btn-block" id="admin-login-submit" type="submit">Se connecter</button>
          </form>
        </section>

        <section id="admin-dashboard" hidden>
          <div class="admin-dashboard-content">
            <div class="admin-page-heading" id="admin-overview">
              <div>
                <p class="eyebrow">Espace organisateur</p>
                <h1 class="admin-title">Profils enregistrés</h1>
                <p class="admin-subtitle">Connecté en tant que <strong id="admin-account-heading"></strong></p>
              </div>
              <button class="btn btn-line admin-refresh" id="admin-refresh" type="button">Actualiser</button>
            </div>

            <p class="form-error" id="admin-load-error" role="alert" hidden></p>

            <section class="admin-metrics" aria-label="Statistiques réelles">
              <article class="metric-card metric-primary">
                <span class="metric-label">Profils</span>
                <strong class="metric-value" id="metric-profiles">—</strong>
              </article>
              <article class="metric-card">
                <span class="metric-label">Tests complétés</span>
                <strong class="metric-value" id="metric-completed">—</strong>
              </article>
              <article class="metric-card">
                <span class="metric-label">Tests en attente</span>
                <strong class="metric-value" id="metric-pending">—</strong>
              </article>
              <article class="metric-card">
                <span class="metric-label">Préinscriptions</span>
                <strong class="metric-value" id="metric-preregistrations">—</strong>
              </article>
              <article class="metric-card">
                <span class="metric-label">Pages vues aujourd’hui</span>
                <strong class="metric-value" id="metric-page-views">—</strong>
                <span class="metric-foot">Statistiques agrégées</span>
              </article>
            </section>

            <section class="admin-panel" id="admin-profiles">
              <div class="panel-heading participants-heading">
                <div><p class="eyebrow">Données enregistrées</p><h2>Liste des profils</h2></div>
                <span class="table-foot" id="profile-count"></span>
              </div>
              <form class="table-toolbar" id="profile-filters">
                <label class="admin-search">
                  <span aria-hidden="true">&#9906;</span>
                  <input id="profile-search" type="search" placeholder="Rechercher par ID, prénom ou filière" autocomplete="off" />
                </label>
                <label class="filter-label" for="profile-status">Test</label>
                <select class="select admin-filter" id="profile-status">
                  <option value="all">Tous</option>
                  <option value="completed">Complété</option>
                  <option value="pending">En attente</option>
                </select>
                <button class="btn btn-line" type="submit">Rechercher</button>
              </form>

              <div class="table-wrap">
                <table class="participant-table">
                  <thead>
                    <tr><th>Identifiant</th><th>Profil</th><th>Filière</th><th>Test</th><th>Inscription</th></tr>
                  </thead>
                  <tbody id="profile-rows"></tbody>
                </table>
                <p class="empty-state" id="profiles-empty" hidden>Aucun profil ne correspond à ces critères.</p>
              </div>
              <div class="row between" style="margin-top:16px">
                <button class="btn btn-line" id="profiles-previous" type="button" disabled>Précédent</button>
                <span class="tiny" id="profiles-page"></span>
                <button class="btn btn-line" id="profiles-next" type="button" disabled>Suivant</button>
              </div>
              <p class="table-foot">Les coordonnées et réponses personnelles ne sont pas affichées dans cette liste.</p>
            </section>
          </div>
        </section>
      </main>
    </div>
  </div>

  <script src="{{ asset('assets/config.js') }}?v=20261208-admin2"></script>
  <script src="{{ asset('assets/searchable-selects.js') }}?v=20261208-searchable4"></script>
  <script src="{{ asset('assets/admin-space.js') }}?v=20261208-audience1"></script>
</body>
</html>
