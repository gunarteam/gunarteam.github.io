(()=>{
  const b=Board,n=5;let masks,powered,stage,moves;
  const rotate=m=>((m<<1)&15)|(m>>3);
  function neighbor(i,d){const [dx,dy]=b.directions[d],x=i%n+dx,y=Math.floor(i/n)+dy;return b.inside(x,y)?y*n+x:-1;}
  function connect(){powered=new Set([0]);for(const i of powered)for(let d=0;d<4;d++){
    const j=neighbor(i,d);if(j>=0&&(masks[i]&(1<<d))&&(masks[j]&(1<<((d+2)%4))))powered.add(j);
  }}
  function load(){masks=Array(n*n).fill(0);const seen=new Set([0]),stack=[0];
    while(stack.length){let i=stack.at(-1),d=b.shuffle([0,1,2,3]).find(d=>neighbor(i,d)>=0&&!seen.has(neighbor(i,d)));
      if(d===undefined){stack.pop();continue;}let j=neighbor(i,d);masks[i]|=1<<d;masks[j]|=1<<((d+2)%4);seen.add(j);stack.push(j);}
    do{masks=masks.map(m=>{for(let k=Math.floor(Math.random()*4);k--; )m=rotate(m);return m;});connect();}while(powered.size===25);
    moves=0;Arcade.status('Forgasd a vezetékeket, hogy a bal felső betáplálás mind a 25 ponthoz elérjen.');}
  b.mount({title:'ÁRAMKÖR',cols:n,rows:n,dark:'#183e38',accent:'#92ffe3',reset(){stage=1;load();},
    act(x,y){let i=y*n+x;masks[i]=rotate(masks[i]);moves++;connect();Arcade.sound('move');if(powered.size===25){Arcade.setScore(Arcade.score+Math.max(150,1600-moves*8));if(stage===3)Arcade.end('A hálózat üzemel!');else{stage++;load();}}},
    cell(x,y){let i=y*n+x,c=b.ctx,col=powered.has(i)?'#6affe1':'#a0b0b9';c.strokeStyle=col;c.lineWidth=7;
      for(let d=0;d<4;d++)if(masks[i]&(1<<d)){const [dx,dy]=b.directions[d];c.beginPath();c.moveTo(26,26);c.lineTo(26+dx*26,26+dy*26);c.stroke();}
      b.circle(26,26,10,col);b.circle(26,26,5,i===0?'#ffe89a':'#253742');},
    footer:()=>stage+'/3 hálózat   ·   '+powered.size+'/25 aktív   ·   '+moves+' forgatás'});
})();
