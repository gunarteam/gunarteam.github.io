(()=>{
  const b=Board,w=7,h=6,order=[3,2,4,1,5,0,6];let cells,delay;
  function slot(x){for(let y=h-1;y>=0;y--)if(!cells[y*w+x])return y*w+x;return -1;}
  function won(pos,side){for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
    let length=1;for(const sign of [-1,1]){let x=pos%w+dx*sign,y=Math.floor(pos/w)+dy*sign;
      while(b.inside(x,y)&&cells[y*w+x]===side){length++;x+=dx*sign;y+=dy*sign;}}
    if(length>=4)return true;}return false;}
  function evaluate(){return cells.reduce((v,s,i)=>v+s*(4-Math.abs(i%w-3)),0);}
  function search(side,depth,alpha,beta){
    if(!depth)return side*evaluate();let best=-Infinity;
    for(const x of order){const p=slot(x);if(p<0)continue;cells[p]=side;
      const value=won(p,side)?10000+depth:-search(-side,depth-1,-beta,-alpha);cells[p]=0;
      best=Math.max(best,value);alpha=Math.max(alpha,best);if(alpha>=beta)break;}
    return best===-Infinity?0:best;
  }
  function place(p,side){cells[p]=side;Arcade.sound('move');
    if(won(p,side)){if(side===1)Arcade.setScore(1000);Arcade.end(side===1?'Négy egy sorban – győztél!':'Az ellenfél négyest rakott.');}
    else if(cells.every(Boolean))Arcade.end('Döntetlen!');else delay=side===1?.4:0;}
  b.mount({title:'NÉGYES SOR',cols:w,rows:h,dark:'#403052',accent:'#ffcf98',
    reset(){cells=Array(w*h).fill(0);delay=0;Arcade.status('Dobj egy korongot az oszlopba. Vízszintesen, függőlegesen vagy átlósan gyűjts négyet.');},
    act(x){const p=slot(x);if(delay===0&&p>=0)place(p,1);},
    tick(dt){if(delay===0)return;delay-=dt;if(delay>0)return;let best=-Infinity,choice;
      for(const x of order){let p=slot(x);if(p<0)continue;cells[p]=-1;let value=won(p,-1)?20000:-search(1,4,-Infinity,Infinity);cells[p]=0;if(value>best){best=value;choice=p;}}
      place(choice,-1);},
    cell(x,y){const s=cells[y*w+x];b.circle(26,27,19,'#101722');if(s){b.circle(26,25,17,s===1?'#ffc376':'#a791ff');b.circle(21,19,4,'#ffffff70');}},
    footer:()=>delay?'Az ibolya tervez…':'Te jössz   ·   arany korong'});
})();
