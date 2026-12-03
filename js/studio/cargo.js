(()=>{
  const b=Board;
  const maps=[
    ['########','#      #','# @ $ .#','#      #','# . $  #','#      #','########'],
    ['########','#   .  #','#  #$  #','# @  . #','#   $  #','#      #','########'],
    ['########','#   .  #','#  $$  #','# #.   #','#  @ $ #','#    . #','########'],
    ['########','# . .  #','# $$#  #','#   @  #','# #  $ #','# .    #','########']
  ];
  let stage, boxes, player, targets, history, steps;
  function load(){
    boxes=new Set();targets=new Set();history=[];steps=0;
    maps[stage].forEach((row,y)=>[...row].forEach((ch,x)=>{
      const pos=y*8+x;if(ch==='$')boxes.add(pos);if(ch==='.')targets.add(pos);if(ch==='@')player=pos;
    }));
    Arcade.status('Told mindegyik ládát egy sárga rakodóhelyre. X: visszavonás.');
  }
  function wall(i){return maps[stage][Math.floor(i/8)]?.[i%8]==='#';}
  function move(dx,dy){
    const d=dx+dy*8,next=player+d;
    if(wall(next)||(boxes.has(next)&&(boxes.has(next+d)||wall(next+d))))return;
    history.push([player,[...boxes]]);steps++;
    if(boxes.delete(next)){boxes.add(next+d);Arcade.sound('hit');}
    player=next;
    if([...boxes].every(p=>targets.has(p))){
      Arcade.setScore(Arcade.score+Math.max(100,1000-steps*5));
      if(stage===maps.length-1)Arcade.end('Minden rakomány a helyén!');
      else{stage++;load();}
    }
  }
  b.mount({cols:8,rows:7,title:'DOKK 17',dark:'#524033',accent:'#ffc37a',reset(){stage=0;load();},move,
    act(x,y){let dx=x-player%8,dy=y-Math.floor(player/8);if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);},
    extra(){if(history.length){let state=history.pop();player=state[0];boxes=new Set(state[1]);steps--;}},
    cell(x,y){const i=y*8+x;if(wall(i)){b.tile(1,1,50,50,4,'#58616b');b.tile(4,4,44,5,2,'#85919b');}
      if(targets.has(i))b.circle(26,26,10,'#ffc365');
      if(boxes.has(i)){b.tile(5,5,42,42,4,targets.has(i)?'#428b75':'#b77a48');b.label('╳',26,26,'#ffe0a6','bold 34px monospace');}
      if(player===i)GGFX.goose(b.ctx,26,27,.95);},footer:()=> (stage+1)+' / 4 raktár   ·   '+steps+' lépés'});
})();
