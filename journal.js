(function () {
  "use strict";
  const grid = document.getElementById("journal-grid");
  const counter = document.getElementById("journal-count");
  const filters = Array.from(document.querySelectorAll("[data-filter]"));
  const labels = { playing: "Folyamatban", next: "Tervben", done: "Kijátszva" };
  const channelSearch = "https://www.youtube.com/channel/UC57k31GFhD3FlmSeSGmWyzw/search?query=";
  const trailerSearch = "https://www.youtube.com/results?search_query=";

  function make(name, className, value) {
    const node = document.createElement(name);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function link(label, className, url) {
    const anchor = make("a", className, label);
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    return anchor;
  }

  const cards = journal.map(game => {
    const card = make("article", "journal-card");
    card.dataset.state = game.status;
    const cover = make("div", "journal-cover");
    cover.setAttribute("aria-hidden", "true");
    cover.append(make("span", "", game.title));
    if (game.cover) {
      const img = make("img");
      img.src = game.cover;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => img.remove());
      cover.append(img);
    }

    const body = make("div", "journal-body");
    const state = make("span", "journal-state " + game.status, labels[game.status]);
    const actions = make("div", "card-actions");
    const fallback = trailerSearch + encodeURIComponent(game.title + " official trailer");
    if (game.trailer) {
      const preview = make("button", "button line", "Előzetes");
      preview.type = "button";
      preview.setAttribute("aria-haspopup", "dialog");
      preview.addEventListener("click", () => showMedia({
        name: game.title, url: "videok/" + game.trailer, kind: "trailer", fallback
      }, preview));
      actions.append(preview);
    } else {
      actions.append(link("Előzetes keresése", "button line", fallback));
    }
    if (game.status !== "next") actions.append(link("Csatornavideók", "text-link", channelSearch + encodeURIComponent(game.title)));
    body.append(state, make("h3", "", game.title), make("p", "", game.genre), actions);
    card.append(cover, body);
    return card;
  });

  function apply(filter) {
    let visible = 0;
    for (const card of cards) {
      card.hidden = filter !== "all" && filter !== card.dataset.state;
      if (!card.hidden) visible += 1;
    }
    for (const button of filters) button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    counter.textContent = visible + " játék";
  }

  grid.append(...cards);
  for (const button of filters) button.addEventListener("click", () => apply(button.dataset.filter));
  apply("all");
})();
