/* Spillsiden: viser spillet i en iframe, tittel og informasjon. */
(function () {
  "use strict";
  var S = window.Site;
  var params = new URLSearchParams(window.location.search);
  var id = params.get("id");
  var project = S.projects.find(function (p) { return p.id === id; });

  var frameWrap = document.getElementById("frame-wrap");
  var titleEl = document.getElementById("game-title");
  var infoEl = document.getElementById("game-info-text");
  var fullscreenBtn = document.getElementById("btn-fullscreen");
  var iframe = null;

  if (!project) {
    document.title = "Fant ikke spillet · Game Projects";
    titleEl.textContent = "Fant ikke spillet";
    showNotice("Dette spillet finnes ikke i lista. Gå tilbake til forsiden og velg et prosjekt.");
    fullscreenBtn.hidden = true;
    document.getElementById("game-info").hidden = true;
    return;
  }

  document.title = project.title + " · Game Projects";
  titleEl.textContent = project.title;
  document.getElementById("stage-inner").style.setProperty("--ratio", S.ratioNumber(project.aspectRatio));

  /* Informasjon om spillet */
  var info = project.info;
  var paragraphs = Array.isArray(info) ? info : (info ? [info] : ["Her kommer informasjon om spillet."]);
  paragraphs.forEach(function (text) { infoEl.appendChild(S.el("p", "", text)); });

  /* Godot-spill kan ikke kjøres når siden åpnes direkte fra disken (file://). */
  if (window.location.protocol === "file:") {
    showNotice("Spillet kan ikke kjøres når siden åpnes direkte fra disken. Start en lokal server i Portfolio-mappen (se README.md) og åpne siden derfra.");
    fullscreenBtn.hidden = true;
  } else {
    fetch(project.game, { method: "HEAD", cache: "no-store" })
      .then(function (res) { res.ok ? mountGame() : showMissing(); })
      .catch(mountGame);
  }

  function mountGame() {
    iframe = document.createElement("iframe");
    iframe.src = project.game;
    iframe.title = project.title;
    iframe.setAttribute("allow", "fullscreen; autoplay; gamepad; clipboard-read; clipboard-write");
    iframe.setAttribute("allowfullscreen", "");
    iframe.addEventListener("load", function () { iframe.focus(); });
    frameWrap.appendChild(iframe);
    /* Klikk i rammen gir spillet tastaturfokus. */
    frameWrap.addEventListener("pointerdown", function () { iframe.focus(); });
  }

  function showMissing() {
    showNotice("Spillfilene er ikke lagt inn ennå. Eksporter spillet fra Godot til mappen games/" + project.id + "/");
    fullscreenBtn.hidden = true;
  }

  function showNotice(text) {
    var notice = S.el("div", "frame-notice");
    notice.appendChild(S.el("p", "", text));
    frameWrap.appendChild(notice);
  }

  fullscreenBtn.addEventListener("click", function () {
    var target = iframe || frameWrap;
    var req = target.requestFullscreen || target.webkitRequestFullscreen;
    if (req) req.call(target);
    if (iframe) iframe.focus();
  });
})();
