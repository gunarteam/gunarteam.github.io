// The same input handlers serve keyboards, touch controls and standard gamepads.
(()=>{
  if(!navigator.getGamepads)return;
  const game=document.body.dataset.game||'egg';
  const actions={
    space:['Space','KeyX'],horror:['ShiftLeft','KeyX'],city:['Space','ShiftLeft'],
    rhythm:['ArrowDown','ArrowRight','ArrowLeft','ArrowUp'],tetris:['ArrowUp','Space','KeyC'],
    ice:['KeyX'],cargo:['KeyX'],egg:['Space','KeyX','ShiftLeft']
  };
  const buttonKeys=actions[game]||['Space','KeyX'];let previous=new Set(),lastPause=false;
  function send(key,down){window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:key,bubbles:true,cancelable:true}));}
  function input(){
    let pad;try{pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard');}catch{return;}
    const current=new Set(),overlay=document.querySelector('#overlay');
    const active=overlay.hidden&&document.hasFocus()&&!document.hidden;
    if(pad&&active){
      const on=n=>pad.buttons[n]?.pressed;
      if(on(12)||pad.axes[1]<-.4)current.add('ArrowUp');
      if(on(13)||pad.axes[1]>.4)current.add('ArrowDown');
      if(on(14)||pad.axes[0]<-.4)current.add('ArrowLeft');
      if(on(15)||pad.axes[0]>.4)current.add('ArrowRight');
      buttonKeys.forEach((key,i)=>{if(on(i))current.add(key);});
    }
    for(const k of previous)if(!current.has(k))send(k,false);
    for(const k of current)if(!previous.has(k))send(k,true);
    const pause=!!pad?.buttons[9]?.pressed;
    if(pause&&!lastPause&&document.hasFocus()&&(active||document.querySelector('#resume,[data-action="resume"]')))(active?document.querySelector('#pause'):document.querySelector('#resume,[data-action="resume"]')).click();
    previous=current;lastPause=pause;requestAnimationFrame(input);
  }
  window.addEventListener('gamepadconnected',()=>requestAnimationFrame(input),{once:true});
})();
