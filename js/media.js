(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const channel = "UC57k31GFhD3FlmSeSGmWyzw";
  const playlist = "UU" + channel.slice(2);
  const youtube = "https://www.youtube.com";
  const tiktok = "https://www.tiktok.com/@gamergunar";
  const nocookie = "https://www.youtube-nocookie.com/embed/";
  const feed = "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel;
  const reader = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(feed);
  const liveFeed = "https://raw.githubusercontent.com/gunarteam/gunarteam.github.io/live-status/live-status.json";
  const grid = $("video-grid");
  const status = $("feed-status");
  let latest = 0;
  let pending = false;
  let liveChecked = 0;
  let tiktokPending = false;
  const displayDate = new Intl.DateTimeFormat("hu-HU", {dateStyle:"medium"});

  function getId(link) {
    try {
      const url = new URL(link);
      if (["www.youtube.com", "youtube.com", "youtu.be"].includes(url.hostname)) {
        return url.searchParams.get("v") || url.pathname.split("/").pop();
      }
    } catch { /* Invalid feed items are ignored. */ }
    return "";
  }

  function make(name, className, value) {
    const node = document.createElement(name);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function thumbnail(video, open) {
    const thumb = make("button", "media-thumb");
    const img = make("img");
    thumb.type = "button";
    thumb.setAttribute("aria-label", "Lejátszás: " + video.title);
    img.src = "https://i.ytimg.com/vi/" + video.id + "/hqdefault.jpg";
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    const triangle = make("span", "", "▶");
    triangle.setAttribute("aria-hidden", "true");
    thumb.append(img, triangle);
    thumb.addEventListener("click", () => open(thumb));
    return thumb;
  }

  function render(items) {
    grid.replaceChildren();
    const ids = new Set();
    for (const video of items) {
      if (!/^[\w-]{11}$/.test(video.id) || !video.title || ids.has(video.id)) continue;
      ids.add(video.id);
      const card = make("article", "media-card");
      const details = make("div", "media-body");
      const fallback = youtube + "/watch?v=" + video.id;
      const title = make("h4");
      const link = make("a", "", video.title);
      link.href = fallback;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      title.append(link);
      details.append(title);
      const date = new Date(String(video.date).replace(" ", "T") + (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(video.date) ? "Z" : ""));
      if (Number.isFinite(date.getTime())) {
        const time = make("time", "", displayDate.format(date));
        time.dateTime = date.toISOString();
        details.append(time);
      }
      card.append(thumbnail(video, button => showMedia({name:video.title, url:nocookie + video.id + "?autoplay=1&rel=0", kind:"youtube", fallback}, button)), details);
      grid.append(card);
      if (ids.size >= 6) break;
    }
    return ids.size;
  }

  async function refresh(force = false) {
    if (pending || (!force && Date.now() - latest < 5 * 60 * 1000)) return;
    pending = true;
    $("refresh-videos").disabled = true;
    if (!grid.children.length) render(videoSnapshot);
    grid.setAttribute("aria-busy","true");
    status.textContent = "Friss feltöltések keresése…";
    try {
      const response = await fetch(reader, {signal: AbortSignal.timeout(8500)});
      if (!response.ok) throw Error("Videóhírcsatorna");
      const payload = await response.json();
      const items = (payload.items || []).map(item => ({id:getId(item.link),title:item.title,date:item.pubDate}))
        .filter(item => /^[\w-]{11}$/.test(item.id) && typeof item.title === "string" && item.title.trim());
      if (!items.length) throw Error("Üres videóhírcsatorna");
      render(items);
      status.textContent = "A YouTube-hírcsatorna legutóbbi feltöltései.";
      latest = Date.now();
    } catch {
      status.textContent = "A friss lista most nem érhető el. A legutóbb mentett feltöltések láthatók.";
    } finally {
      pending = false;
      $("refresh-videos").disabled = false;
      grid.removeAttribute("aria-busy");
    }
  }

  function loadTikTok() {
    if (tiktokPending) return;
    const trigger = $("tiktok-load");
    const host = $("tiktok-embed");
    const note = $("tiktok-status");
    tiktokPending = true;
    trigger.disabled = true;
    note.textContent = "TikTok-klipek betöltése…";
    const quote = make("blockquote", "tiktok-embed");
    quote.cite = tiktok;
    quote.dataset.uniqueId = "gamergunar";
    quote.dataset.embedType = "creator";
    quote.dataset.embedFrom = "oembed";
    const section = make("section");
    const link = make("a", "", "@gamergunar");
    link.href = tiktok;
    section.append(link);
    quote.append(section);
    host.replaceChildren(quote);
    const script = make("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    const observe = new MutationObserver(() => {
      if (!host.querySelector("iframe")) return;
      observe.disconnect();
      clearTimeout(timer);
      note.textContent = "";
      trigger.hidden = true;
    });
    const retry = () => {
      observe.disconnect();
      clearTimeout(timer);
      script.remove();
      tiktokPending = false;
      trigger.disabled = false;
      trigger.textContent = "Újrapróbálás";
      note.textContent = "A beágyazás nem töltődött be. A klipek a TikTok-profilon érhetők el.";
    };
    const timer = setTimeout(retry, 9500);
    observe.observe(host, {childList:true,subtree:true});
    script.addEventListener("error", retry, {once:true});
    document.body.append(script);
  }

  async function liveStatus() {
    if (Date.now() - liveChecked < 60000) return;
    liveChecked = Date.now();
    const label = $("live-status");
    try {
      const response = await fetch(liveFeed, {cache:"no-store",signal:AbortSignal.timeout(6000)});
      if (!response.ok) throw Error("Élő állapot");
      const data = await response.json();
      const stamp = Date.parse(data.checked_at || data.updated_at || data.timestamp || "");
      const age = Date.now() - stamp;
      const known = typeof data.live === "boolean" ? data.live : data.is_live;
      if (!Number.isFinite(age) || age < -60000 || age > 10 * 60000 || typeof known !== "boolean") throw Error("Ismeretlen állapot");
      label.textContent = known ? "Gamer Gúnár élőben van a TikTokon." : "Jelenleg nincs élő adás a TikTokon.";
    } catch {
      label.textContent = "Az élő állapot nem ellenőrizhető. Nézd meg közvetlenül a TikTokon.";
    }
  }

  function sync(route) {
    const short = route === "#videok/tiktok";
    $("youtube-content").hidden = short;
    $("tiktok-content").hidden = !short;
    $("tab-youtube").toggleAttribute("aria-current", !short);
    $("tab-tiktok").toggleAttribute("aria-current", short);
    if (short) $("tab-tiktok").setAttribute("aria-current","true");
    else $("tab-youtube").setAttribute("aria-current","true");
    if (route === "#videok") refresh();
    if (route === "#kozosseg") liveStatus();
  }

  $("uploads").addEventListener("click", event => showMedia({
    name: "YouTube-feltöltések", kind: "youtube",
    url: nocookie + "videoseries?list=" + playlist,
    fallback: youtube + "/playlist?list=" + playlist
  }, event.currentTarget));
  $("refresh-videos").addEventListener("click", () => refresh(true));
  $("tiktok-load").addEventListener("click", loadTikTok);
  document.addEventListener("gunarroute", event => sync(event.detail));
  sync(document.body.dataset.route);
})();
