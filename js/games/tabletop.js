(() => {
  const a = Arcade, b = Board;
  const id = document.body.dataset.game;
  const accent = document.body.style.getPropertyValue('--title-accent');
  const title = document.querySelector('h1').textContent.replace(/\.$/, '');
  const range = n => Array.from({length:n}, (_, i) => i);
  const center = (value, color = accent, size = 27) =>
    b.label(value, 26, 26, color, 'bold '+size+'px system-ui');
  const win = (points, message) => { a.setScore(points); a.end(message); };
  const factories = {
    'pair-garden'() {
      const icons = ['✿','☀','◆','✦','♣','♥','▲','☾'];
      let cards, solved, first, second, wait, turns;
      return {
        cols:4, rows:4,
        reset() {
          cards = b.shuffle([...icons,...icons]); solved = new Set();
          first = second = -1; wait = turns = 0;
          a.status('Fordíts fel két lapot. Nyolc párt keresel.');
        },
        act(x,y) {
          const i = y*4+x;
          if (solved.has(i) || i === first || wait) return;
          if (first < 0) { first = i; return; }
          turns++;
          if (cards[first] === cards[i]) {
            solved.add(i); solved.add(first); first = -1;
            a.setScore(solved.size*50);
            if (solved.size === 16) win(800+Math.max(0,40-turns)*10,'Megvan mind a nyolc pár!');
          } else { second = i; wait = .8; }
        },
        tick(dt) { if (wait && (wait = Math.max(0,wait-dt)) === 0) first = second = -1; },
        cell(x,y) {
          const i = y*4+x, open = solved.has(i) || i === first || i === second;
          center(open ? cards[i] : '·', solved.has(i) ? '#94eebd' : open ? accent : '#8794a2');
        },
        footer:() => turns+' próbálkozás · '+solved.size/2+' / 8 pár'
      };
    },
    'stone-trio'() {
      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      let slots, wait, line;
      function place(i, side) {
        slots[i] = side;
        line = lines.find(row => row.every(k => slots[k] === side));
        if (line && side === 1) win(1000,'Kiraktad a kőhármast!');
        else if (line) a.end('A gép rakott ki hármast.');
        else if (slots.every(Boolean)) win(300,'Döntetlen!');
      }
      function threat(i, side) {
        return lines.some(row => row.includes(i) && row.filter(position => slots[position] === side).length === 2);
      }
      return {
        cols:3, rows:3,
        reset() { slots = Array(9).fill(0); wait = 0; line = null; a.status('Az arany jel a tiéd. Egy sor, oszlop vagy átló megnyeri a játszmát.'); },
        act(x,y) {
          const i = y*3+x;
          if (wait || slots[i]) return;
          place(i,1);
          if (a.state === 'play') wait = .45;
        },
        tick(dt) {
          if (!wait || (wait = Math.max(0,wait-dt)) > 0) return;
          const free = [4,...b.shuffle([0,2,6,8]),...b.shuffle([1,3,5,7])].filter(i => !slots[i]);
          place(free.find(i => threat(i,2)) ?? free.find(i => threat(i,1)) ?? free[0],2);
        },
        cell(x,y) {
          const i = y*3+x;
          if (line?.includes(i)) b.tile(2,2,48,48,5,'#3f574c');
          if (slots[i]) center(slots[i] === 1 ? '◆' : '○',slots[i] === 1 ? accent : '#b9afff');
        },
        footer:() => wait ? 'A gép gondolkodik…' : 'Az arany jel következik'
      };
    },
    'crown-court'() {
      let crowns;
      const attacked = (x,y) => crowns.some(([cx,cy]) => x === cx || y === cy || Math.abs(x-cx) === Math.abs(y-cy));
      function remove(x,y) { crowns = crowns.filter(([cx,cy]) => x !== cx || y !== cy); }
      return {
        cols:5, rows:5,
        reset() { crowns = []; a.status('Egy korona a teljes sorát, oszlopát és mindkét átlóját támadja.'); },
        act(x,y) {
          if (crowns.some(([cx,cy]) => x === cx && y === cy)) { remove(x,y); return; }
          if (attacked(x,y)) { a.status('Ez a mező támadás alatt áll.'); return; }
          crowns.push([x,y]); a.status('A ponttal jelölt mezők támadás alatt állnak.');
          if (crowns.length === 5) win(1000,'Mind az öt korona biztonságban van!');
        },
        extra:remove,
        cell(x,y) {
          if (crowns.some(([cx,cy]) => x === cx && y === cy)) center('♛');
          else if (attacked(x,y)) center('·','#bba8a1',23);
        },
        footer:() => crowns.length+' / 5 korona · koppints a koronára a visszavételhez'
      };
    },
    'night-knight'() {
      let px, py, beacons, moves;
      const valid = (x,y) => Math.abs((x-px)*(y-py)) === 2;
      return {
        cols:6, rows:6,
        reset() {
          px = py = moves = 0;
          beacons = new Set(b.shuffle(range(35).map(i => i+1)).slice(0,8));
          a.status('Két mező az egyik irányba, egy a másikba. A gyűrűk mutatják az ugrásokat.');
        },
        act(x,y) {
          if (!valid(x,y)) return;
          px = x; py = y; moves++;
          if (beacons.delete(y*6+x)) a.setScore((8-beacons.size)*100);
          if (!beacons.size) win(800+Math.max(0,40-moves)*10,'Mind a nyolc lámpás ég!');
        },
        cell(x,y) {
          if (valid(x,y)) b.circle(26,26,18,'#394e64');
          if (beacons.has(y*6+x)) center('✦','#ffe387',21);
          if (px === x && py === y) center('♞');
        },
        footer:() => (8-beacons.size)+' / 8 lámpás · '+moves+' ugrás'
      };
    },
    'last-pebble'() {
      let stones, chosen, history;
      const usable = i => i%7 >= 2 && i%7 <= 4 || i >= 14 && i < 35;
      function middle(from,to) {
        if (from < 0 || !usable(to) || stones.has(to)) return -1;
        const dx = Math.abs(from%7-to%7), dy = Math.abs(Math.floor(from/7)-Math.floor(to/7));
        const mid = (from+to)/2;
        return (dx === 2 && !dy || dy === 2 && !dx) && stones.has(mid) ? mid : -1;
      }
      return {
        cols:7, rows:7,
        reset() { stones = new Set(range(49).filter(i => usable(i) && i !== 24)); chosen = -1; history = []; a.status('Válassz egy kavicsot, majd ugorj át egy másik fölött egy üres mezőre.'); },
        act(x,y) {
          const to = y*7+x;
          if (stones.has(to)) { chosen = to; return; }
          const mid = middle(chosen,to);
          if (mid < 0) return;
          history.push([...stones]); stones.delete(chosen); stones.delete(mid); stones.add(to); chosen = -1;
          a.setScore(history.length*25);
          if (stones.size === 1) win(1000,'Az utolsó kavics!');
          else if (![...stones].some(from => range(49).some(to => middle(from,to) >= 0))) a.status('Elfogytak az ugrások. Vond vissza az utolsó lépést az X gombbal.');
        },
        extra() {
          if (!history.length) return;
          stones = new Set(history.pop()); chosen = -1; a.setScore(history.length*25);
          a.status('Visszavontad az utolsó ugrást.');
        },
        cell(x,y) {
          const i = y*7+x;
          if (!usable(i)) b.tile(0,0,52,52,0,'#121422');
          else if (stones.has(i)) b.circle(26,26,17,chosen === i ? '#fff1aa' : accent);
          else if (middle(chosen,i) >= 0) b.circle(26,26,7,'#f1e5ab');
        },
        footer:() => stones.size+' kavics maradt · X: visszavonás'
      };
    },
    'harbor-code'() {
      let secret, guesses, input;
      return {
        cols:6, rows:9,
        reset() {
          secret = range(4).map(() => 1+Math.floor(Math.random()*5));
          guesses = []; input = [1,1,1,1];
          a.status('1–5, ismétlés lehet. Az első jelző a helyes helyeket, a második a rossz helyen álló találatokat számolja.');
        },
        act(x,y) {
          if (y === guesses.length && x < 4) input[x] = input[x]%5+1;
          if (y === guesses.length && x >= 4) this.extra();
        },
        extra() {
          const exact = secret.filter((n,i) => n === input[i]).length;
          const all = range(5).reduce((sum,i) => sum + Math.min(secret.filter(n => n === i+1).length,input.filter(n => n === i+1).length),0);
          guesses.push([...input,exact,all-exact]);
          if (exact === 4) win(1300-guesses.length*100,'Kinyílt a kikötői kapu!');
          else if (guesses.length === 9) a.end('A kód: '+secret.join(' '));
          else a.status('Szerkeszd a következő sort. X: ellenőrzés.');
        },
        cell(x,y) {
          if (guesses[y]) center(guesses[y][x],x === 4 ? '#9aebad' : x === 5 ? '#ffd486' : '#f1f3fc',22);
          else if (y === guesses.length) center(x < 4 ? input[x] : x === 4 ? '✓' : '',accent,22);
        },
        footer:() => 'Próba: '+guesses.length+' / 9 · jobb oldalt: helyén / más helyen'
      };
    },
    'tile-drift'() {
      let tiles, empty, moves;
      const adjacent = (a,b) => Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4)) === 1;
      function slide(i) { [tiles[i],tiles[empty]] = [tiles[empty],tiles[i]]; empty = i; }
      const sorted = () => tiles.every((n,i) => n === (i+1)%16);
      return {
        cols:4, rows:4,
        reset() {
          tiles = range(16).map(i => (i+1)%16); empty = 15; moves = 0;
          do {
            let previous = -1;
            for (let k=0;k<26;k++) {
              const next = b.shuffle(range(16).filter(i => i !== previous && adjacent(i,empty)))[0];
              previous = empty; slide(next);
            }
          } while (sorted());
          a.status('Csak az üres hely melletti lapka mozgatható. A 15 után marad az üres mező.');
        },
        act(x,y) {
          const i = y*4+x;
          if (!adjacent(i,empty)) return;
          slide(i); moves++;
          if (sorted()) win(Math.max(100,1600-moves*10),'Helyére került az összes lapka!');
        },
        cell(x,y) {
          const i = y*4+x;
          if (tiles[i]) {
            b.tile(3,3,46,46,5,tiles[i] === i+1 ? '#385551' : '#594457');
            center(tiles[i],tiles[i] === i+1 ? '#b9ffdb' : '#fff1df');
          }
        },
        footer:() => moves+' csúsztatás'
      };
    },
    'pixel-garden'() {
      const pictures = [
        ['00100','01110','11111','01110','00100'],
        ['01010','11111','11111','01110','00100'],
        ['00100','01110','00100','01110','11111'],
        ['11111','10001','10101','10001','11111']
      ];
      const groups = line => line.join('').match(/1+/g)?.map(run => run.length).join(' ') || '0';
      let goal, cells;
      return {
        cols:6, rows:6,
        reset() {
          goal = pictures[Math.floor(Math.random()*pictures.length)].map(row => [...row].map(Number));
          cells = range(5).map(() => Array(5).fill(0));
          a.status('A számok az egymás melletti kitöltött mezők csoportjait jelzik. A csoportok között maradjon rés.');
        },
        act(x,y) {
          if (!x || !y) return;
          cells[y-1][x-1] = Number(cells[y-1][x-1] !== 1);
          const correct = range(5).every(i => groups(cells[i].map(Number).map(n => n === 1 ? 1 : 0)) === groups(goal[i])
            && groups(cells.map(row => Number(row[i] === 1))) === groups(goal.map(row => row[i])));
          if (correct) win(1000,'Előbújt a kép!');
        },
        extra(x,y) { if (x && y) cells[y-1][x-1] = cells[y-1][x-1] === -1 ? 0 : -1; },
        cell(x,y) {
          if (!x || !y) {
            b.tile(2,2,48,48,5,'#172337');
            if (x) center(groups(goal.map(row => row[x-1])),'#fff0c8',16);
            if (y) center(groups(goal[y-1]),'#fff0c8',16);
          } else if (cells[y-1][x-1] === 1) b.tile(4,4,44,44,5,accent);
          else if (cells[y-1][x-1] === -1) center('×','#aab4c2',19);
        },
        footer:() => 'Space: kitöltés · X: üresnek jelölés'
      };
    },
    'maze-post'() {
      const side = 8, end = side*side-1;
      let walls, current, mail, carrying, moves;
      function walk(dir) {
        if (!walls[current][dir]) return;
        const [dx,dy] = b.directions[dir]; current += dx+dy*side; moves++;
        if (current === mail && !carrying) { carrying = true; a.setScore(250); a.status('A levél nálad van. Irány a zöld kijárat!'); }
        if (current === end && carrying) win(Math.max(300,1300-moves*5),'Kézbesítve!');
      }
      return {
        cols:side, rows:side,
        reset() {
          walls = range(side*side).map(() => [false,false,false,false]);
          const visited = new Set([0]);
          function carve(i) {
            for (const dir of b.shuffle([0,1,2,3])) {
              const [dx,dy] = b.directions[dir], x = i%side+dx, y = Math.floor(i/side)+dy, k = y*side+x;
              if (!b.inside(x,y) || visited.has(k)) continue;
              visited.add(k); walls[i][dir] = walls[k][(dir+2)%4] = true; carve(k);
            }
          }
          carve(0); current = moves = 0; carrying = false;
          mail = 12+Math.floor(Math.random()*40);
          a.status('Vedd fel a levelet, majd vidd a zöld kijárathoz.');
        },
        move(dx,dy) { walk(b.directions.findIndex(([x,y]) => dx === x && dy === y)); },
        act(x,y) {
          const dx = x-current%side, dy = y-Math.floor(current/side);
          if (Math.abs(dx)+Math.abs(dy) === 1) this.move(dx,dy);
        },
        cell(x,y) {
          const i = y*side+x;
          const edges = [[0,0,52,3],[49,0,3,52],[0,49,52,3],[0,0,3,52]];
          walls[i].forEach((open,dir) => { if (!open) b.tile(...edges[dir],0,'#97bdcf'); });
          if (i === end) b.circle(26,26,17,'#4e8d6a');
          if (i === mail && !carrying) center('✉','#ffdd8f',24);
          if (i === current) b.circle(26,26,11,accent);
        },
        footer:() => moves+' lépés · '+(carrying ? 'Irány a kijárat' : 'Keresd a levelet')
      };
    },
    'mini-sudoku'() {
      const base = [1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1];
      const masks = [[0,1,3,5,6,9,10,12,15],[0,2,5,7,8,10,13,15],[0,1,2,4,7,8,11,13,14]];
      const groups = [
        ...range(4).map(y => range(4).map(x => y*4+x)),
        ...range(4).map(x => range(4).map(y => y*4+x)),
        [0,1,4,5],[2,3,6,7],[8,9,12,13],[10,11,14,15]
      ];
      let cells, fixed;
      return {
        cols:4, rows:4,
        reset() {
          const order = b.shuffle([1,2,3,4]);
          fixed = new Set(masks[Math.floor(Math.random()*masks.length)]);
          cells = base.map((n,i) => fixed.has(i) ? order[n-1] : 0);
          a.status('Minden sorban, oszlopban és 2×2-es blokkban szerepeljen egyszer az 1, 2, 3 és 4.');
        },
        act(x,y) {
          const i = y*4+x;
          if (fixed.has(i)) return;
          cells[i] = cells[i]%4+1;
          if (groups.every(group => new Set(group.map(k => cells[k])).size === 4) && cells.every(Boolean)) win(1000,'A számrács teljes!');
        },
        extra(x,y) { const i = y*4+x; if (!fixed.has(i)) cells[i] = 0; },
        cell(x,y) {
          const i = y*4+x, value = cells[i];
          b.tile(2,2,48,48,5,(Math.floor(x/2)+Math.floor(y/2))%2 ? '#373352' : '#254453');
          if (!value) return;
          const conflict = groups.some(group => group.includes(i) && group.some(k => k !== i && cells[k] === value));
          center(value,fixed.has(i) ? '#fff6db' : conflict ? '#ff989e' : accent);
        },
        footer:() => cells.filter(Boolean).length+' / 16 mező · X: törlés'
      };
    }
  };
  b.mount({title:title.toLocaleUpperCase('hu'), dark:'#292038', accent,...factories[id]()});
})();
