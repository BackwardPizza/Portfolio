/* Bygger lista over spillprosjekter på forsiden.
   Viser bare prosjekter der spillfilene finnes i games/<id>/. */
(function () {
  "use strict";
  var S = window.Site;
  var list = document.getElementById("project-list");
  var count = document.getElementById("project-count");

  /* Sjekker om spillets index.html finnes. Fra disk (file://) kan vi ikke sjekke, så da vises alt. */
  function hasGame(project) {
    if (window.location.protocol === "file:") return Promise.resolve(true);
    return fetch(project.game, { method: "HEAD", cache: "no-store" })
      .then(function (res) { return res.ok; })
      .catch(function () { return false; });
  }

  Promise.all(S.projects.map(hasGame)).then(function (results) {
    var projects = S.projects.filter(function (_, i) { return results[i]; });
    render(projects);
  });

  function render(projects) {
    count.textContent = String(projects.length).padStart(2, "0") +
      (projects.length === 1 ? " project" : " projects");

    var items = projects.map(function (p, i) {
      var item = S.el("li", "project");
      var url = S.gameUrl(p);

      var mediaLink = S.el("a", "project-media");
      mediaLink.href = url;
      mediaLink.tabIndex = -1;
      mediaLink.setAttribute("aria-hidden", "true");
      mediaLink.appendChild(S.media(p));

      var body = S.el("div", "project-body");
      body.appendChild(S.el("span", "project-index", String(i + 1).padStart(2, "0")));
      body.appendChild(S.el("h2", "project-title", p.title));
      body.appendChild(S.el("p", "project-desc", p.description || ""));

      var play = S.el("a", "btn-play");
      play.href = url;
      play.setAttribute("aria-label", "Play " + p.title);
      play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg><span>Play</span>';
      body.appendChild(play);

      item.appendChild(mediaLink);
      item.appendChild(body);
      list.appendChild(item);
      return item;
    });

    S.reveal(items);
  }
})();
