(()=>{
  const s=Scene;let stage,x,y,vx,vy,angle,fuel,pad,burn;
  function load(){x=100+(stage%2)*480;y=62;vx=0;vy=4;angle=0;fuel=100;burn=false;pad=stage%2?175:535;
    Arcade.status('Fordulás: ← → · hajtómű: ↑ vagy Space · leszállás: függőlegesen 42, oldalra 25 alatt.');}
  function ground(x){let edge=Math.max(0,Math.abs(x-pad)-(65-stage*6));return 365-Math.min(edge/60,1)*(42+30*Math.sin(x*.022+stage)+18*Math.cos(x*.047));}
  function update(dt){angle=s.clamp(angle+s.horizontal()*1.8*dt,-1.15,1.15);burn=fuel>0&&s.held('ArrowUp','KeyW','Space');
    if(burn){vx+=Math.sin(angle)*88*dt;vy-=Math.cos(angle)*88*dt;fuel=Math.max(0,fuel-6*dt);}
    vy+=(29+stage*2)*dt;x+=vx*dt;y+=vy*dt;
    if(x<12||x>708||y<0){Arcade.end('Elhagytad a leszállózónát.');return;}
    if(y+13>=ground(x)){
      if(Math.abs(x-pad)<51-stage*6&&Math.abs(vx)<25&&vy<42&&Math.abs(angle)<.28){
        Arcade.setScore(Arcade.score+600+Math.round(fuel*5));if(stage===4)Arcade.end('A negyedik modul is földet ért!');else{stage++;load();}
      }else Arcade.end('Kemény landolás. Fékezz korábban!');}}
  function draw(){s.sky('#09132c','#57517e');for(let i=0;i<80;i++)s.disc(i*173%720,i*83%245,1+i%2*.5,'#e1ebff');
    s.disc(596,88,41,'#d7c6a9');s.disc(607,77,11,'#bdad9e');s.disc(579,100,6,'#bdad9e');
    let ridge=[];for(let i=0;i<=720;i+=5)ridge.push([i,ground(i)]);s.poly([...ridge,[720,440],[0,440]],'#403c55');
    for(let i=0;i<65;i++){const xx=i*97%720;s.rect(xx,ground(xx)+9+i*7%40,4+i%12,2,'#645b72');}
    s.rect(pad-65+stage*6,363,130-stage*12,5,'#92f3ce');for(const end of [-1,1]){const xx=pad+end*(65-stage*6);s.rect(xx,346,2,18,'#c4b897');s.disc(xx,345,3,'#ffcd81');}
    s.c.save();s.c.translate(x,y);s.c.rotate(angle);if(burn)s.poly([[-5,7],[0,26+Math.sin(y)*4],[5,7]],'#ffa66b');
    s.poly([[-12,6],[-8,-8],[0,-15],[8,-8],[12,6]],'#fbe5bf');s.rect(-6,-6,12,7,'#448999');
    s.poly([[-8,4],[-14,13],[-9,13],[-4,4]],'#aaa8b3');s.poly([[8,4],[14,13],[9,13],[4,4]],'#aaa8b3');s.c.restore();
    Arcade.drawText('SELENE  /  0'+stage,18,30,18,'#d8eaff');Arcade.drawText('ÜZEMANYAG '+Math.ceil(fuel)+'%     ↓ '+Math.round(vy)+'     → '+Math.round(vx),18,418,16,'#f9dfae');}
  Arcade.mount({reset(){stage=1;load();},update,draw});
})();
