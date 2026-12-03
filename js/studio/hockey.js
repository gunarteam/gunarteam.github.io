(()=>{
  const s=Scene;let p,cpu,puck,me,them,serve;
  function face(direction){p={x:125,y:220};cpu={x:595,y:220};puck={x:360,y:220,vx:direction*165,vy:(Math.random()-.5)*100};serve=.65;}
  function hit(o,vx,vy){const dx=puck.x-o.x,dy=puck.y-o.y,d=Math.hypot(dx,dy);if(!d||d>=32)return;
    const nx=dx/d,ny=dy/d;const approach=(puck.vx-vx)*nx+(puck.vy-vy)*ny;
    puck.x=o.x+nx*32;puck.y=o.y+ny*32;
    if(approach<0){puck.vx-=1.85*approach*nx;puck.vy-=1.85*approach*ny;Arcade.sound('hit');}
    let speed=Math.hypot(puck.vx,puck.vy);if(speed>510){puck.vx*=510/speed;puck.vy*=510/speed;}}
  function goal(left){if(left)them++;else{me++;Arcade.setScore(me*200);}if(me===5||them===5)Arcade.end(me===5?'Tiéd a kupameccs!':'A vendégcsapat nyert.');else face(left?-1:1);}
  function update(dt){const oldX=p.x,oldY=p.y;p.x=s.clamp(p.x+s.horizontal()*335*dt,46,338);p.y=s.clamp(p.y+s.vertical()*335*dt,75,367);
    const tx=puck.x>360?puck.x+13:562,ty=puck.x>360?puck.y:220+(puck.y-220)*.55;
    const cx=cpu.x,cy=cpu.y,dx=tx-cx,dy=ty-cy,d=Math.hypot(dx,dy),step=Math.min(1,(180+me*12)*dt/(d||1));
    cpu.x=s.clamp(cx+dx*step,382,674);cpu.y=s.clamp(cy+dy*step,75,367);if((serve-=dt)>0||dt<=0)return;
    for(let i=0;i<4;i++){puck.x+=puck.vx*dt/4;puck.y+=puck.vy*dt/4;hit(p,(p.x-oldX)/dt,(p.y-oldY)/dt);hit(cpu,(cpu.x-cx)/dt,(cpu.y-cy)/dt);
      if(puck.y<60||puck.y>382){puck.y=s.clamp(puck.y,60,382);puck.vy*=-1;}
      if(puck.x<32||puck.x>688){if(puck.y>173&&puck.y<267){goal(puck.x<32);return;}puck.x=s.clamp(puck.x,32,688);puck.vx*=-1;}}}
  function draw(){s.sky('#18293c','#10202b');s.rect(21,48,678,346,'#698fa0');s.rect(26,53,668,336,'#163948');
    s.rect(358,54,4,334,'#5e8a96');s.c.strokeStyle='#6b9aa5';s.c.lineWidth=3;s.c.beginPath();s.c.arc(360,220,61,0,Math.PI*2);s.c.stroke();
    s.rect(21,170,7,100,'#62e2d4');s.rect(692,170,7,100,'#ff937e');
    for(const [o,col] of [[p,'#72e5d5'],[cpu,'#ff927b']]){s.disc(o.x,o.y+3,24,'#0d242f');s.disc(o.x,o.y,23,col);s.disc(o.x,o.y,15,'#274958');s.disc(o.x,o.y-2,11,col);}
    s.disc(puck.x,puck.y,9,'#ffdfae');Arcade.drawText('LÉGHOKI   /   KUPAMECCS',22,31,16);Arcade.drawText(me+'   :   '+them,328,32,23,'#ffe4b6');}
  Arcade.mount({reset(){me=them=0;face(-1);Arcade.status('Mozgasd a türkiz ütőt a nyilakkal. Az első öt gólig tart a meccs.');},update,draw});
})();
