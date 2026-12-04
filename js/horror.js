
(()=>{
  const a=Arcade,c=a.ctx,W=a.canvas.width,H=a.canvas.height;
  const MAP_RAW=[
    '##################',
    '#....#...........#',
    '#.##.#.#####.###.#',
    '#.#....#...#...#.#',
    '#.#.####.#.###.#.#',
    '#.#......#.....#.#',
    '#.######.#####.#.#',
    '#......#.....#...#',
    '###.##.#####.###.#',
    '#...#............#',
    '##################'
  ];
  const MW=MAP_RAW[0].length, MH=MAP_RAW.length, FOV=Math.PI/3, MAX_DIST=18;
  let p, monster, keys, exitDoor, got, time, stamina, path=[], repath=0, pulse=0, zbuf=[];

  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dist=(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1);
  const isWall=(x,y)=>MAP_RAW[y]?.[x] === '#';
  const cell=o=>({x:Math.floor(o.x),y:Math.floor(o.y)});
  const center=(x,y)=>({x:x+0.5,y:y+0.5});

  function canMove(x,y,r=.17){
    for(const ox of [-r,r])for(const oy of [-r,r]) if(isWall(Math.floor(x+ox),Math.floor(y+oy))) return false;
    return true;
  }

  function route(from,to){
    const q=[from], seen=new Set([from.x+','+from.y]), prev=new Map(); let end=null;
    while(q.length){
      const v=q.shift();
      if(v.x===to.x && v.y===to.y){ end=v; break; }
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const n={x:v.x+dx,y:v.y+dy},k=n.x+','+n.y;
        if(!isWall(n.x,n.y) && !seen.has(k)){ seen.add(k); prev.set(k,v); q.push(n); }
      }
    }
    if(!end) return [];
    const out=[];
    while(end.x!==from.x || end.y!==from.y){ out.unshift(center(end.x,end.y)); end=prev.get(end.x+','+end.y); }
    return out;
  }

  function randomKeys(){
    const pool=[[4,1],[7,1],[10,3],[14,5],[1,7],[5,9],[10,9],[16,7]].filter(([x,y])=>!isWall(x,y));
    for(let i=pool.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
    return pool.slice(0,3).map(([x,y])=>({x:x+0.5,y:y+0.5,kind:'key'}));
  }

  function reset(){
    p={x:1.5,y:1.5,a:0};
    monster={x:16.5,y:9.5,a:Math.PI};
    exitDoor={x:16.5,y:1.5,kind:'exit'};
    keys=randomKeys();
    flare=0;freeze=0;got=0; time=0; stamina=100; path=[]; repath=0; pulse=0; zbuf=new Array(W).fill(MAX_DIST);
    a.setScore(0);
    a.status('0 / 3 kulcs · Zárt kijárat · Kattints a vászonra az egérnézethez');
  }

  function pickKey(){
    a.setScore(got*320);
    a.fx.burst(W*0.5,H*0.66,'#ffd985',22);
    a.fx.label(W*0.5,H*0.58,'+ KULCS','#ffe2a8');
    a.sound('clear');
  }

  function updatePlayer(dt){
    const k=a.keys;
    let turn=((k.has('ArrowRight')||k.has('KeyD'))?1:0)-((k.has('ArrowLeft')||k.has('KeyA'))?1:0);
    let move=((k.has('ArrowUp')||k.has('KeyW'))?1:0)-((k.has('ArrowDown')||k.has('KeyS'))?1:0);
    const running=(k.has('ShiftLeft')||k.has('ShiftRight')) && move>0 && stamina>0;
    stamina=clamp(stamina+(running?-26:15)*dt,0,100);
    const turnSpeed=1.9 + (running?0.1:0);
    const speed=(running?2.65:1.75) * move;
    p.a=(p.a + turn*turnSpeed*dt + Math.PI*2)%(Math.PI*2);
    const nx=p.x+Math.cos(p.a)*speed*dt, ny=p.y+Math.sin(p.a)*speed*dt;
    if(move!==0){
      if(canMove(nx,p.y)) p.x=nx;
      if(canMove(p.x,ny)) p.y=ny;
      if(Math.floor(time*3)!==Math.floor((time-dt)*3))a.sound('move');
    }
  }

  let flare=0,freeze=0;
  function updateMonster(dt){
    if(freeze>0)return;
    repath-=dt;
    if(repath<=0){ repath=0.45; path=route(cell(monster),cell(p)); }
    let target=path[0] || p;
    if(dist(monster.x,monster.y,target.x,target.y)<0.12 && path.length){ path.shift(); target=path[0]||p; }
    const ang=Math.atan2(target.y-monster.y,target.x-monster.x);
    monster.a=ang;
    const speed=1.08 + got*0.14;
    const nx=monster.x+Math.cos(ang)*speed*dt, ny=monster.y+Math.sin(ang)*speed*dt;
    if(canMove(nx,ny,0.16)){ monster.x=nx; monster.y=ny; }
  }

  function update(dt){
    time+=dt; pulse-=dt;flare=Math.max(0,flare-dt);freeze=Math.max(0,freeze-dt);
    if(a.pressed.has('KeyX')&&!flare&&stamina>=35){stamina-=35;flare=10;freeze=1.5;a.sound('boost');}
    updatePlayer(dt);
    keys=keys.filter(o=>{
      if(dist(p.x,p.y,o.x,o.y)<0.34){ got++; pickKey(); return false; }
      return true;
    });
    updateMonster(dt);
    const md=dist(p.x,p.y,monster.x,monster.y);
    if(md<4.3 && pulse<=0){ a.sound('beat'); pulse=Math.max(0.16, md/7); }
    a.status(`${got} / 3 kulcs · ${got===3?'Menekülj a kijárathoz!':'Kutass az istállóban!'} · Állóképesség: ${Math.round(stamina)}%`);
    if(got===3 && dist(p.x,p.y,exitDoor.x,exitDoor.y)<0.5){ a.setScore(1400 + Math.max(0,Math.floor(900-time*26)) + Math.floor(stamina*2)); a.end('Kijutottál az istállóból!'); }
    else if(md<0.34){ a.end('Az árnyék utolért!'); }
  }

  function castRay(originX,originY,angle){
    const dx=Math.cos(angle), dy=Math.sin(angle);
    let mapX=Math.floor(originX), mapY=Math.floor(originY);
    const deltaX=Math.abs(1/(dx||1e-6)), deltaY=Math.abs(1/(dy||1e-6));
    let stepX, stepY, sideX, sideY;
    if(dx<0){ stepX=-1; sideX=(originX-mapX)*deltaX; } else { stepX=1; sideX=(mapX+1-originX)*deltaX; }
    if(dy<0){ stepY=-1; sideY=(originY-mapY)*deltaY; } else { stepY=1; sideY=(mapY+1-originY)*deltaY; }
    let side=0;
    while(!isWall(mapX,mapY) && Math.min(sideX,sideY)<MAX_DIST){
      if(sideX<sideY){ sideX+=deltaX; mapX+=stepX; side=0; }
      else { sideY+=deltaY; mapY+=stepY; side=1; }
    }
    const d=side===0 ? sideX-deltaX : sideY-deltaY;
    return {d:Math.max(0.0001,d), side, mx:mapX,my:mapY};
  }

  function spriteProjection(obj){
    const dx=obj.x-p.x, dy=obj.y-p.y; const d=Math.hypot(dx,dy);
    let rel=Math.atan2(dy,dx)-p.a;
    while(rel<-Math.PI) rel+=Math.PI*2; while(rel>Math.PI) rel-=Math.PI*2;
    if(Math.abs(rel)>FOV*0.8 || d<0.12) return null;
    const sx=(0.5 + rel/FOV)*W;
    const size=clamp((H/(d*0.92)), 18, H*1.45) * (obj.kind==='monster'?1.18:obj.kind==='exit'?1.2:0.52);
    return {x:sx, y:H*0.56, d, size, rel, obj};
  }

  function drawWallColumn(x, dist, side, hitCell){
    const corrected=dist*Math.cos((x/W-0.5)*FOV);
    zbuf[x]=corrected;
    const wallH=Math.min(H*1.8, H/(corrected*0.76));
    const top=(H-wallH)/2;
    const shade=clamp(1-corrected/10,0.12,1);
    const base=side?`rgba(130,88,98,${0.92*shade})`:`rgba(165,106,119,${0.96*shade})`;
    c.fillStyle=base; c.fillRect(x,top,1,wallH);
    if(hitCell.mx===16&&hitCell.my===1 && got===3){ c.fillStyle=`rgba(96,214,152,${0.78*shade})`; c.fillRect(x,top+wallH*0.18,1,wallH*0.64); }
    else { c.fillStyle=`rgba(255,255,255,${0.05*shade})`; c.fillRect(x,top+wallH*0.2,1,wallH*0.05); }
    c.fillStyle=`rgba(0,0,0,${0.22+(1-shade)*0.35})`; c.fillRect(x,top+wallH*0.78,1,wallH*0.22);
  }

  function drawSprite(sp){
    const {x, y, d, size, obj}=sp;
    const left=Math.floor(x-size/2), right=Math.floor(x+size/2);
    if(right<0 || left>W) return;
    for(let sx=Math.max(0,left); sx<Math.min(W,right); sx++) if(zbuf[sx] > d-0.15){
      const px=(sx-left)/size;
      if(obj.kind==='key'){
        const top=y-size*0.9; c.fillStyle='rgba(255,216,125,.92)';
        c.beginPath(); c.arc(sx, top+size*0.38, size*0.08,0,Math.PI*2); c.fill();
        c.fillRect(sx-1, top+size*0.38, 3, size*0.18); c.fillRect(sx-1, top+size*0.52, 8, 2);
        c.fillRect(sx+3, top+size*0.50, 2, 6);
        c.fillStyle='rgba(255,244,209,.22)'; c.fillRect(sx, top+size*0.1,1,size*0.75);
      } else if(obj.kind==='exit'){
        const top=y-size*0.98;
        c.fillStyle=got===3?'rgba(88,208,138,.96)':'rgba(124,53,73,.95)'; c.fillRect(sx, top,1,size*0.96);
        c.fillStyle='rgba(255,255,255,.08)'; if(px<0.16) c.fillRect(sx, top+size*0.08,1,size*0.84);
      } else if(obj.kind==='monster'){
        const top=y-size*0.95;
        const alpha=clamp(1-d/8,0.35,1);
        c.fillStyle=`rgba(8,7,10,${alpha})`; c.fillRect(sx, top+size*0.12,1,size*0.86);
        if(px>.32 && px<.42 || px>.58 && px<.68){ c.fillStyle=`rgba(255,56,90,${0.95*alpha})`; c.fillRect(sx, top+size*0.32,1,size*0.05); }
        c.fillStyle=`rgba(255,255,255,${0.06*alpha})`; if(px<0.08||px>0.92) c.fillRect(sx, top+size*0.18,1,size*0.7);
      }
    }
  }

  function drawWorld(){
    const sky=c.createLinearGradient(0,0,0,H*0.5); sky.addColorStop(0,'#100912'); sky.addColorStop(1,'#27131a'); c.fillStyle=sky; c.fillRect(0,0,W,H*0.55);
    const floor=c.createLinearGradient(0,H*0.4,0,H); floor.addColorStop(0,'#171117'); floor.addColorStop(1,'#08070a'); c.fillStyle=floor; c.fillRect(0,H*0.45,W,H*0.55);
    for(let x=0;x<W;x++){
      const ang=p.a - FOV/2 + (x/W)*FOV; const hit=castRay(p.x,p.y,ang); drawWallColumn(x,hit.d,hit.side,hit);
    }
    const sprites=[];
    for(const k of keys) sprites.push(spriteProjection(k));
    sprites.push(spriteProjection({...exitDoor, kind:'exit'}));
    sprites.push(spriteProjection({...monster, kind:'monster'}));
    sprites.filter(Boolean).sort((a,b)=>b.d-a.d).forEach(drawSprite);

    const fog=c.createRadialGradient(W/2,H*0.62,30,W/2,H*0.58,H*0.9);
    fog.addColorStop(0,'rgba(0,0,0,0)'); fog.addColorStop(0.55,'rgba(0,0,0,0.28)'); fog.addColorStop(1,'rgba(0,0,0,0.88)');
    c.fillStyle=fog; c.fillRect(0,0,W,H);
    if(dist(p.x,p.y,monster.x,monster.y)<3.7){ c.fillStyle=`rgba(255,32,68,${0.06+Math.sin(time*10)*0.04})`; c.fillRect(0,0,W,H); }
  }

  function drawHud(){
    c.fillStyle='#0008'; c.fillRect(14,14,206,72);
    c.strokeStyle='#ffffff16'; c.strokeRect(14.5,14.5,205,71);
    a.drawText(`KULCSOK ${got}/3`,24,38,18,'#ffd0b7');
    a.drawText(`PONT ${a.score.toLocaleString('hu-HU')}`,24,60,14,'#fff');
    c.fillStyle='#20161d'; c.fillRect(24,68,160,10);
    c.fillStyle='rgba(255,71,104,.85)'; c.fillRect(24,68,160*(stamina/100),10);
    a.drawText('ERŐ',190,77,12,'#ffbac6');

    const mini={x:W-168,y:14,w:154,h:100};
    c.fillStyle='#000a'; c.fillRect(mini.x,mini.y,mini.w,mini.h); c.strokeStyle='#ffffff16'; c.strokeRect(mini.x+.5,mini.y+.5,mini.w-1,mini.h-1);
    const cs=Math.min(mini.w/MW, mini.h/MH);
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
      c.fillStyle=isWall(x,y)?'#3d2830':'#1b151a'; c.fillRect(mini.x+x*cs+6,mini.y+y*cs+6,cs-1,cs-1);
    }
    keys.forEach(k=>{c.fillStyle='#ffd777'; c.fillRect(mini.x+6+k.x*cs-2, mini.y+6+k.y*cs-2,4,4)});
    c.fillStyle=got===3?'#62d79a':'#a34b62'; c.fillRect(mini.x+6+exitDoor.x*cs-3, mini.y+6+exitDoor.y*cs-3,6,6);
    c.fillStyle='#0a0a0d'; c.beginPath(); c.arc(mini.x+6+monster.x*cs, mini.y+6+monster.y*cs,3,0,Math.PI*2); c.fill();
    c.fillStyle='#ff3d61'; c.fillRect(mini.x+6+monster.x*cs-1, mini.y+6+monster.y*cs-1,2,2);
    const px=mini.x+6+p.x*cs, py=mini.y+6+p.y*cs; c.strokeStyle='#7fe5ff'; c.beginPath(); c.moveTo(px,py); c.lineTo(px+Math.cos(p.a)*10, py+Math.sin(p.a)*10); c.stroke(); c.fillStyle='#fff'; c.beginPath(); c.arc(px,py,3.2,0,Math.PI*2); c.fill();

    c.fillStyle='#ffffff10'; c.fillRect(W/2-70,H-28,140,8); c.fillStyle='#ff4565'; c.fillRect(W/2-70,H-28,140*(stamina/100),8);
  }

  function draw(){ c.clearRect(0,0,W,H); drawWorld();if(freeze>1.1){c.fillStyle='rgba(220,241,255,'+((freeze-1.1)*1.5)+')';c.fillRect(0,0,W,H)}drawHud();a.drawText(flare?'VILLANÁS '+Math.ceil(flare):'X · VILLANÁS',24,106,13,'#a8def1'); }

  a.canvas.addEventListener('click', async ()=>{
    try{ if(document.pointerLockElement!==a.canvas) await a.canvas.requestPointerLock(); }catch{}
  });
  document.addEventListener('mousemove',e=>{ if(document.pointerLockElement===a.canvas && a.state==='play') p.a=(p.a+e.movementX*0.0028+Math.PI*2)%(Math.PI*2); });
  document.addEventListener('pointerlockchange',()=>{ if(document.pointerLockElement===a.canvas) a.status('Egérnézet aktív · Esc: kilépés'); });

  a.mount({reset,update,draw});
})();
