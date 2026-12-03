(()=>{
  const s=Scene;let distance,speed,lane,traffic,spawn,time,dents,shield;
  const length=3600;
  function bend(z){return Math.sin(z/210)*.64+Math.sin(z/390)*.32;}
  function center(depth){return 360+110*(1-depth)*bend(distance+320*(1-depth));}
  function car(x,y,k,color){s.c.save();s.c.translate(x,y);s.c.scale(k,k);
    s.rect(-24,-4,8,13,'#121624');s.rect(16,-4,8,13,'#121624');
    s.poly([[-23,3],[-20,-10],[-12,-23],[13,-23],[20,-10],[24,3],[20,9],[-20,9]],color);
    s.poly([[-13,-11],[-9,-20],[10,-20],[15,-11]],'#253951');s.rect(-20,-2,8,4,'#ffe0ab');s.rect(12,-2,8,4,'#ffe0ab');s.rect(-7,1,14,4,'#282d38');s.c.restore();}
  function reset(){distance=0;speed=34;lane=0;traffic=[];spawn=100;time=62;dents=0;shield=0;
    Arcade.status('Érd el a 3,6 km-es célt! ↑ gáz · ↓ fék · ← → kormányzás. A fű lassít.');}
  function update(dt){time-=dt;shield=Math.max(0,shield-dt);
    speed=s.clamp(speed+((s.vertical()<0?42:s.vertical()>0?-62:24-speed*.55)-(Math.abs(lane)>1?65:0))*dt,10,106);
    lane=s.clamp(lane+s.horizontal()*dt*1.65-bend(distance)*speed*dt*.006,-1.3,1.3);distance+=speed*dt;
    spawn-=speed*dt;if(spawn<0){traffic.push({z:distance+440,lane:(Math.floor(Math.random()*3)-1)*.66,color:['#e4ad55','#95bcc7','#776eae'][Math.floor(Math.random()*3)]});spawn=90+Math.random()*65;}
    for(const o of traffic){o.z+=22*dt;const d=o.z-distance;
      if(!shield&&Math.abs(d)<9&&Math.abs(o.lane-lane)<.27){dents++;speed=23;shield=1.6;Arcade.fx.impact(7);Arcade.sound('hit');}}
    traffic=traffic.filter(o=>o.z>distance-20);
    if(distance>=length){Arcade.setScore(1000+Math.ceil(Math.max(0,time)*40)+200*(3-dents));Arcade.end('Befutottál a hegyi célba!');}
    else if(time<=0||dents>=3)Arcade.end(time<=0?'Lejárt a szakaszidő.':'A kocsi szervizre szorul.');}
  function draw(){s.sky('#505e9b','#ffc18f');s.disc(535,83,37,'#ffdea4');
    for(let j=0;j<2;j++){let ridge=[[0,155]];for(let i=0;i<=720;i+=8)ridge.push([i,115+j*15+24*Math.sin(i/77+j)+15*Math.sin(i/36+j)]);s.poly([...ridge,[720,160],[0,160]],j?'#514c65':'#79718b');}
    for(let y=150;y<440;y+=2){const z=(y-148)/292,range=32/Math.max(.018,z),cx=center(z),half=22+z*258;
      const stripe=Math.floor((distance+range)/11)%2;s.rect(0,y,720,2,stripe?'#536955':'#5b7058');
      s.rect(cx-half-8*z,y,2*half+16*z,2,stripe?'#fff1c8':'#d78371');s.rect(cx-half,y,half*2,2,stripe?'#414455':'#444858');
      if(!stripe)for(const d of [-1,1])s.rect(cx+d*half/3,y,1+3*z,2,'#efe5c3');}
    for(let i=12;i>=0;i--){
      const mark=Math.floor(distance/38)+i+1,range=mark*38-distance;
      const z=36/(range+34),half=22+z*258,height=130*z;
      for(const sign of [-1,1]){
        const x=center(z)+sign*(half+z*(31+28*(1+Math.sin(mark*13+sign)))),y=148+292*z;
        s.rect(x-3*z,y-height*.3,6*z,height*.3,'#493f43');
        for(let branch=0;branch<3;branch++){
          const by=y-height*(.13+branch*.19),w=height*(.26-branch*.05);
          s.poly([[x-w,by],[x,by-height*.48],[x+w,by]],branch===2?'#40615e':'#334f51');
        }
      }
    }
    for(const o of [...traffic].sort((a,b)=>b.z-a.z)){let d=o.z-distance;if(d< -2)continue;let z=36/(Math.max(0,d)+40);car(center(z)+o.lane*(22+258*z),148+292*z,Math.max(.07,z*1.9),o.color);}
    if(!shield||Math.floor(shield*10)%2)car(center(.9)+lane*254,402,1.8,'#f16a62');
    Arcade.drawText('HÁGÓ  /  '+(distance/1000).toFixed(2)+' KM',20,29,18);Arcade.drawText(Math.ceil(time)+' mp   ·   '+Math.round(speed*3.6)+' km/h   ·   '+(3-dents)+' állapot',20,54,15,'#ffe5b5');}
  Arcade.mount({reset,update,draw});
})();
