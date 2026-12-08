<section class="screen" id="s-signup">
      <div class="pad-tight">
        <button class="navback" data-go="home">&#8592; Retour</button>
      </div>
      <div class="pad grow" style="padding-top:0">
        <p class="eyebrow">Étape 1 sur 3</p>
        <h2 class="h2">Crée ton compte</h2>
        <p class="sub" style="margin-bottom:20px">Un email universitaire suffit. Ton nom complet ne sera jamais affiché — seulement ton prénom et l'initiale.</p>

        <div class="field">
          <label class="label" for="in-prenom">Prénom</label>
          <input class="input" id="in-prenom" placeholder="Sarah" autocomplete="given-name" />
        </div>
        <div class="field">
          <label class="label" for="in-initiale">Initiale du nom</label>
          <input class="input" id="in-initiale" placeholder="D" maxlength="1" style="text-transform:uppercase" />
        </div>
        <div class="field">
          <label class="label" for="in-email">Email universitaire</label>
          <input class="input" id="in-email" type="email" placeholder="prenom.nom@etu.univ.fr" autocomplete="email" />
        </div>
        <div class="field">
          <label class="label" for="in-pass">Mot de passe</label>
          <input class="input" id="in-pass" type="password" placeholder="8 caractères minimum" autocomplete="new-password" />
        </div>

        <p class="form-error" id="signup-error" hidden></p>

        <div class="spacer-8"></div>
        <button class="btn btn-primary btn-block" id="btn-signup">Continuer vers le profil &#10084;</button>
        <p class="tiny center" style="margin-top:14px">Tu as déjà un compte ? <a href="#" data-go="login">Se connecter</a></p>
        <p class="tiny center" style="margin-top:14px">En continuant, tu acceptes que ton prénom, ton initiale et ta filière soient visibles par tes matchs.</p>
      </div>
    </section>
