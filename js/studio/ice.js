(()=>{
  const b=Board,n=8;let walls,player,goal,stage,moves,par,history;
  function slide(pos,dx,dy){let x=pos%n,y=Math.floor(pos/n);
    while(b.inside(x+dx,y+dy)&&!walls.has((y+dy)*n+x+dx)){x+=dx;y+=dy;}return y*n+x;}
  function load(){
    // Select a distant reachable stopping point using the actual sliding rules.
    for(;;){
      walls=new Set(b.shuffle(Array.from({length:63},(_,i)=>i+1)).slice(0,10+stage));player=0;
      const path=new Map([[0,0]]),queue=[0];
      for(const pos of queue)for(const d of b.directions){const next=slide(pos,...d);if(!path.has(next)){path.set(next,path.get(pos)+1);queue.push(next);}}
      goal=queue.at(-1);par=path.get(goal);if(par>=4+stage)break;
    }
    moves=0;history=[];
    Arcade.status('A falig csúszol. Állj meg a jeladó közepén! X: visszavonás.');
  }
  function move(dx,dy){const next=slide(player,dx,dy);if(next===player)return;history.push(player);player=next;moves++;Arcade.sound('move');
    if(player===goal){Arcade.setScore(Arcade.score+Math.max(100,1000-(moves-par)*40));if(stage===3)Arcade.end('Elérted a sarki bázist!');else{stage++;load();}}}
  b.mount({title:'SARKI ÁTJÁRÓ',cols:n,rows:n,dark:'#184c65',accent:'#9bfaff',reset(){stage=0;load();},move,
    extra(){if(history.length){player=history.pop();moves--;}},
    act(x,y){const dx=x-player%n,dy=y-Math.floor(player/n);if(dx&&!dy)move(Math.sign(dx),0);if(dy&&!dx)move(0,Math.sign(dy));},
    cell(x,y){const i=y*n+x;b.tile(1,1,50,50,4,walls.has(i)?'#22485e':(x+y)%2?'#70b3c2':'#82c4d2');
      if(walls.has(i))b.label('▲',26,25,'#4e8399','bold 30px monospace');
      if(i===goal){b.circle(26,26,17,'#19576a');b.circle(26,26,9,'#f9d469');}if(i===player)GGFX.goose(b.ctx,26,26,1);},
    footer:()=> (stage+1)+'/4 szektor   ·   '+moves+' csúszás   ·   optimum '+par});
})();
