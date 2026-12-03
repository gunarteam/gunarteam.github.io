(() => {
  const a = Arcade, {ctx:c,canvas} = a;
  const {width:W,height:H} = canvas;
  const id = document.body.dataset.game;
  const accent = document.body.style.getPropertyValue('--title-accent');
  const rand = (min,max) => min+Math.random()*(max-min);
  const limit = (x,min,max) => Math.max(min,Math.min(max,x));
  const pressed = key => a.pressed.has(key);
  const held = (first,second) => a.keys.has(first) || a.keys.has(second);
  const axis = (pos,neg,posAlt,negAlt) => Number(held(pos,posAlt))-Number(held(neg,negAlt));
  const horizontal = () => axis('ArrowRight','ArrowLeft','KeyD','KeyA');
  const vertical = () => axis('ArrowDown','ArrowUp','KeyS','KeyW');
  const distance = (x,y,item) => Math.hypot(x-item.x,y-item.y);
  const add = points => a.setScore(a.score+points);
  const caption = (message,y=407) => text(message,W/2,y,18,'#d7e3ed');
  function text(value,x,y,size,color) {
    c.fillStyle = color; c.font = '700 '+size+'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(value,x,y);
  }
  function circle(x,y,r,color) {
    c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  function box(x,y,w,h,color,r=8) {
    c.fillStyle = color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
  }
  function ring(x,y,r,color,weight=3) {
    c.strokeStyle = color; c.lineWidth = weight; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.stroke();
  }
  function scene() {
    const gradient = c.createLinearGradient(0,0,W,H);
    gradient.addColorStop(0,'#262038'); gradient.addColorStop(1,'#0c1826');
    c.fillStyle = gradient; c.fillRect(0,0,W,H);
    c.fillStyle = '#ffffff10';
    for (let x=24;x<W;x+=28) for (let y=24;y<H;y+=28) c.fillRect(x,y,1,1);
  }
  function burst(x,y) { a.fx.burst(x,y,accent,12); }
  function pointer(fn) {
    canvas.addEventListener('pointerdown', event => {
      if (a.state !== 'play') return;
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.width/W,rect.height/H);
      fn((event.clientX-rect.left-(rect.width-W*scale)/2)/scale,
        (event.clientY-rect.top-(rect.height-H*scale)/2)/scale);
    });
  }
  const games = {
    'basket-rain'() {
      let basket, fruit, time, spawn, caught, lives;
      return {
        reset() { basket = W/2; fruit = []; time = 0; spawn = .4; caught = 0; lives = 3; a.status('Mozgasd a kosarat. A fényes termést kapd el, a tüskés termést kerüld.'); },
        update(dt) {
          time += dt; basket = limit(basket+horizontal()*395*dt,46,W-46);
          spawn -= dt;
          if (spawn <= 0) {
            fruit.push({x:rand(34,W-34),y:-18,bad:Math.random()<.25});
            spawn = Math.max(.39,.92-time*.018);
          }
          for (const item of fruit) {
            item.y += (150+time*4)*dt;
            if (item.y < 336) continue;
            if (Math.abs(item.x-basket) < 52) {
              if (item.bad) { lives--; a.fx.impact(); }
              else { caught++; add(100); burst(item.x,item.y); }
            } else if (!item.bad) lives--;
            item.done = true;
            if (caught === 18) { a.end('Megtelt a kosár!'); break; }
            if (!lives) { a.end('Elfogyott a három esély.'); break; }
          }
          fruit = fruit.filter(item => !item.done);
        },
        draw() {
          for (const item of fruit) {
            circle(item.x,item.y,14,item.bad ? '#ad5273' : accent);
            text(item.bad ? '×' : '◆',item.x,item.y,18,'#241322');
          }
          box(basket-43,345,86,26,'#ba7458');
          box(basket-47,339,94,10,accent);
          caption(caught+' / 18 termés · '+lives+' esély');
        }
      };
    },
    'snow-gates'() {
      let player, gates, spawn, passed, misses, elapsed;
      return {
        reset() { player = W/2; gates = []; spawn = .25; passed = misses = elapsed = 0; a.status('A kék oszlopok közötti nyílásba kormányozd a szánkót.'); },
        update(dt) {
          elapsed += dt; player = limit(player+horizontal()*420*dt,24,W-24);
          spawn -= dt;
          if (spawn <= 0) { gates.push({home:rand(148,572),x:W/2,y:-10,phase:rand(0,6)}); spawn = 1.24; }
          const gap = Math.max(76,120-passed*3);
          for (const gate of gates) {
            gate.y += (195+elapsed*2.7)*dt;
            gate.x = gate.home+58*Math.sin(elapsed*1.65+gate.phase);
            if (!gate.done && gate.y >= 318) {
              gate.done = true;
              if (Math.abs(player-gate.x) <= gap/2-9) { passed++; add(120); burst(player,320); }
              else { misses++; a.fx.impact(); }
              if (misses === 3 || passed === 15) { a.end(passed === 15 ? 'Végigértél a szlalomon!' : 'Elfogyott a három esély.'); break; }
            }
          }
          gates = gates.filter(gate => gate.y < 385);
        },
        draw() {
          const gap = Math.max(76,120-passed*3);
          box(18,316,684,3,'#ffffff25',0);
          for (const {x,y} of gates) {
            box(18,y,x-gap/2-18,8,'#305268'); box(x+gap/2,y,702-x-gap/2,8,'#305268');
            circle(x-gap/2,y+4,8,accent); circle(x+gap/2,y+4,8,accent);
          }
          text('▲',player,321,30,'#fdf2d5');
          caption(passed+' / 15 kapu · '+(3-misses)+' esély');
        }
      };
    },
    'signal-tap'() {
      let phase, timer, reaction, records, feedback;
      function next() { phase = 'wait'; timer = rand(1.3,3.8); feedback = 'Várd meg a zöld jelzést!'; }
      function record(ms) {
        records.push(ms);
        if (ms !== null) add(Math.max(0,800-ms));
        if (records.length === 5) {
          const valid = records.filter(n => n !== null);
          const avg = valid.length ? Math.round(valid.reduce((s,n) => s+n,0)/valid.length) : null;
          a.end(avg === null ? 'Nem volt érvényes mérés.' : 'Átlag: '+avg+' ms · '+valid.length+'/5 mérés');
        } else {
          phase = 'result'; timer = 1.12;
          feedback = ms === null ? 'Érvénytelen kör' : ms+' ms';
        }
      }
      return {
        reset() { records = []; reaction = 0; next(); a.status('Öt mérés. A zöld jel után nyomd meg az Akció gombot vagy a Space billentyűt.'); },
        update(dt) {
          if (phase === 'result') { timer -= dt; if (timer <= 0) next(); return; }
          if (pressed('Space')) { record(phase === 'wait' ? null : Math.round(performance.now()-reaction)); return; }
          if (phase === 'wait') {
            timer -= dt;
            if (timer <= 0) { phase = 'go'; reaction = performance.now(); feedback = 'MOST!'; }
          } else if (performance.now()-reaction > 2500) record(null);
        },
        resume() { if (phase === 'go') next(); },
        draw() {
          const green = phase === 'go';
          circle(360,190,103,'#101722'); ring(360,190,104,'#496155');
          circle(360,190,75,green ? '#86eb9d' : phase === 'wait' ? '#b75267' : '#7790a3');
          text(green ? '!' : phase === 'wait' ? '…' : '·',360,190,60,'#19202d');
          caption(feedback,342); caption(records.length+' / 5 mérés');
        }
      };
    },
    'orbital-dock'() {
      let angle, ship, target, rounds, errors;
      const tau = Math.PI*2;
      const difference = (x,y) => Math.atan2(Math.sin(x-y),Math.cos(x-y));
      function retarget() { target = (target+rand(1.05,4.8))%tau; }
      return {
        reset() { angle = rounds = errors = target = 0; ship = -Math.PI/2; retarget(); a.status('Nyomd meg az Akció gombot, amikor a külső jel a gyűrű nyílásához ér.'); },
        update(dt) {
          angle += dt*(1.12+rounds*.16)*(rounds%2 ? -1 : 1);
          if (!pressed('Space')) return;
          if (Math.abs(difference(ship,angle+target)) < Math.max(.15,.43-rounds*.024)) {
            rounds++; add(150); burst(360,63); retarget();
          } else { errors++; a.fx.impact(); }
          if (rounds === 10 || errors === 4) a.end(rounds === 10 ? 'Dokkolási sorozat teljesítve!' : 'Elfogyott a négy esély.');
        },
        draw() {
          const gap = Math.max(.15,.43-rounds*.024), middle = angle+target;
          c.strokeStyle = '#8285c7'; c.lineWidth = 12; c.beginPath();
          c.arc(360,203,112,middle+gap,middle+tau-gap); c.stroke();
          circle(360+112*Math.cos(middle),203+112*Math.sin(middle),8,accent);
          text('▼',360,61,24,'#fcf1d0');
          text(rounds+' / 10',360,203,32,accent);
          caption((4-errors)+' esély');
        }
      };
    },
    'balloon-fair'() {
      let balloons, aim, life, spawn, hits, errors;
      function shot(x,y) {
        const target = balloons.find(item => distance(x,y,item)<item.r+5);
        if (!target || !target.star) {
          errors++; a.fx.impact();
          if (errors === 4) a.end('Elfogyott a négy esély.');
        } else {
          balloons = balloons.filter(item => item !== target);
          hits++; add(100); burst(x,y);
          if (hits === 16) a.end('Megvan mind a tizenhat csillag!');
        }
      }
      pointer(shot);
      return {
        reset() { balloons = []; aim = {x:360,y:220}; life = 42; spawn = .1; hits = errors = 0; a.status('Célozz a nyilakkal, és használd az Akció gombot. A csillagos lufikra közvetlenül is koppinthatsz.'); },
        update(dt) {
          life -= dt; spawn -= dt;
          aim.x = limit(aim.x+horizontal()*435*dt,10,W-10); aim.y = limit(aim.y+vertical()*435*dt,16,372);
          if (spawn <= 0) {
            spawn = .7;
            balloons.push({x:rand(39,681),y:390,r:rand(19,30),speed:rand(70,115),star:Math.random()>.23});
          }
          for (const item of balloons) item.y -= item.speed*dt;
          balloons = balloons.filter(item => item.y > -30);
          if (pressed('Space')) shot(aim.x,aim.y);
          if (life <= 0) a.end('Lejárt a vásár ideje.');
        },
        draw() {
          for (const {x,y,r,star} of balloons) {
            box(x-1,y+r,2,18,'#bbc7db',0);
            circle(x,y,r,star ? accent : '#6a819d');
            text(star ? '★' : '–',x,y,20,'#221b2c');
          }
          ring(aim.x,aim.y,16,'#fffada',2);
          box(aim.x-23,aim.y-1,46,2,'#fffada',0); box(aim.x-1,aim.y-23,2,46,'#fffada',0);
          caption(hits+' / 16 csillag · '+(4-errors)+' esély · '+Math.max(0,Math.ceil(life))+' mp');
        }
      };
    },
    'firefly-walk'() {
      let player, lantern, shadows, time, hits;
      function spawn() {
        let next;
        do { next = {x:rand(45,675),y:rand(50,340)}; } while (distance(player.x,player.y,next)<100);
        return next;
      }
      return {
        reset() {
          player = {x:360,y:356}; lantern = spawn(); time = hits = 0;
          shadows = [0,1,2,3].map(i => ({home:124+i*152,y:82+i*73,x:0,phase:rand(0,6)}));
          a.status('Gyűjtsd a fényeket, és kerüld el a sötét köröket.');
        },
        update(dt) {
          time += dt;
          player.x = limit(player.x+horizontal()*225*dt,15,705);
          player.y = limit(player.y+vertical()*225*dt,18,370);
          for (const shadow of shadows) {
            shadow.x = shadow.home+72*Math.sin(time*(1.2+hits*.07)+shadow.phase);
            if (distance(player.x,player.y,shadow) < 35) { a.fx.impact(); a.end('Egy árny elkapott.'); return; }
          }
          if (distance(player.x,player.y,lantern)<24) {
            hits++; add(150); burst(lantern.x,lantern.y);
            if (hits === 12) a.end('Megtelt a lámpás!');
            else lantern = spawn();
          }
        },
        draw() {
          for (const shadow of shadows) { circle(shadow.x,shadow.y,24,'#080c18'); ring(shadow.x,shadow.y,25,'#9581b3'); }
          circle(lantern.x,lantern.y,24,'#e5f67e28'); text('✦',lantern.x,lantern.y,28,'#fff79e');
          circle(player.x,player.y,12,accent); caption(hits+' / 12 fény');
        }
      };
    },
    'canal-ferry'() {
      const laneY = [352,289,226,163,100,37];
      let lane, player, rows, carried, lives, cooldown;
      function landing() { return rows[lane-1]?.rafts.find(raft => player > raft.x+5 && player < raft.x+raft.width-5); }
      function startBank() { lane = 0; player = 360; }
      function lose() {
        lives--; a.fx.impact(); startBank();
        if (!lives) a.end('Elfogyott a három esély.');
      }
      return {
        reset() {
          startBank(); carried = cooldown = 0; lives = 3;
          rows = laneY.slice(1,5).map((_,i) => ({
            speed:(72+i*19)*(i%2 ? -1 : 1),
            rafts:[0,1,2,3].map(j => ({x:j*210-i*32,width:132-i*9}))
          }));
          a.status('Fel és le: ugrás. Balra és jobbra: helyezkedés. Csak a tutajokra érkezz.');
        },
        update(dt) {
          const raft = landing();
          for (const [i,row] of rows.entries()) {
            const shift = row.speed*dt*(1+carried*.15);
            for (const item of row.rafts) {
              item.x += shift;
              if (item === raft && lane === i+1) player += shift;
              if (item.x > W+24) item.x -= 840;
              if (item.x+item.width < -24) item.x += 840;
            }
          }
          player = limit(player+horizontal()*190*dt,9,W-9);
          cooldown = Math.max(0,cooldown-dt);
          if (cooldown === 0 && vertical()) {
            lane = limit(lane-vertical(),0,5); cooldown = .24;
            if (lane === 5) {
              carried++; add(400); burst(player,37);
              if (carried === 3) { a.end('Három sikeres átkelés!'); return; }
              startBank();
            }
          }
          if (lane > 0 && !landing()) lose();
        },
        draw() {
          box(0,62,W,259,'#164051',0);
          box(0,10,W,52,'#465b59',0); box(0,321,W,61,'#465b59',0);
          for (const [i,row] of rows.entries()) for (const raft of row.rafts) {
            box(raft.x,laneY[i+1]-19,raft.width,38,'#9b795a');
            box(raft.x+8,laneY[i+1]-4,raft.width-16,3,'#d3a877');
          }
          circle(player,laneY[lane],12,'#fcf5dd'); ring(player,laneY[lane],12,accent);
          caption(carried+' / 3 átkelés · '+lives+' esély');
        }
      };
    },
    'wind-kite'() {
      let time, y, speed, safe;
      const band = () => 196+78*Math.sin(time*.66)+30*Math.sin(time*1.7);
      return {
        reset() { time = speed = safe = 0; y = 201; a.status('Tartsd nyomva az Akció gombot az emelkedéshez, engedd fel a süllyedéshez.'); },
        update(dt) {
          time += dt;
          speed = limit((speed+dt*(a.keys.has('Space') ? -460 : 370))*Math.pow(.53,dt),-205,205);
          y = limit(y+speed*dt,24,366);
          if (Math.abs(y-band()) <= 46) safe += dt;
          if (Math.floor(safe*10)*10 !== a.score) a.setScore(Math.floor(safe*10)*10);
          if (time >= 25) a.end(Math.floor(safe*10)/10+' mp a szélsávban');
        },
        draw() {
          box(28,band()-46,664,92,'#76518d5c');
          box(28,band()-47,664,2,accent,0); box(28,band()+46,664,2,accent,0);
          c.strokeStyle = '#f9d5ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(238,y+12); c.quadraticCurveTo(174,y+35,130,359); c.stroke();
          text('◆',238,y,42,accent); text('◆',238,y,30,'#ffe7f9');
          caption((Math.floor(safe*10)/10).toLocaleString('hu-HU')+' mp a sávban · '+Math.max(0,Math.ceil(25-time))+' mp hátra');
        }
      };
    },
    'echo-room'() {
      const pads = [[360,109,'↑','#9ae6ff'],[507,222,'→','#fff2a1'],[360,335,'↓','#f0a8cf'],[213,222,'←','#a9efb5']];
      const keys = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
      let order, mode, shown, timer, position, flash, flashTime;
      function intro() {
        order.push(Math.floor(Math.random()*4));
        shown = -1; timer = .75; mode = 'show'; position = 0; flash = -1;
      }
      function tap(i) {
        if (mode !== 'listen') return;
        flash = i; flashTime = .22; a.sound('move');
        if (order[position] !== i) { a.end('Eltértél a sorrendtől.'); return; }
        position++;
        if (position === order.length) {
          add(order.length*100);
          if (order.length === 8) a.end('Mind a nyolc sorozat sikerült!');
          else { mode = 'between'; timer = .73; }
        }
      }
      pointer((x,y) => {
        const i = pads.findIndex(([px,py]) => Math.hypot(px-x,py-y) < 47);
        if (i >= 0) tap(i);
      });
      return {
        reset() { order = []; flashTime = 0; intro(); a.status('Figyeld a felvillanásokat. Amikor te jössz, ismételd meg a sorrendet.'); },
        update(dt) {
          flashTime = Math.max(0,flashTime-dt);
          timer -= dt;
          if (mode === 'between' && timer <= 0) intro();
          if (mode === 'show' && timer <= 0) {
            shown++; timer = Math.max(.52,.8-order.length*.034);
            if (shown === order.length) { mode = 'listen'; flash = -1; }
            else { flash = order[shown]; flashTime = timer*.66; a.sound('move'); }
          }
          if (mode === 'listen') { const i = keys.findIndex(pressed); if (i >= 0) tap(i); }
        },
        draw() {
          for (const [i,[x,y,icon,color]] of pads.entries()) {
            const lit = i === flash && flashTime > 0;
            circle(x,y,46,lit ? color : '#24374b'); ring(x,y,45,color);
            text(icon,x,y,36,lit ? '#28314b' : color);
          }
          caption(order.length+'. kör · '+(mode === 'listen' ? 'Te jössz: '+position+' / '+order.length : mode === 'show' ? 'Figyelj!' : 'Sikerült!'));
        }
      };
    },
    'perfect-serve'() {
      let time, target, hits, errors, freeze, position, feedback;
      function pick() { target = rand(174,546); }
      return {
        reset() { time = hits = errors = freeze = 0; position = 360; feedback = ''; pick(); a.status('Nyomd meg az Akció gombot, amikor a jel a függőleges célsávban van.'); },
        update(dt) {
          if (freeze > 0) {
            freeze -= dt;
            if (freeze <= 0) { pick(); feedback = ''; }
            return;
          }
          time += dt*(2.15+hits*.22); position = 360+271*Math.sin(time);
          if (!pressed('Space')) return;
          const offset = Math.abs(position-target), width = Math.max(17,55-hits*4);
          if (offset <= width) {
            hits++; add(Math.round(100+150*(1-offset/width))); burst(position,219); feedback = 'Találat';
          } else { errors++; a.fx.impact(); feedback = 'Mellé'; }
          freeze = .47;
          if (hits === 10 || errors === 4) a.end(hits === 10 ? 'Tíz pontos találat!' : 'Elfogyott a négy esély.');
        },
        draw() {
          const width = Math.max(17,55-hits*4);
          box(68,163,584,112,'#152438');
          box(target-width,152,width*2,134,'#9f704d76'); box(target-1,152,2,134,accent,0);
          box(75,218,570,3,'#607285',0);
          circle(position,219,13,'#fff7dd'); ring(position,219,17,accent);
          caption(feedback,335);
          caption(hits+' / 10 találat · '+(4-errors)+' esély');
        }
      };
    }
  };
  const game = games[id]();
  a.mount({...game, draw() { scene(); game.draw(); }});
})();
