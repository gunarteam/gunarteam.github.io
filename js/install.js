(()=>{
  if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
  const install=document.querySelector('#install-hub'),state=document.querySelector('#offline-status');
  addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();install.hidden=false;
    install.onclick=async()=>{await event.prompt();await event.userChoice;install.hidden=true;};
  });
  addEventListener('appinstalled',()=>{install.hidden=true;});
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    state.textContent='Mind a 40 játék elérhető offline ezen az eszközön.';
  }).catch(()=>{state.textContent='Az offline mentés nem sikerült.';});
})();
