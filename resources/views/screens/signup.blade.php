<section class="screen" id="s-signup">
      <div class="pad-tight">
        <button class="navback" data-go="home">&#8592; Retour</button>
      </div>
      <div class="pad grow" style="padding-top:0">
        <p class="eyebrow">Étape 1 sur 3</p>
        <h2 class="h2">Crée ton compte</h2>
        <p class="sub" style="margin-bottom:20px">Un email universitaire suffit. Ton nom complet ne sera jamais affiché — seulement ton prénom et l'initiale.</p>

        <form id="signup-form" method="post" action="/api/register">
          @csrf
          <div class="field">
            <label class="label" for="in-prenom">Prénom</label>
            <input class="input" id="in-prenom" name="prenom" placeholder="Sarah" autocomplete="given-name" maxlength="80" required />
          </div>
          <div class="field">
            <label class="label" for="in-initiale">Initiale du nom</label>
            <input class="input" id="in-initiale" name="initiale" placeholder="D" maxlength="1" style="text-transform:uppercase" required />
          </div>
          <div class="field">
            <label class="label" for="in-email">Email universitaire</label>
            <input class="input" id="in-email" name="email" type="email" placeholder="prenom.nom@etu.univ.fr" autocomplete="email" maxlength="255" required />
          </div>
          <div class="field">
            <label class="label" for="in-pass">Mot de passe</label>
            <input class="input" id="in-pass" name="password" type="password" placeholder="8 caractères minimum" autocomplete="new-password" minlength="8" maxlength="128" required />
          </div>
          <div class="honeypot" aria-hidden="true">
            <label for="in-website">Site web</label>
            <input id="in-website" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />
          </div>

          <p class="form-error" id="signup-error" role="alert" hidden></p>

          <div class="spacer-8"></div>
          <button class="btn btn-primary btn-block" id="btn-signup" type="submit">Continuer vers le profil &#10084;</button>
        </form>
        <p class="tiny center" style="margin-top:14px">Tu as déjà un compte ? <a href="#" data-go="login">Se connecter</a></p>
        <p class="tiny center" style="margin-top:14px">En continuant, tu acceptes que ton prénom, ton initiale et ta filière soient visibles par tes matchs.</p>
      </div>
    </section>
