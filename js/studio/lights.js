(()=>{
  const b=Board,n=5;let lights,stage,moves;
  function toggle(x,y){for(const [dx,dy] of [[0,0],...b.directions])if(b.inside(x+dx,y+dy))lights[(y+dy)*n+x+dx]^=1;}
  function load(){lights=Array(25).fill(0);moves=0;
    for(const i of b.shuffle([...lights.keys()]).slice(0,3+stage*2))toggle(i%n,Math.floor(i/n));
    if(!lights.some(Boolean))toggle(2,2);
    Arcade.status('Olts ki minden fényt. Egy kapcsoló a négy szomszédját is átbillenti.');}
  b.mount({title:'FÉNYZÁR',cols:n,rows:n,dark:'#503250',accent:'#ffc9de',reset(){stage=0;load();},
    act(x,y){toggle(x,y);moves++;Arcade.sound('move');if(!lights.some(Boolean)){Arcade.setScore(Arcade.score+Math.max(100,1200-moves*10));if(stage===4)Arcade.end('Mind az öt zár nyitva!');else{stage++;load();}}},
    cell(x,y){let on=lights[y*n+x];b.tile(4,4,44,44,8,on?'#ffc981':'#362e49');b.circle(26,26,12,on?'#fff5ce':'#55445c');},
    footer:()=> (stage+1)+'/5 zár   ·   '+moves+' kapcsolás'});
})();
