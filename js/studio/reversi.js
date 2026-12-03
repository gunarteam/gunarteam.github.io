(()=>{
  const b=Board,n=8,dirs=[...b.directions,[1,1],[1,-1],[-1,1],[-1,-1]];let cells,turn,wait,legal;
  function flips(grid,i,side){if(grid[i])return [];const result=[];
    for(const [dx,dy] of dirs){let x=i%n+dx,y=Math.floor(i/n)+dy,line=[];
      while(b.inside(x,y)&&grid[y*n+x]===-side){line.push(y*n+x);x+=dx;y+=dy;}
      if(b.inside(x,y)&&grid[y*n+x]===side)result.push(...line);}
    return result;}
  function options(grid,side){return [...grid.keys()].filter(i=>flips(grid,i,side).length);}
  function after(grid,i,side){let g=grid.slice();for(const p of [i,...flips(grid,i,side)])g[p]=side;return g;}
  function value(grid){let score=0;grid.forEach((v,i)=>{const x=i%n,y=Math.floor(i/n),edgeX=x===0||x===7,edgeY=y===0||y===7;
    score-=v*(edgeX&&edgeY?80:edgeX||edgeY?7:1);});return score-options(grid,1).length*2;}
  function play(i){cells=after(cells,i,turn);Arcade.sound('move');turn=-turn;legal=options(cells,turn);
    if(!legal.length){turn=-turn;legal=options(cells,turn);}
    if(!legal.length){const diff=cells.reduce((a,v)=>a+v,0);Arcade.setScore(10*cells.filter(v=>v===1).length+(diff>0?500:0));Arcade.end(diff>0?'Tiéd a többség!':diff<0?'A gépé a többség.':'Döntetlen!');}
    wait=.45;}
  b.mount({title:'ÁRAPÁLY',cols:n,rows:n,dark:'#1c4442',accent:'#97f7d0',reset(){cells=Array(64).fill(0);cells[27]=cells[36]=-1;cells[28]=cells[35]=1;turn=1;legal=options(cells,turn);wait=0;Arcade.status('Fogd két világos korong közé a sötéteket. A jelölt mezőkre léphetsz.');},
    act(x,y){const i=y*n+x;if(turn===1&&legal.includes(i))play(i);},tick(dt){if(turn!==-1||(wait-=dt)>0)return;
      let best=-Infinity,choice;for(const i of legal){const g=after(cells,i,-1),replies=options(g,1);
        let score=replies.length?Math.min(...replies.map(k=>value(after(g,k,1)))):value(g)+20;
        if(score>best){best=score;choice=i;}}play(choice);},
    cell(x,y){const i=y*n+x,s=cells[i];b.tile(1,1,50,50,4,(x+y)%2?'#276257':'#28695d');
      if(s){b.circle(26,28,19,'#173d39');b.circle(26,25,18,s===1?'#f7ecd5':'#202f40');b.circle(22,20,5,s===1?'#fff9ec':'#41546a');}
      else if(turn===1&&legal.includes(i))b.circle(26,26,4,'#a1f0c4');},
    footer:()=>(turn===1?'Te jössz':'A gép tervez…')+'   ·   '+cells.filter(v=>v===1).length+' világos / '+cells.filter(v=>v===-1).length+' sötét'});
})();
