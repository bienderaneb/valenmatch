<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#f8eaea" />
  <meta name="description" content="ValenMatch — une rencontre événementielle sur ton campus." />
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <title>ValenMatch — rencontres sur ton campus</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}?v=1" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('assets/styles.css') }}?v=20261208-audience1" />
  <script src="{{ asset('assets/config.js') }}?v=20261208-live2"></script>
</head>
<body>
  <div class="phone">
    <main class="screens" id="screens" aria-live="polite"></main>
    <p class="layout-error" id="layout-error" role="alert" hidden>Le site n'a pas pu charger son contenu. Recharge la page.</p>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  </div>

  <script src="{{ asset('assets/layout.js') }}?v=20261208-questions30"></script>
  <script src="{{ asset('assets/questions.js') }}?v=20261208-questions30"></script>
  <script src="{{ asset('assets/searchable-selects.js') }}?v=20261208-searchable4"></script>
  <script src="{{ asset('assets/app.js') }}?v=20261208-quality1"></script>
</body>
</html>
