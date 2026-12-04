window.Scene=(()=>{
  const {ctx:c}=Arcade;
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  function poly(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
  function sky(top,bottom){let g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,top);g.addColorStop(1,bottom);rect(0,0,720,440,g);}
  function held(...keys){return keys.some(k=>Arcade.keys.has(k));}
  function axis(negative,positive){return Number(held(...positive))-Number(held(...negative));}
  return {c,rect,disc,poly,sky,held,axis,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    horizontal:()=>axis(['ArrowLeft','KeyA'],['ArrowRight','KeyD']),vertical:()=>axis(['ArrowUp','KeyW'],['ArrowDown','KeyS'])};
})();
