(()=>{
  const b=Board,n=9;let bombs,open,flags,count,stage,flagMode;
  function around(i){const cells=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const x=i%n+dx,y=Math.floor(i/n)+dy;if((dx||dy)&&b.inside(x,y))cells.push(y*n+x);
  }return cells;}
  function load(){open=new Set();flags=new Set();bombs=null;flagMode=false;count=8+stage*2;
    Arcade.status('A szám a környező aknákat jelzi. X vált az ásó és a zászló között.');}
  function flag(x,y){const i=y*n+x;if(!open.has(i)&&!flags.delete(i)&&flags.size<count)flags.add(i);}
  function act(x,y){
    let i=y*n+x;
    if(flagMode){flag(x,y);return;}
    if(open.has(i))return;
    if(flags.has(i))return;
    if(!bombs){let safe=new Set([i,...around(i)]);bombs=new Set(b.shuffle(Array.from({length:81},(_,k)=>k).filter(k=>!safe.has(k))).slice(0,count));}
    if(bombs.has(i)){Arcade.end('Aknára léptél.');return;}
    const queue=[i];for(const p of queue){if(open.has(p)||flags.has(p))continue;open.add(p);const adj=around(p);if(!adj.some(k=>bombs.has(k)))queue.push(...adj);}
    Arcade.sound('move');
    if(open.size===81-count){Arcade.setScore(Arcade.score+count*100);if(stage===3)Arcade.end('Minden mező biztonságos!');else{stage++;load();}}
  }
  b.mount({title:'AKNAMEZŐ',cols:n,rows:n,dark:'#3a4030',accent:'#ddeba5',reset(){stage=1;load();},act,secondary:flag,extra(){flagMode=!flagMode;},
    cell(x,y){const i=y*n+x;if(open.has(i)){b.tile(1,1,50,50,4,'#10252b');let v=around(i).filter(k=>bombs.has(k)).length;if(v)b.label(v,26,27,['','#87d5ff','#9be6a6','#ffa298','#ceb0ff'][Math.min(4,v)],'bold 29px monospace');}
      else if(flags.has(i))b.label('⚑',26,26,'#ffb26d','bold 33px system-ui');else if(Arcade.state==='over'&&bombs?.has(i))b.circle(26,26,10,'#ff716e');},
    footer:()=>stage+'/3 körzet   ·   '+(count-flags.size)+' jelöletlen   ·   '+(flagMode?'⚑ ZÁSZLÓ':'ÁSÓ')});
})();
