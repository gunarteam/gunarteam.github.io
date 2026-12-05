const menu = document.querySelector(".site-menu");
const summary = menu.querySelector("summary");
const menuLinks = Array.from(menu.querySelectorAll('a[href^="#"]'));
const views = new Map(Array.from(document.querySelectorAll(".page-view"), view => ["#" + view.id, view]));
const home = "#kezdolap";
const aliases = new Map([["#youtube","#videok"], ["#videok/youtube","#videok"], ["#tiktok","#videok/tiktok"]]);
let activeView;

function syncView(moveFocus = false) {
  if (location.hash === "#tartalom" && activeView) return;
  const hash = aliases.get(location.hash) || location.hash;
  const route = views.has(hash) || hash === "#videok/tiktok" ? hash : home;
  const section = views.get(route === "#videok/tiktok" ? "#videok" : route);
  const previous = activeView;
  activeView = route;

  for (const view of views.values()) view.hidden = view !== section;
  for (const link of menuLinks) {
    if (link.hash === route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.body.dataset.route = route;
  document.dispatchEvent(new CustomEvent("gunarroute", {detail: route}));
  if (moveFocus && previous !== route) {
    section.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:"instant"});
  }
}

menu.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  menu.open = false;
  if (link.hash === activeView) {
    event.preventDefault();
    views.get(activeView === "#videok/tiktok" ? "#videok" : activeView).focus();
    window.scrollTo({top:0, behavior:"instant"});
  }
});

document.addEventListener("click", event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    summary.focus();
  }
});

window.addEventListener("hashchange", () => syncView(true));
syncView();

function startHolidayPortrait() {
  const [first, second] = document.querySelectorAll(".holiday-portrait .holiday-slide");
  if (!first || !second) return;

  const images = [
    [first.getAttribute("src"), first.alt],
    ["assets/karacsony/01-akciofilm.webp", "Gamer Gúnár és a mikulássapkás gúnár egy havas tetőn, karácsonyi akciófilmes jelenetben."],
    ["assets/karacsony/02-fadiszites.webp", "Gamer Gúnár és a gúnár együtt díszítik a karácsonyfát."],
    ["assets/karacsony/03-ajandekbontas.webp", "A páros felnyit egy karácsonyi ajándékot."],
    ["assets/karacsony/04-hogolyo.webp", "Gamer Gúnár hógolyót formáz a tollas társa mellett."],
    ["assets/karacsony/05-karacsonyi-jatek.webp", "Gamer Gúnár kontrollerrel játszik a mikulássapkás gúnár mellett."],
    ["assets/karacsony/06-szanko.webp", "Gamer Gúnár és a gúnár együtt szánkóznak."],
    ["assets/karacsony/07-forro-kakao.webp", "A páros forró kakaó mellett ül egy havas ablaknál."],
    ["assets/karacsony/08-karacsonyi-vasar.webp", "Gamer Gúnár és a gúnár egy karácsonyi vásárban."],
    ["assets/karacsony/09-szobai-portre.webp", "Gamer Gúnár és a mikulássapkás gúnár egy kandallóval fűtött szobában."]
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = first;
  let next = second;
  let index = 0;
  let timer;
  let advancing = false;

  function schedule() {
    clearTimeout(timer);
    if (!document.hidden && document.body.dataset.route === home && !advancing) {
      timer = setTimeout(advance, 5200);
    }
  }

  async function advance() {
    advancing = true;
    index = (index + 1) % images.length;
    const [url, description] = images[index];
    next.src = url;
    try {
      await next.decode();
    } catch {
      advancing = false;
      schedule();
      return;
    }

    next.alt = description;
    next.classList.add("is-entering");
    const fade = next.animate?.(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: reducedMotion.matches ? 220 : 1000, easing: "ease-in-out", fill: "both" }
    );
    if (fade) await fade.finished.catch(() => {});

    visible.classList.remove("is-current");
    visible.setAttribute("aria-hidden", "true");
    next.classList.replace("is-entering", "is-current");
    next.removeAttribute("aria-hidden");
    fade?.cancel();
    [visible, next] = [next, visible];
    advancing = false;
    schedule();
  }

  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("gunarroute", schedule);
  schedule();
}

startHolidayPortrait();

const dialog = document.querySelector("#media-dialog");
const player = document.querySelector("#dialog-player");
const dialogNote = document.querySelector("#dialog-note");
const externalLink = document.querySelector("#dialog-external");
let opener;

function showMedia({name, url, kind, fallback}, trigger) {
  opener = trigger;
  player.replaceChildren();
  dialogNote.textContent = "";
  document.querySelector("#dialog-title").textContent = name;
  externalLink.textContent = kind === "trailer" ? "Előzetes keresése a YouTube-on" : "Megnyitás a YouTube-on";
  externalLink.href = fallback;
  if (kind === "trailer") {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", name);
    video.addEventListener("error", () => {
      if (!dialog.open || player.firstElementChild !== video) return;
      dialogNote.textContent = "Az előzetes itt nem tölthető be. A YouTube-keresés továbbra is elérhető.";
    });
    video.src = url;
    player.append(video);
  } else if (location.protocol === "https:" || location.protocol === "http:") {
    const frame = document.createElement("iframe");
    frame.title = name;
    frame.src = url;
    frame.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    player.append(frame);
  } else {
    dialogNote.textContent = "Helyi előnézetben a videó a YouTube-on nyitható meg.";
  }
  if (!dialog.open) dialog.showModal();
}

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  player.replaceChildren();
  if (opener?.getClientRects().length) opener.focus({preventScroll:true});
  opener = null;
});
document.addEventListener("gunarroute", () => {
  if (dialog.open) dialog.close();
});
