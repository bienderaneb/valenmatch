<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#f8eaea" />
  <title>Page introuvable — ValenMatch</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}?v=1" />
  <link rel="stylesheet" href="{{ asset('assets/styles.css') }}?v=20261208-audience1" />
</head>
<body>
  <main class="error-page">
    <div class="error-page-inner">
      <span class="brand-mark" aria-hidden="true">&#10084;</span>
      <p class="eyebrow">Erreur 404</p>
      <h1 class="h1">Page introuvable</h1>
      <p class="sub">Ce lien ne mène nulle part. Retourne à ValenMatch pour reprendre ton parcours.</p>
      <a class="btn btn-primary" href="{{ route('home') }}">Retour à l’accueil</a>
    </div>
  </main>
</body>
</html>
