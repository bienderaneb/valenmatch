# ValenMatch

Application unique Laravel : interfaces Blade, JavaScript/CSS, API et base PostgreSQL.
L’inscription, les profils et les réponses au questionnaire sont enregistrés par
Laravel. L’espace organisateur affiche les données réelles. Les résultats de
compatibilité ne sont pas encore activés.

## Démarrer

Dans PowerShell, depuis la racine du projet :

```powershell
$php = "C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe"
& $php artisan serve --host=127.0.0.1 --port=8000
```

Ouvrir <http://localhost:8000>. Le site, l’espace organisateur (`/admin`) et l’API
(`/api`) sont servis par le même serveur Laravel.

La base PostgreSQL locale s’appelle `valenmatch` et utilise PostgreSQL 18 sur le
port `5432` par défaut. Configurez les identifiants du rôle PostgreSQL dans `.env`
(`DB_USERNAME` et `DB_PASSWORD`), puis créez la base et lancez les migrations :

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -W -h 127.0.0.1 -p 5432 -U postgres valenmatch
$php = "C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe"
& $php artisan migrate
```

PostgreSQL 19 est aussi installé sur le port `5433`; adaptez `DB_PORT` et les
commandes ci-dessus si vous préférez cette instance. La migration ne supprime pas
la base MySQL existante.

## Configurer

Modifier `public/assets/config.js` pour régler le nom du site, le campus, l'édition
et le fuseau horaire. Les dates doivent conserver leur décalage UTC explicite. Les
écrans actifs sont des vues dans `resources/views/screens/`.

## Tester

Depuis la racine du projet :

```powershell
$php = "C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe"
& $php artisan test
node tests/scoring.test.mjs
```

Les tests Laravel couvrent les routes, les vues et l’espace admin. Les fixtures de
profils et le moteur de scoring restent uniquement dans `tests/ClientFixtures/`.

## Créer le premier compte administrateur

Depuis la racine du projet, créer un compte. Le mot de passe est demandé sans être
affiché et doit contenir au moins 16 caractères :

```powershell
$php = "C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe"
& $php artisan valenmatch:admin:create admin@example.com
```

Se connecter sur <http://localhost:8000/admin>. L’espace liste uniquement les données
réelles : identifiant, prénom, initiale, filière et état du test. Les coordonnées ne
sont pas exposées dans la liste.

## Structure

```text
app/                            Logique métier Laravel
routes/                         Routes web et API
resources/views/                Vues Blade du site et de l’administration
public/assets/                  CSS et JavaScript du site
tests/                          Tests Laravel et fixtures de scoring
docs/                           Cadrage, conception et références
.vscode/                        Réglage local de VS Code
```
