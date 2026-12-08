<section class="screen" id="s-login">
      <div class="pad-tight">
        <button class="navback" data-go="home">&#8592; Retour</button>
      </div>
      <div class="pad grow" style="padding-top:0">
        <p class="eyebrow">Ton compte</p>
        <h2 class="h2">Connexion</h2>
        <p class="sub" style="margin-bottom:20px">Retrouve ton profil et tes réponses avec ton email universitaire.</p>

        <form id="login-form" method="post" action="/api/login">
          @csrf
          <div class="field">
            <label class="label" for="in-login-email">Email universitaire</label>
            <input class="input" id="in-login-email" name="email" type="email" placeholder="prenom.nom@etu.univ.fr" autocomplete="email" maxlength="255" required />
          </div>
          <div class="field">
            <label class="label" for="in-login-pass">Mot de passe</label>
            <input class="input" id="in-login-pass" name="password" type="password" placeholder="Ton mot de passe" autocomplete="current-password" maxlength="128" required />
          </div>

          <p class="form-error" id="login-error" role="alert" hidden></p>

          <div class="spacer-8"></div>
          <button class="btn btn-primary btn-block" id="btn-login" type="submit">Se connecter &#10084;</button>
        </form>
        <p class="tiny center" style="margin-top:14px">Pas encore de compte ? <a href="#" data-go="signup">Créer mon profil</a></p>
      </div>
    </section>
