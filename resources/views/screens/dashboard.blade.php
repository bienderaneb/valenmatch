<section class="screen" id="s-dashboard">
      <div class="topbar">
        <div class="brand"><span class="heart">&#10084;</span><span><span data-config="appName">ValenMatch</span><small data-config="campusName">Ton campus</small></span></div>
        <div class="dashboard-actions">
          <button class="btn btn-line dashboard-logout" id="btn-logout" type="button">Se déconnecter</button>
          <div class="avatar" id="dash-avatar" style="width:38px;height:38px;font-size:13px">SD</div>
        </div>
      </div>

      <div class="pad">
        <p class="eyebrow" id="dash-hello">Bonjour Sarah</p>
        <h2 class="h2" id="dash-title">Il te reste une étape</h2>

        <div class="alert-card" id="dash-alert">
          <span class="ico">&#9888;&#65039;</span>
          <div style="flex:1">
            <strong>Complète ton profil pour débloquer le test</strong>
            <p class="tiny" style="margin:2px 0 0">Sans coordonnées, un match confirmé ne sert à rien.</p>
            <ul class="checklist" id="dash-checklist"></ul>
            <div class="spacer-8"></div>
            <button class="btn btn-primary" style="padding:11px 16px;font-size:14px" data-go="profile">Compléter mon profil</button>
          </div>
        </div>

        <div id="dash-ready" hidden>
          <div class="card">
            <div class="row between">
              <div>
                <div class="h3">Ton profil est prêt</div>
                <p class="tiny" style="margin:4px 0 0">Canal principal : <strong id="dash-canal">—</strong></p>
              </div>
              <span style="font-size:22px">&#9989;</span>
            </div>
          </div>
          <div class="spacer-16"></div>
          <button class="btn btn-primary btn-block" data-go="test">Commencer le test &#10084;</button>
          <p class="tiny center" style="margin-top:12px">30 questions · environ 6 minutes · modifiable jusqu'au <span data-date="answers-close"></span>.</p>
        </div>

        <div class="spacer-16"></div>
        <div class="card-white">
          <p class="tiny" style="margin:0 0 8px"><strong style="color:var(--ink)">Comment ça se passe</strong></p>
          <div class="point"><span class="mark">1.</span> Tu réponds aux 30 questions.</div>
          <div class="point"><span class="mark">2.</span> La date prévue pour le dévoilement est le <span data-date="reveal"></span>.</div>
          <div class="point"><span class="mark">3.</span> Les résultats de compatibilité et le choix des contacts ne sont pas encore disponibles.</div>
        </div>

        <p class="tiny center" style="margin-top:18px">Ton profil et tes réponses sont enregistrés sur ValenMatch.</p>
      </div>
    </section>
