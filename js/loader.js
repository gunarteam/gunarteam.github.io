
// A betöltő nem vár a külső videókra vagy képekre; hiba esetén is eltűnik.
(()=>{
 if(window.__gunarLoaderInitialized)return;window.__gunarLoaderInitialized=true;
 const loader=document.getElementById('site-loader');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const start=performance.now();
 let finished=false;
 loader.hidden=false;document.documentElement.classList.add('site-loading');
 const finish=()=>{
  if(finished)return;finished=true;
  loader.classList.add('is-ready');
  document.documentElement.classList.remove('site-loading');
  setTimeout(()=>{loader.hidden=true;},reduced?0:450);
 };
 const ready=()=>setTimeout(finish,Math.max(0,(reduced?0:850)-(performance.now()-start)));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 setTimeout(finish,3000);
})();
