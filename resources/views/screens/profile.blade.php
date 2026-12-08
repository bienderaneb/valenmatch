<section class="screen" id="s-profile">
      <div class="pad-tight">
        <button class="navback" data-go="dashboard">&#8592; Retour</button>
      </div>
      <div class="pad grow" style="padding-top:0">
        <p class="eyebrow">Étape 2 sur 3</p>
        <h2 class="h2">Ton profil</h2>
        <p class="sub" style="margin-bottom:18px">Ces informations ne servent qu'au dévoilement. Ton canal principal est le seul visible, et seulement après un match confirmé.</p>

        <div class="field">
          <label class="label" for="pf-filiere">Filière</label>
          <select class="select" id="pf-filiere">
            <option value="">Choisir…</option>
            <option>L1 Droit</option><option>L2 Sociologie</option><option>L3 Informatique</option>
            <option>M1 Gestion</option><option>L2 Biologie</option><option>M2 Génie civil</option>
            <option>L3 Lettres</option><option>L1 Économie</option><option>M1 Comptabilité</option>
            <option>L3 Communication</option><option>M2 Mathématiques</option><option>L2 Psychologie</option>
          </select>
        </div>

        <div class="field">
          <label class="label">Tes coordonnées — au moins une</label>
          <div id="contact-rows" class="contact-rows"></div>
          <button class="btn btn-soft contact-add" id="btn-contact-add" type="button">+ Ajouter une coordonnée</button>
          <p class="tiny contact-note">Ajoute un autre canal uniquement si tu souhaites partager plusieurs coordonnées.</p>
        </div>

        <div class="field" id="canal-block">
          <label class="label">Canal principal — le seul révélé</label>
          <div class="chips" id="canal-chips"></div>
          <p class="tiny" style="margin:8px 2px 0">Tu pourras en changer jusqu'au <span data-date="answers-close"></span>.</p>
        </div>

        <div class="field">
          <label class="label">Photo — facultative, visible après match</label>
          <div class="row">
            <div class="avatar" id="pf-photo-preview">—</div>
            <div>
              <button class="btn btn-soft" id="btn-photo" style="padding:10px 14px;font-size:13px">Ajouter une photo</button>
              <p class="tiny" style="margin:6px 0 0">Elle n'apparaît qu'après le double oui.</p>
            </div>
          </div>
          <input type="file" id="pf-photo" accept="image/*" hidden />
        </div>

        <div class="field">
          <label class="label">Trois tags, pour donner envie</label>
          <div class="tags" id="tag-chips"></div>
        </div>

        <p class="form-error" id="profile-error" hidden></p>

        <div class="q-foot">
          <button class="btn btn-primary btn-block" id="btn-profile-save">Enregistrer mon profil</button>
        </div>
      </div>
    </section>
