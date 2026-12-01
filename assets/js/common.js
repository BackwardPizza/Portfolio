/* Felles hjelpefunksjoner for forsiden og spillsiden. */
(function () {
  "use strict";

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Stilren plassholder når et prosjekt ikke har bilde ennå. */
  function placeholder(project) {
    var ph = el("div", "placeholder");
    ph.setAttribute("aria-hidden", "true");
    ph.appendChild(el("span", "placeholder-title", project.title));
    return ph;
  }

  /* Bilde hvis det finnes, ellers plassholder. Faller tilbake hvis bildet ikke lastes. */
  function media(project) {
    var wrap = el("div", "media");
    if (project.image) {
      var img = el("img");
      img.src = project.image;
      img.alt = project.title;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () {
        img.remove();
        wrap.appendChild(placeholder(project));
      });
      wrap.appendChild(img);
    } else {
      wrap.appendChild(placeholder(project));
    }
    return wrap;
  }

  function gameUrl(project) {
    return "game.html?id=" + encodeURIComponent(project.id);
  }

  /* "16 / 9" -> 1.777… */
  function ratioNumber(text) {
    var parts = String(text || "16 / 9").split("/");
    var w = parseFloat(parts[0]);
    var h = parseFloat(parts[1]);
    return w > 0 && h > 0 ? w / h : 16 / 9;
  }

  /* Myk inntoning når elementer scrolles inn i bildet. */
  function reveal(nodes) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) {
      n.classList.add("reveal");
      io.observe(n);
    });
  }

  window.Site = {
    el: el,
    media: media,
    gameUrl: gameUrl,
    ratioNumber: ratioNumber,
    reveal: reveal,
    projects: window.PROJECTS || []
  };
})();
