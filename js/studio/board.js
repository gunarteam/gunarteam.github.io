// Fixed logical coordinates keep touch, mouse and keyboard on the same board.
window.Board = (() => {
  const {ctx, canvas} = Arcade;
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  const keys = [['ArrowUp','KeyW'],['ArrowRight','KeyD'],['ArrowDown','KeyS'],['ArrowLeft','KeyA']];
  let cursor, cols, rows, size, left, top, rules, accent;
  const narrow = matchMedia('(max-width: 580px)');
  function inside(x,y){ return x>=0 && y>=0 && x<cols && y<rows; }
  function label(value,x,y,color,font){
    ctx.fillStyle=color; ctx.font=font; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(value,x,y);
  }
  function tile(x,y,w,h,r,color){
    ctx.fillStyle=color; ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
  }
  function circle(x,y,r,color){
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
    return list;
  }
  function layout(){
    const width=narrow.matches?460:720;
    if(canvas.width!==width)canvas.width=width;
    if(!cols)return;
    size=Math.min(58,Math.floor(356/rows),Math.floor((width-44)/cols));
    left=(width-cols*size)/2; top=49+(356-rows*size)/2;
  }
  narrow.addEventListener('change',layout);
  function reset(){
    cols=rules.cols; rows=rules.rows; accent=rules.accent; layout();
    cursor={x:Math.floor(cols/2),y:Math.floor(rows/2)};
    rules.reset();
  }
  function move(dx,dy){
    if(rules.move){rules.move(dx,dy);return;}
    cursor.x=Math.max(0,Math.min(cols-1,cursor.x+dx));
    cursor.y=Math.max(0,Math.min(rows-1,cursor.y+dy));
  }
  function update(dt){
    rules.tick?.(dt);
    if(Arcade.state!=='play')return;
    for (const [i,codes] of keys.entries()) {
      if (codes.some(key=>Arcade.pressed.has(key))) move(...directions[i]);
      if (Arcade.state!=='play') return;
    }
    if(Arcade.pressed.has('Space'))rules.act?.(cursor.x,cursor.y);
    if(Arcade.state==='play' && Arcade.pressed.has('KeyX'))rules.extra?.(cursor.x,cursor.y);
  }
  function draw(){
    const width=canvas.width, bg=ctx.createLinearGradient(0,0,width,440);
    bg.addColorStop(0,rules.dark);bg.addColorStop(1,'#080e19');
    ctx.fillStyle=bg;ctx.fillRect(0,0,width,440);
    ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle=accent;
    for(let i=-440;i<width;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+440,440);ctx.stroke();}
    ctx.restore();
    label(rules.title,width/2,23,accent,'bold 17px monospace');
    tile(left-6,top-6,cols*size+12,rows*size+12,9,'#06101b');
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      ctx.save();ctx.translate(left+x*size,top+y*size);ctx.scale(size/52,size/52);
      tile(1,1,50,50,5,(x+y)%2?'#203344':'#253c4a');
      rules.cell(x,y);
      if(!rules.move&&x===cursor.x&&y===cursor.y){ctx.strokeStyle='#fff4c9';ctx.lineWidth=2;ctx.strokeRect(3,3,46,46);}
      ctx.restore();
    }
    label(rules.footer(),width/2,422,'#e5e9ef','600 14px system-ui');
  }
  function point(event){
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(rect.width/canvas.width,rect.height/440);
    const x=Math.floor(((event.clientX-rect.left-(rect.width-canvas.width*scale)/2)/scale-left)/size);
    const y=Math.floor(((event.clientY-rect.top-(rect.height-440*scale)/2)/scale-top)/size);
    return inside(x,y) ? {x,y} : null;
  }
  canvas.addEventListener('pointerdown',event=>{
    if(Arcade.state!=='play' || event.button!==0)return;
    const tile=point(event);
    if(!tile)return;
    canvas.focus({preventScroll:true});
    cursor=tile;rules.act?.(tile.x,tile.y);
  });
  canvas.addEventListener('contextmenu',event=>{
    if(Arcade.state!=='play' || !rules.secondary)return;
    const tile=point(event);
    if(!tile)return;
    event.preventDefault();
    cursor=tile;rules.secondary(tile.x,tile.y);
  });
  return {ctx,directions,inside,tile,circle,label,shuffle,mount(config){rules=config;layout();Arcade.mount({reset,update,draw});}};
})();
