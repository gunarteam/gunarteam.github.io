(()=>{
  const dialog=document.querySelector('#trailer-dialog');
  const screen=document.querySelector('#trailer-screen');
  const status=document.querySelector('#trailer-status');
  let trigger, current;
  function stop(){
    if(!current)return;
    const video=current;
    current=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    screen.replaceChildren();
  }
  for(const button of document.querySelectorAll('button[data-trailer]')){
    button.addEventListener('click',()=>{
      stop();
      trigger=button;
      const title=button.closest('article').querySelector('h3').textContent+' – '+button.textContent.slice(2);
      document.querySelector('#trailer-title').textContent=title;
      status.hidden=true;
      const video=document.createElement('video');
      current=video;
      video.controls=true;
      video.playsInline=true;
      video.setAttribute('aria-label',title);
      video.addEventListener('error',()=>{
        if(current!==video)return;
        status.textContent='Az előzetes nem tölthető be. Ellenőrizd a fájl nevét és MP4-kódolását: '+button.dataset.trailer;
        status.hidden=false;
      });
      screen.replaceChildren(video);
      dialog.showModal();
      video.src=button.dataset.trailer;
      video.play().catch(()=>{}); // Playback can also be started with the native controls.
    });
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{stop();if(trigger?.getClientRects().length)trigger.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  addEventListener('hashchange',()=>{if(dialog.open)dialog.close();});
})();
