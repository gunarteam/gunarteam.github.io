/* Shared game loop, input, menus and session scores. */
window.Arcade = (() => {
  const $ = selector => document.querySelector(selector);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const overlay = $('#overlay'), panel = $('#panel'), scoreNode = $('#score'), status = $('#status');
  const pauseButton = $('#pause'), modeId = document.body.dataset.game;
  const keys = new Set(), pressed = new Set(), keyboardKeys = new Set(), padKeys = new Set();
  const captured = new Map(), tapKeys = new Set();
  const missions = {
    city:[810,'Teljesíts három fuvart'], breakout:[1800,'Gyűjts 1800 pontot'],
    runner:[1600,'Gyűjts 1600 pontot'], space:[2400,'Gyűjts 2400 pontot'],
    snake:[100,'Gyűjts 100 pontot'], tetris:[800,'Gyűjts 800 pontot'],
    rhythm:[6000,'Játssz össze 6000 pontot'], horror:[1400,'Menekülj ki három kulccsal']
  };
  const objective = missions[modeId];
  const recordKey = 'gg-personal-'+modeId;
  const formatter = new Intl.NumberFormat('hu-HU');
  let game, state = 'ready', score = 0, last = 0, elapsed = 0, mission = false;
  let previousRecord = 0, savedRecord = 0, displaySecond = -1;
  const escape = value => String(value).replace(/[&<>"']/g,c => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]
  ));
  const session = document.createElement('span');
  session.className = 'session-info';
  scoreNode.parentElement.append(session);

  function readRecord() {
    try { return Math.max(0,Number(localStorage.getItem(recordKey))||0); }
    catch { return 0; }
  }
  function updateSession(force = false) {
    const seconds = Math.floor(elapsed);
    if (!force && displaySecond === seconds) return;
    displaySecond = seconds;
    const timer = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    session.textContent = 'Rekord '+formatter.format(Math.max(savedRecord,score))+' · '+timer;
  }
  function saveRecord() {
    if (score <= savedRecord) return;
    savedRecord = score;
    try { localStorage.setItem(recordKey,String(Math.max(readRecord(),savedRecord))); } catch {}
  }
  function clearInput() {
    keys.clear(); pressed.clear(); keyboardKeys.clear(); padKeys.clear(); captured.clear(); tapKeys.clear();
  }
  function show(html, focus = false) {
    clearInput(); overlay.hidden = false; panel.innerHTML = html;
    if (focus) panel.querySelector('button.primary')?.focus({preventScroll:true});
  }
  function setPauseLabel() {
    pauseButton.disabled = state !== 'play' && state !== 'pause';
    const paused = state === 'pause';
    pauseButton.textContent = paused ? '▶' : 'Ⅱ';
    pauseButton.setAttribute('aria-label',paused ? 'Folytatás' : 'Szünet');
  }
  function ready(focus = false) {
    state = 'ready'; score = elapsed = 0; mission = false; savedRecord = readRecord();
    scoreNode.textContent = '0'; status.textContent = ''; updateSession(true); setPauseLabel();
    GGSound.setActive(false); GGFX.reset();
    const title = $('h1').textContent.replace(/\.$/,'');
    show(`<h2>${escape(title)}</h2><p>${escape($('.hint')?.textContent||'')}</p><div class="buttons"><button class="primary" id="start-game">Játék indítása</button>${objective ? '<button id="objective">Küldetés · '+objective[1]+'</button>' : ''}</div>`,focus);
    $('#start-game').onclick = () => { mission = false; start(); };
    if (objective) $('#objective').onclick = () => { mission = true; start(); };
  }
  function start() {
    clearInput(); GGSound.init(); GGSound.setActive(true,modeId,true); GGSound.play('start'); GGFX.reset();
    state = 'play'; score = elapsed = 0; previousRecord = savedRecord = Math.max(savedRecord,readRecord());
    scoreNode.textContent = '0'; status.textContent = ''; updateSession(true); setPauseLabel();
    overlay.hidden = true; game.reset(); canvas.focus({preventScroll:true});
  }
  function setScore(value) {
    const old = score;
    score = Math.max(0,Math.floor(value));
    if (score === old) return;
    scoreNode.textContent = formatter.format(score); updateSession(true);
    if (score > old && modeId !== 'rhythm' && modeId !== 'runner' && modeId !== 'wind-kite') GGSound.play('point');
  }
  function end(message) {
    if (state !== 'play') return;
    const missionWon = mission && score >= objective[0];
    const record = score > previousRecord;
    saveRecord();
    state = 'over'; setPauseLabel(); GGSound.setActive(false); GGSound.play(missionWon ? 'clear' : 'end');
    const heading = missionWon ? 'Küldetés teljesítve!' : message;
    show(`<h2>${escape(heading)}</h2><p>${formatter.format(score)} pont · ${record ? 'Új egyéni rekord' : 'Rekord: '+formatter.format(savedRecord)}</p><div class="buttons"><button id="menu-game">Főmenü</button><button class="primary" id="again">Új játék</button></div>`,true);
    $('#again').onclick = start; $('#menu-game').onclick = () => ready(true);
  }
  function resume() {
    state = 'play'; clearInput(); overlay.hidden = true; setPauseLabel();
    game.resume?.(); GGSound.setActive(true,modeId); canvas.focus({preventScroll:true});
  }
  function pause(focus = true) {
    if (state === 'pause') { resume(); return; }
    if (state !== 'play') return;
    state = 'pause'; setPauseLabel(); GGSound.setActive(false);
    show('<h2>Szünet</h2><div class="buttons"><button class="primary" id="resume">Folytatás</button><button id="restart">Újrakezdés</button><button id="pause-menu">Főmenü</button></div>',focus);
    $('#resume').onclick = resume;
    $('#restart').onclick = start;
    $('#pause-menu').onclick = () => ready(true);
  }
  const api = {
    canvas, ctx, keys, pressed, setScore, end, fx:GGFX, sound:GGSound.play,
    drawText(text,x,y,size=18,color='#fff') {
      ctx.fillStyle = color; ctx.font = `700 ${size}px system-ui`; ctx.fillText(text,x,y);
    },
    get state() { return state; },
    get score() { return score; },
    status(text) {
      const message = mission ? text+' · Küldetés: '+score+'/'+objective[0] : text;
      if (status.textContent !== message) status.textContent = message;
    },
    mount(rules) { game = rules; ready(); requestAnimationFrame(frame); }
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(t) {
    const dt = last ? Math.min(.05,(t-last)/1000) : 0;
    last = t;
    if (state === 'play') {
      elapsed += dt;
      game.update(dt);
      if (mission && state === 'play' && score >= objective[0]) end('Küldetés teljesítve!');
      GGFX.update(dt); updateSession(); pressed.clear();
      const taps = [...tapKeys]; tapKeys.clear(); taps.forEach(refresh);
    }
    if (state === 'ready') {
      const {width:w,height:h} = canvas;
      const glow = ctx.createRadialGradient(w/2,h/2,5,w/2,h/2,w*.65);
      glow.addColorStop(0,'#471628'); glow.addColorStop(1,'#08070d');
      ctx.fillStyle = glow; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = '#ff8ba533';
      for (let i=0;i<40;i++) ctx.fillRect((i*97+(reducedMotion ? 0 : t*.015))%w,(i*67)%h,2,2);
    } else {
      const shake = GGFX.shake;
      ctx.save();
      if (shake > .4) ctx.translate(Math.sin(t*.07)*shake,Math.cos(t*.09)*shake*.5);
      game.draw(); ctx.restore(); GGFX.draw(ctx,canvas.width,canvas.height);
    }
    requestAnimationFrame(frame);
  }
  function refresh(key) {
    const active = keyboardKeys.has(key) || padKeys.has(key) || tapKeys.has(key) || [...captured.values()].includes(key);
    if (active && !keys.has(key)) pressed.add(key);
    if (active) keys.add(key); else keys.delete(key);
  }
  const valid = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyX','KeyE','ShiftLeft','ShiftRight','KeyF','KeyJ','KeyK','KeyL','KeyC']);
  const inputSource = event => event.isTrusted ? keyboardKeys : padKeys;
  window.addEventListener('keydown',event => {
    if (event.code === 'Escape' && !event.repeat) { pause(); return; }
    if (!valid.has(event.code) || state !== 'play') return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement) return;
    event.preventDefault();
    if (event.repeat) return;
    inputSource(event).add(event.code); refresh(event.code);
  });
  window.addEventListener('keyup',event => {
    if (inputSource(event).delete(event.code) && pressed.has(event.code)) tapKeys.add(event.code);
    refresh(event.code);
  });
  window.addEventListener('blur',() => { clearInput(); if (state === 'play') pause(false); });
  document.addEventListener('visibilitychange',() => { if (document.hidden && state === 'play') pause(false); });
  for (const button of document.querySelectorAll('[data-key]')) {
    const key = button.dataset.key;
    button.addEventListener('pointerdown',event => {
      if (state !== 'play' || event.button !== 0) return;
      event.preventDefault(); button.setPointerCapture(event.pointerId);
      captured.set(event.pointerId,key); refresh(key);
    });
    for (const name of ['pointerup','pointercancel','lostpointercapture']) {
      button.addEventListener(name,event => {
        if (captured.delete(event.pointerId) && name === 'pointerup' && pressed.has(key)) tapKeys.add(key);
        refresh(key);
      });
    }
    button.addEventListener('click',event => {
      if (event.detail || state !== 'play') return;
      tapKeys.add(key); refresh(key);
    });
  }
  const sound = document.createElement('button');
  sound.id = 'sound'; sound.type = 'button'; sound.textContent = GGSound.muted ? '🔇' : '♪';
  sound.setAttribute('aria-label','Hang be- vagy kikapcsolása');
  sound.setAttribute('aria-pressed',String(!GGSound.muted));
  sound.onclick = () => {
    const muted = GGSound.toggle();
    sound.textContent = muted ? '🔇' : '♪'; sound.setAttribute('aria-pressed',String(!muted));
  };
  pauseButton.before(sound);
  const volume = document.createElement('input');
  volume.type = 'range'; volume.min = '0'; volume.max = '100'; volume.value = GGSound.volume*100;
  volume.title = 'Hangerő'; volume.setAttribute('aria-label','Hangerő'); volume.className = 'volume';
  volume.oninput = () => GGSound.setVolume(Number(volume.value)/100);
  sound.after(volume);
  pauseButton.onclick = () => pause();
  $('#full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $('#gameframe').requestFullscreen();
    } catch { api.status('A teljes képernyő nem elérhető.'); }
  };
  return api;
})();
