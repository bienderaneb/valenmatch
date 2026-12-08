<section class="screen" id="s-login">
      <div class="pad-tight">
        <button class="navback" data-go="home">&#8592; Retour</button>
      </div>
      <div class="pad grow" style="padding-top:0">
        <p class="eyebrow">Ton compte</p>
        <h2 class="h2">Connexion</h2>
        <p class="sub" style="margin-bottom:20px">Retrouve ton profil et tes réponses avec ton email universitaire.</p>

        <div class="field">
          <label class="label" for="in-login-email">Email universitaire</label>
          <input class="input" id="in-login-email" type="email" placeholder="prenom.nom@etu.univ.fr" autocomplete="email" />
        </div>
        <div class="field">
          <label class="label" for="in-login-pass">Mot de passe</label>
          <input class="input" id="in-login-pass" type="password" placeholder="Ton mot de passe" autocomplete="current-password" />
        </div>

        <p class="form-error" id="login-error" hidden></p>

        <div class="spacer-8"></div>
        <button class="btn btn-primary btn-block" id="btn-login">Se connecter &#10084;</button>
        <p class="tiny center" style="margin-top:14px">Pas encore de compte ? <a href="#" data-go="signup">Créer mon profil</a></p>
      </div>
    </section>
