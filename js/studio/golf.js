(()=>{
  const s=Scene;const courses=[
    [[105,295],[595,120],[[340,165,24,185]]],
    [[95,120],[620,295],[[260,75,25,178],[455,190,25,170]]],
    [[110,305],[115,116],[[62,199,380,21]]],
    [[105,212],[610,212],[[248,75,24,160],[398,200,24,160],[505,145,22,82]]],
    [[114,310],[585,115],[[210,174,225,22],[380,263,190,22]]]
  ];
  let stage,x,y,vx,vy,angle,force,charging,strokes,moving;
  function load(){[x,y]=courses[stage][0];vx=vy=0;angle=0;force=0;charging=moving=false;strokes=0;
    Arcade.status('← → célzás · tartsd nyomva a Space-t az erőhöz, majd engedd el az ütéshez.');}
  function step(dt){
    x+=vx*dt;y+=vy*dt;const damp=Math.exp(-1.25*dt);vx*=damp;vy*=damp;
    if(x<69||x>651){vx*=-.82;x=s.clamp(x,69,651);}if(y<81||y>353){vy*=-.82;y=s.clamp(y,81,353);}
    for(const [bx,by,w,h] of courses[stage][2]){
      let dx=x-s.clamp(x,bx,bx+w),dy=y-s.clamp(y,by,by+h),d=Math.hypot(dx,dy);
      if(d>0&&d<7){dx/=d;dy/=d;x+=dx*(7-d);y+=dy*(7-d);const dot=vx*dx+vy*dy;if(dot<0){vx-=1.85*dot*dx;vy-=1.85*dot*dy;Arcade.sound('move');}}
    }
    const [hx,hy]=courses[stage][1];
    if(Math.hypot(hx-x,hy-y)<13&&Math.hypot(vx,vy)<160){
      Arcade.setScore(Arcade.score+Math.max(100,1100-strokes*80));
      if(stage===4){moving=false;Arcade.end('Végigértél a klubpályán!');}else{stage++;load();}return;
    }
    if(Math.hypot(vx,vy)<5){moving=false;vx=vy=0;}
  }
  function update(dt){if(moving){for(let i=0;i<5&&moving;i++)step(dt/5);return;}
    angle+=s.horizontal()*dt*1.8;
    if(s.held('Space')){charging=true;force=Math.min(1,force+dt*.75);}
    else if(charging){const power=75+force*470;vx=Math.cos(angle)*power;vy=Math.sin(angle)*power;strokes++;force=0;charging=false;moving=true;Arcade.sound('hit');}}
  function draw(){s.sky('#193c36','#132922');for(let i=0;i<38;i++){const tx=i*97%720,ty=i%2?53-i*23%30:372+i*19%45;
      s.disc(tx+3,ty+4,10+i%6,'#183a31');s.disc(tx,ty,10+i%6,'#29513d');s.disc(tx-3,ty-4,6+i%4,'#396449');}
    s.rect(53,66,614,302,'#d7ad72');s.rect(62,75,596,285,'#478c62');
    for(let i=0;i<10;i+=2)s.rect(62+i*59.6,75,59.6,285,'#51966a');
    for(const [bx,by,w,h] of courses[stage][2]){s.rect(bx+4,by+5,w,h,'#33694e');s.rect(bx,by,w,h,'#c8af85');s.rect(bx,by,w,3,'#ecdbac');}
    const [hx,hy]=courses[stage][1];s.disc(hx,hy,12,'#17372c');s.rect(hx,hy-34,2,34,'#eee4c6');s.poly([[hx+2,hy-35],[hx+20,hy-29],[hx+2,hy-24]],'#ff796a');
    if(!moving)for(let i=1;i<=8;i++)s.disc(x+Math.cos(angle)*(9+i*6),y+Math.sin(angle)*(9+i*6),2,'#fff5ce');
    s.disc(x+2,y+3,7,'#305a40');s.disc(x,y,7,'#fff5df');s.disc(x-2,y-2,2,'white');
    Arcade.drawText('BORÓKA KLUB  /  '+(stage+1)+' · 5',27,39,19,'#ffdfaa');
    Arcade.drawText(strokes+' ütés',27,411,17);s.rect(460,397,220,10,'#385548');s.rect(460,397,220*force,10,'#fbd08b');}
  Arcade.mount({reset(){stage=0;load();},update,draw});
})();
