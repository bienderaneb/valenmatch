/* ValenMatch — réglages de l'édition et du site. */
window.ValenConfig = Object.freeze({
  appName: "ValenMatch",
  campusName: "Ton campus",
  edition: 2027,
  apiUrl: "/api",
  profileTags: Object.freeze([
    "Musique", "Cinéma", "Séries", "Voyages", "Sport", "Lecture",
    "Cuisine", "Jeux vidéo", "Nature", "Danse", "Photographie", "Art"
  ]),
  timeZone: "Europe/Paris",
  dates: Object.freeze({
    reveal: "2027-02-14T18:00:00+01:00",
    answersClose: "2027-02-13T23:59:00+01:00",
    choicesClose: "2027-02-17T18:00:00+01:00",
    appClose: "2027-02-28T23:59:00+01:00",
    purge: "2027-03-15T00:00:00+01:00"
  }),
  demo: Object.freeze({
    poolSize: 42,
    seed: 20270214
  })
});
