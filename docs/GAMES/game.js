(function () {
  "use strict";
  const { levels, create, renderer, step, results } = Vihar;
  const $ = id => document.getElementById(id);
  const screen = $("game");
  const overlay = $("overlay");
  const world = $("world");
  const draw = renderer(world);
  const primary = $("primary");
  const secondary = $("secondary");
  const pause = $("pause");
  const keyMap = {ArrowUp:"up", ArrowDown:"down", ArrowLeft:"left", ArrowRight:"right", KeyW:"up", KeyS:"down", KeyA:"left", KeyD:"right"};
  const keyboard = new Set();
  const pointers = new Map();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "gunar-viharjarat-1";
  const scores = readRecords();
  let muted = scores.muted;
  let audio;
  let master;
  let musicAt = 0;
  let musicStep = 0;
  let phase = "menu";
  let run = create(0);
  let dashQueued = false;
  let lastFrame;
  let remainder = 0;
  let eventUntil = 0;
  let padDash = false;
  let padPause = false;
  let repaint = true;
  let currentResult;
  let installPrompt;

  function readRecords() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const valid = value => value && Number.isFinite(value.time) &&
        Number.isInteger(value.medals) && value.medals >= 1 && value.medals <= 3 &&
        Number.isInteger(value.feathers) && value.feathers >= 0 && value.feathers <= 5 && value.time >= 0;
      return { muted: saved?.muted === true, records: levels.map((_, i) => valid(saved?.records?.[i]) ? saved.records[i] : null) };
    } catch {
      return { muted: false, records: levels.map(() => null) };
    }
  }

  function save() {
    scores.muted = muted;
    try { localStorage.setItem(storageKey, JSON.stringify(scores)); }
    catch { /* The game remains playable when browser storage is disabled. */ }
  }

  function audioOn() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (muted || !Context) return;
    if (!audio) {
      audio = new Context();
      master = audio.createGain();
      master.gain.value = .26;
      master.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  }

  function tone(pitch, duration, volume, type = "sine", delay = 0) {
    if (muted || !audio || audio.state !== "running") return;
    const voice = audio.createOscillator();
    const envelope = audio.createGain();
    const now = audio.currentTime + delay;
    voice.type = type;
    voice.frequency.value = pitch;
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.exponentialRampToValueAtTime(volume, now + .025);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
    voice.connect(envelope);
    envelope.connect(master);
    voice.start(now);
    voice.stop(now + duration + .05);
  }

  function setSound() {
    $("sound").setAttribute("aria-pressed", String(!muted));
    $("sound").textContent = muted ? "Hang ki" : "Hang be";
    if (audio) master.gain.setTargetAtTime(muted ? 0 : .26, audio.currentTime, .02);
  }

  function music() {
    if (run.time < musicAt) return;
    const notes = [[110, 164.81, 146.83, 130.81], [98, 146.83, 130.81, 110], [82.41, 123.47, 98, 110]][run.index];
    const note = notes[musicStep % notes.length];
    tone(note, 3.2, .078);
    tone(note * 2, 1.65, .025, "triangle", .4);
    musicStep += 1;
    musicAt = run.time + 2.4;
  }

  function notify(message, seconds = 2.8) {
    $("event").textContent = message;
    eventUntil = run.time + seconds;
  }

  function unlocked(index) {
    return index === 0 || Boolean(scores.records[index - 1]);
  }

  function nextLevel() {
    const unfinished = scores.records.findIndex((entry, index) => !entry && unlocked(index));
    return unfinished < 0 ? 0 : unfinished;
  }

  function clearInput() {
    keyboard.clear();
    pointers.clear();
    dashQueued = false;
    for (const button of $("touch").querySelectorAll(".held")) button.classList.remove("held");
  }

  const menuCard = {
    kicker: "Gúnár · Karácsonyi kiadás", title: "Viharjárat",
    note: "A hóviharban kialudt a világítótorony. Gyűjtsd össze a jelzőfényeket, és vezesd haza a csapatot karácsonyra.",
    primary: "Indulás", secondary: "Pályák"
  };

  function setPhase(next, moveFocus = true) {
    phase = next;
    screen.dataset.phase = next;
    overlay.dataset.mode = next;
    overlay.hidden = next === "playing";
    $("hud").hidden = !["playing", "paused", "won", "lost"].includes(next);
    $("touch").hidden = next !== "playing";
    pause.disabled = !["playing", "paused"].includes(next);
    pause.textContent = next === "paused" ? "Folytatás" : "Szünet";
    $("levels").hidden = next !== "levels";
    $("result").hidden = next !== "won";
    $("install").hidden = next !== "menu" || !installPrompt;
    clearInput();
    repaint = true;
    if (next === "playing") {
      if (moveFocus) pause.focus({preventScroll:true});
      return;
    }
    const cards = {
      menu: menuCard,
      levels: { kicker: "Viharjárat", title: "Pályaválasztás", note: "A vízi kapuk egymás után nyitják meg a pályákat.", primary: "Vissza" },
      paused: { kicker: run.level.name, title: "Szünet", note: "Gyűjtsd össze a hiányzó jelzőfényeket, majd repülj a kapuhoz.", primary: "Folytatás", secondary: "Pályák" },
      lost: { kicker: run.level.name, title: "Elült a szél", note: "Elfogyott az erőd. A mozgó vihargócokat széllökéssel szelheted át.", primary: "Újrapróbálom", secondary: "Pályák" },
      won: {
        kicker: run.level.name, title: run.index === levels.length - 1 ? "Újra ég a fény" : "A kapu megnyílt",
        note: run.index === levels.length - 1 ? "A világítótorony hazavezette a csapatot." : "Az összes jelzőfény a helyére került. Tovább a következő kapuhoz.",
        primary: run.index === levels.length - 1 ? "Újra ezen a pályán" : "Következő pálya", secondary: "Pályák"
      }
    };
    const content = cards[next];
    $("overlay-kicker").textContent = content.kicker;
    $("overlay-title").textContent = content.title;
    $("overlay-note").textContent = content.note;
    primary.textContent = content.primary;
    secondary.hidden = !content.secondary;
    if (content.secondary) secondary.textContent = content.secondary;
    if (next === "levels") renderLevels();
    if (next === "won") {
      $("result").textContent = `${currentResult.medals}/3 érem · ${currentResult.feathers}/5 toll · ${formatTime(currentResult.time, true)}`;
    }
    if (moveFocus) primary.focus({preventScroll:true});
  }

  function formatTime(seconds, precise) {
    const integer = Math.floor(seconds);
    const base = `${Math.floor(integer / 60)}:${String(integer % 60).padStart(2, "0")}`;
    return precise ? base + "," + Math.floor(seconds * 10 + .001) % 10 : base;
  }

  function renderLevels() {
    const list = $("levels");
    list.replaceChildren();
    for (const [i, level] of levels.entries()) {
      const button = document.createElement("button");
      const name = document.createElement("strong");
      const note = document.createElement("small");
      const record = scores.records[i];
      button.type = "button";
      button.disabled = !unlocked(i);
      name.textContent = level.name;
      note.textContent = record ? `${record.medals}/3 érem · ${formatTime(record.time, true)}` : button.disabled ? "Zárva" : "Játszható";
      button.append(name, note);
      button.addEventListener("click", () => start(i));
      list.append(button);
    }
  }

  function refreshHud() {
    $("stage-name").textContent = run.level.name;
    $("light-count").textContent = `${run.lights.size} / ${run.level.beacons.length}`;
    $("health-count").textContent = `${run.health} / 3`;
    $("energy").value = run.energy;
    $("timer").textContent = formatTime(run.time);
  }

  function start(index) {
    if (!unlocked(index)) return;
    audioOn();
    run = create(index);
    musicAt = 0;
    musicStep = 0;
    remainder = 0;
    refreshHud();
    setPhase("playing");
    notify(run.level.brief, 5);
  }

  function togglePause() {
    if (phase === "playing") setPhase("paused");
    else if (phase === "paused") setPhase("playing");
  }

  function complete() {
    currentResult = results(run);
    const previous = scores.records[run.index];
    if (!previous || currentResult.medals > previous.medals ||
        (currentResult.medals === previous.medals && currentResult.time < previous.time)) {
      scores.records[run.index] = currentResult;
      save();
    }
    setPhase("won");
  }

  function handleEvents() {
    for (const event of run.events) {
      if (event === "dash") tone(156, .22, .095, "triangle");
      if (event === "light") {
        tone(523.25, .48, .13);
        tone(783.99, .53, .075, "sine", .09);
        notify("Jelzőfény begyűjtve.", 1.5);
      }
      if (event === "bonus") tone(1046.5, .28, .092);
      if (event === "hit") {
        tone(73.42, .47, .24, "triangle");
        notify("A vihar eltalált. Keress nyugodtabb vizet.", 1.8);
      }
      if (event === "unlock") {
        [392, 523.25, 659.25, 783.99].forEach((note, i) => tone(note, 1.1, .085, "sine", i * .095));
        notify(run.level.surge ? "A világítótorony felizzott. Széllökéssel törj át a viharhullámon!" : "Nyitva a kapu. Repülj a térkép jobb szélére.", 5);
      }
      if (event === "finish") [440, 554.37, 659.25, 880].forEach((note, i) => tone(note, 1.15, .12, "sine", i * .12));
    }
  }

  function primaryAction() {
    if (phase === "menu") start(nextLevel());
    else if (phase === "levels") setPhase("menu");
    else if (phase === "paused") togglePause();
    else if (phase === "lost") start(run.index);
    else if (phase === "won") start(run.index === levels.length - 1 ? run.index : run.index + 1);
  }

  primary.addEventListener("click", primaryAction);
  secondary.addEventListener("click", () => setPhase("levels"));
  pause.addEventListener("click", togglePause);
  $("sound").addEventListener("click", () => {
    muted = !muted;
    audioOn();
    setSound();
    save();
  });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      installPrompt = event;
      $("install").hidden = phase !== "menu";
    });
    $("install").addEventListener("click", async () => {
      const prompt = installPrompt;
      installPrompt = null;
      $("install").hidden = true;
      if (prompt) await prompt.prompt();
    });
  }
  if (document.fullscreenEnabled) {
    $("fullscreen").hidden = false;
    $("fullscreen").addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await screen.requestFullscreen();
      } catch {
        if (phase === "playing") notify("A böngésző ebben az ablakban nem támogatja a teljes képernyőt.");
      }
    });
    document.addEventListener("fullscreenchange", () => {
      $("fullscreen").textContent = document.fullscreenElement ? "Kis ablak" : "Teljes kép";
    });
  }

  window.addEventListener("keydown", event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if ((event.code === "Escape" || event.code === "KeyP") && !event.repeat && ["playing","paused"].includes(phase)) {
      event.preventDefault();
      togglePause();
    }
    if (phase !== "playing") return;
    if (keyMap[event.code]) {
      event.preventDefault();
      keyboard.add(event.code);
    }
    if (event.code === "Space" && !event.repeat &&
        !(event.target instanceof Element && event.target.matches("a, button:not(#pause)"))) {
      event.preventDefault();
      dashQueued = true;
    }
  });
  window.addEventListener("keyup", event => {
    keyboard.delete(event.code);
    if (phase === "playing" && event.code === "Space" && event.target === pause) event.preventDefault();
  });
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && phase === "playing") setPhase("paused", false);
  });
  for (const button of $("touch").querySelectorAll("button")) {
    const stop = event => {
      pointers.delete(event.pointerId);
      button.classList.remove("held");
    };
    button.addEventListener("pointerdown", event => {
      if (phase !== "playing" || event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      button.classList.add("held");
      if (button.dataset.dir) pointers.set(event.pointerId, button.dataset.dir);
      else dashQueued = true;
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, stop);
  }

  function readInput() {
    const active = new Set([...Array.from(keyboard, code => keyMap[code]), ...pointers.values()]);
    let x = Number(active.has("right")) - Number(active.has("left"));
    let y = Number(active.has("down")) - Number(active.has("up"));
    const pad = Array.from(navigator.getGamepads?.() || []).find(Boolean);
    const pressed = button => Boolean(pad?.buttons[button]?.pressed);
    const pressedDash = pressed(0);
    const pressedPause = pressed(9);
    if (pressedPause && !padPause) {
      if (phase === "menu") start(nextLevel());
      else togglePause();
    }
    if (pad) {
      const [px = 0, py = 0] = pad.axes;
      if (Math.hypot(px, py) > .18 && !x && !y) [x, y] = [px, py];
    }
    if (phase === "playing" && pressedDash && !padDash) dashQueued = true;
    const input = { x, y, dash: dashQueued };
    padDash = pressedDash;
    padPause = pressedPause;
    return input;
  }

  function frame(now) {
    const elapsed = lastFrame === undefined ? 0 : Math.min(.09, (now - lastFrame) / 1000);
    lastFrame = now;
    const input = readInput();
    if (phase === "playing") {
      remainder += elapsed;
      while (remainder >= 1 / 120 && phase === "playing") {
        step(run, input, 1 / 120);
        dashQueued = false;
        input.dash = false;
        remainder -= 1 / 120;
        handleEvents();
        if (run.state === "won") complete();
        if (run.state === "lost") setPhase("lost");
      }
      if (run.time > eventUntil && $("event").textContent) $("event").textContent = "";
      refreshHud();
      music();
      repaint = true;
    }
    if (repaint) {
      draw(run, elapsed, phase === "playing", reduce.matches);
      repaint = false;
    }
    requestAnimationFrame(frame);
  }

  setSound();
  setPhase("menu", false);
  requestAnimationFrame(frame);
})();
