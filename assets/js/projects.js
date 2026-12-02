/*
  Listen over spillprosjekter.

  Slik legger du til et nytt spill:
  1. Eksporter spillet fra Godot til mappen  games/<id>/  (filen skal hete index.html).
  2. Legg til et nytt objekt i lista under, med samme id.
  3. (Valgfritt) Legg et bilde i assets/images/ og skriv filnavnet i "image".

  Feltene:
    id          – kort navn uten mellomrom, brukes i adressen og mappenavnet
    title       – tittelen som vises
    description – kort tekst på forsiden
    image       – sti til bilde (la stå tom "" for en stilren plassholder)
    game        – sti til spillets index.html
    aspectRatio – spillets sideforhold, f.eks. "16 / 9" eller "4 / 3"
    info        – lengre tekst på spillsiden. Bruk en liste for flere avsnitt.

  Rekkefølgen her er rekkefølgen på forsiden.
  Forsiden viser bare prosjekter der spillfilene faktisk finnes i games/<id>/.

  Mal for et nytt prosjekt (kopier inn i lista, husk komma mellom prosjektene):
  {
    id: "mitt-spill",
    title: "Mitt spill",
    description: "Kort beskrivelse.",
    image: "",
    game: "games/mitt-spill/index.html",
    aspectRatio: "16 / 9",
    info: ""
  }
*/
window.PROJECTS = [
  {
    id: "prosjekt-1",
    title: "StarForger",
    description: "En kort beskrivelse av spillet kommer her. To–tre setninger om hva spillet går ut på holder fint.",
    image: "assets/images/starforger.jpg",
    game: "games/prosjekt-1/index.html",
    aspectRatio: "16 / 9",
    info: ""
  },
  {
    id: "small-fellas",
    title: "Small Fellas",
    description: "An incredible game about a small fella finding his way through life.",
    image: "assets/images/small-fellas.jpg",
    game: "games/small-fellas/index.html",
    aspectRatio: "16 / 9",
    info: ""
  },
  {
    id: "robot-game",
    title: "Robot Game",
    description: "Description coming soon.",
    image: "assets/images/robot-game.jpg",
    game: "games/robot-game/index.html",
    aspectRatio: "16 / 9",
    info: ""
  },
  {
    id: "pokepath",
    title: "PokePath",
    description: "Description coming soon.",
    image: "assets/images/pokepath.jpg",
    game: "games/pokepath/index.html",
    aspectRatio: "16 / 9",
    info: ""
  }
];
