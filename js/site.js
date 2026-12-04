
(()=>{
 if(window.__gunarSiteInitialized)return;window.__gunarSiteInitialized=true;
 function cleanDuplicateShell(){
   for(const selector of ['body > header','body > main','body > footer','body > .site-game-bg','body > .site-loader','body > .skip','body > svg.def','body > header > #site-menu','body > header > #menu-toggle']){
     const matches=document.querySelectorAll(selector);
     for(const duplicate of Array.from(matches).slice(1))duplicate.remove();
   }
   const seen=new Set();
   for(const section of document.querySelectorAll('body > main#tartalom > section')){
     if(section.id && seen.has(section.id))section.remove();
     else if(section.id)seen.add(section.id);
   }
 }
 cleanDuplicateShell();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cleanDuplicateShell,{once:true});


const $ = id => document.getElementById(id);
const player = $('player');
const channel = 'UC57k31GFhD3FlmSeSGmWyzw';
const platforms = {
  youtube: { title: 'Legutóbbi YouTube-videók', label: 'Összes videó a YouTube-on ↗', url: 'https://www.youtube.com/channel/'+channel+'/videos' },
  tiktok: { title: 'Legutóbbi TikTok-klipek', label: 'Megnyitás a TikTokon ↗', url: 'https://www.tiktok.com/@gamergunar' }
};
// Ellenőrzött induló videó, nem teljes vagy garantáltan friss lista.
const initialVideos = [{id:'Y4wfSLfeXHA',title:'Megvettem, letöltöttem, már csak várni kell 🥹 #magyar #gta #gta6 #gaming #gamergunar',published:'2026-11-13'}];
let currentPlatform = '', loadedAt = 0, pending = false, tiktokStarted = false, playerTrigger = null;
const hosted = /^https?:$/.test(location.protocol);
const uploads = "https://www.youtube.com/playlist?list=UU"+channel.slice(2);
const dateFormatter = new Intl.DateTimeFormat('hu-HU',{year:'numeric',month:'short',day:'numeric'});
function dateText(value){const d=new Date(value);return Number.isFinite(d.getTime())?dateFormatter.format(d):'';}
function el(tag, cls, text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}

function buildGameBackground(){
  const host=$('site-game-bg-grid');
  if(!host)return;
  const urls=[...document.querySelectorAll('.games-page .game-image')].map(img=>img.getAttribute('src')||img.dataset.alternate||'').filter(Boolean);
  const unique=[...new Set(urls)];
  if(!unique.length)return;
  const mobile=matchMedia('(max-width:580px)').matches;
  const tablet=matchMedia('(max-width:900px)').matches;
  const needed=mobile?12:tablet?16:20;
  const tiles=[];
  while(tiles.length<needed)tiles.push(...unique);
  host.replaceChildren();
  tiles.slice(0,needed).forEach((url,index)=>{
    const tile=document.createElement('span');
    tile.className='bg-game-tile';
    tile.style.backgroundImage=`url("${String(url).replace(/"/g,'\"')}")`;
    tile.style.backgroundPosition=`${50+((index%5)-2)*6}% ${50+((index%4)-1.5)*5}%`;
    host.append(tile);
  });
}

function external(url,text){const a=el('a','',text);a.href=url;a.target='_blank';a.rel='noopener';return a;}
function closePlayer(){player.replaceChildren();player.hidden=true;}
function openPlayer(video,trigger){
  if(!hosted){window.open(video?"https://www.youtube.com/watch?v="+video.id:uploads,"_blank","noopener");return;}
  closePlayer();playerTrigger=trigger||$("playlist-button");
  const bar=el('div','player-bar'),title=el('strong','',video?video.title:'YouTube – összes feltöltés');
  const close=el('button','action','Bezárás');close.type='button';close.onclick=()=>{closePlayer();if(playerTrigger?.isConnected)playerTrigger.focus();};
  bar.append(title,close);
  const frame=el('iframe','yt');frame.title=title.textContent;frame.allowFullscreen=true;
  frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src=video?'https://www.youtube-nocookie.com/embed/'+video.id+'?rel=0&autoplay=1':'https://www.youtube-nocookie.com/embed/videoseries?listType=playlist&list=UU'+channel.slice(2)+'&rel=0';
  const fallback=el('p','status','Nem indul a lejátszó? ');
  fallback.append(external(video?'https://www.youtube.com/watch?v='+video.id:'https://www.youtube.com/playlist?list=UU'+channel.slice(2),'Megnyitás a YouTube-on ↗'));
  player.append(bar,frame,fallback);player.hidden=false;player.scrollIntoView({block:'start'});close.focus({preventScroll:true});
}
function renderVideos(items){
  const grid=$('video-grid');grid.replaceChildren();
  for(const video of items){
    const card=el('article','video-card'),thumb=el('button','thumb');thumb.type='button';thumb.setAttribute('aria-label',(hosted?'Lejátszás: ':'Megnyitás a YouTube-on: ')+video.title);
    const img=el('img');img.src='https://i.ytimg.com/vi/'+video.id+'/hqdefault.jpg';img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();
    const play=el('span','play-icon','▶');play.setAttribute('aria-hidden','true');thumb.append(img,play);thumb.onclick=()=>openPlayer(video,thumb);
    const body=el('div','video-body'),heading=el('h4','',video.title),time=el('time','',dateText(video.published));time.dateTime=video.published||'';
    body.append(heading);if(time.textContent)body.append(time);body.append(external('https://www.youtube.com/watch?v='+video.id,'Megnyitás a YouTube-on ↗'));card.append(thumb,body);grid.append(card);
  }
}
const feedURL='https://www.youtube.com/feeds/videos.xml?channel_id='+channel;
const cacheKey='gg-videos-v2-'+channel;
function validVideos(items){
  if(!Array.isArray(items))return [];
  return [...new Map(items.filter(v=>v&&typeof v.id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(v.id)&&typeof v.title==='string'&&v.title.trim()&&typeof v.published==='string'&&Number.isFinite(Date.parse(v.published))).map(v=>[v.id,{id:v.id,title:v.title.slice(0,500),published:v.published}])).values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)).slice(0,15);
}
function readCache(){try{return validVideos(JSON.parse(localStorage.getItem(cacheKey)||'[]'));}catch{return [];}}
function writeCache(items){try{localStorage.setItem(cacheKey,JSON.stringify(items));}catch{}}
async function request(url,format){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),7000);try{const r=await fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return await r[format]();}finally{clearTimeout(timer);}}
function parseAtom(text){const xml=new DOMParser().parseFromString(text,'application/xml');return validVideos(Array.from(xml.getElementsByTagNameNS('http://www.w3.org/2005/Atom','entry'),e=>({id:e.getElementsByTagNameNS('http://www.youtube.com/xml/schemas/2015','videoId')[0]?.textContent,title:e.getElementsByTagNameNS('http://www.w3.org/2005/Atom','title')[0]?.textContent,published:e.getElementsByTagNameNS('http://www.w3.org/2005/Atom','published')[0]?.textContent})));}
async function rssJSON(){const data=await request('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feedURL),'json');if(data.status!=='ok')throw Error('RSS');return validVideos((data.items||[]).map(v=>{let id='';try{const u=new URL(v.link);if(u.hostname==='www.youtube.com'||u.hostname==='youtube.com')id=u.searchParams.get('v')||u.pathname.split('/').pop();else if(u.hostname==='youtu.be')id=u.pathname.slice(1);}catch{}return {id,title:v.title,published:String(v.pubDate||'').replace(' ','T').replace(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})$/,'$1Z')};}));}
async function rssXML(){return parseAtom(await request('https://proxy.cors.dev/'+feedURL,'text'));}
async function loadVideos(force=false){
  if(pending||(!force&&loadedAt&&Date.now()-loadedAt<300000))return;
  pending=true;$('refresh-videos').disabled=true;$('video-grid').setAttribute('aria-busy','true');
  const cached=readCache();if(!$('video-grid').children.length)renderVideos(cached.length?cached:initialVideos);
  $('video-status').textContent='Friss videók keresése… Addig a mentett lista látható.';
  try{const items=await Promise.any([rssJSON(),rssXML()].map(p=>p.then(items=>{if(!items.length)throw Error('Üres lista');return items;})));renderVideos(items);writeCache(items);loadedAt=Date.now();$('video-status').textContent=items.length+' videó • Frissítve: '+new Date().toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'})+' (a hírcsatorna késhet).';}
  catch{$('video-status').textContent='A friss lista most nem érhető el. A mentett vagy induló videókat mutatjuk. A teljes aktuális lista a YouTube-on nyitható meg.';}
  finally{pending=false;$('refresh-videos').disabled=false;$('video-grid').removeAttribute('aria-busy');}
}
function loadTikTok(){
  if(tiktokStarted)return;tiktokStarted=true;
  const host=$('tiktok-embed'),status=$('tiktok-status'),quote=el('blockquote','tiktok-embed');
  quote.setAttribute('cite',platforms.tiktok.url);quote.dataset.uniqueId='gamergunar';quote.dataset.embedType='creator';quote.dataset.embedFrom='oembed';
  const section=el('section');section.append(external(platforms.tiktok.url,'@gamergunar – TikTok-klipek'));quote.append(section);host.append(quote);
  const observer=new MutationObserver(()=>{if(host.querySelector('iframe')){status.textContent='A TikTok beágyazása elindult. Ha a klipek nem látszanak, nyisd meg a profilt.';observer.disconnect();clearTimeout(timer);}});
  observer.observe(host,{childList:true,subtree:true});
  const timer=setTimeout(()=>{status.textContent='Ha nem töltődtek be a klipek, nyisd meg a TikTok-profilt.';$('retry-tiktok').hidden=false;observer.disconnect();},10000);
  const script=el('script');script.async=true;script.src='https://www.tiktok.com/embed.js';script.onerror=()=>{clearTimeout(timer);observer.disconnect();status.textContent='A TikTok beágyazása nem tölthető be. A profil közvetlenül megnyitható.';$('retry-tiktok').hidden=false;};document.body.append(script);
}
const menuToggle=$('menu-toggle'), siteMenu=$('site-menu');
function setMenu(open,focusToggle=false){siteMenu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Menü bezárása':'Menü megnyitása');if(focusToggle)menuToggle.focus();}
menuToggle.addEventListener('click',()=>setMenu(siteMenu.hidden));
siteMenu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
document.addEventListener('pointerdown',e=>{if(!siteMenu.hidden&&!siteMenu.contains(e.target)&&!menuToggle.contains(e.target))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!siteMenu.hidden){setMenu(false,true);e.preventDefault();}});
let arcadeFrame=null, arcadeActive=false;
function syncArcade(active){arcadeActive=active;if(!active&&arcadeFrame){arcadeFrame.remove();arcadeFrame=null;}if(active&&!arcadeFrame){$('arcade-host').append($('arcade-template').content.cloneNode(true));arcadeFrame=$('arcade-frame');arcadeFrame.addEventListener('load',()=>arcadeFrame.contentWindow?.postMessage({type:'gunar-game-visibility',active:arcadeActive},'*'));}if(arcadeFrame)arcadeFrame.contentWindow?.postMessage({type:'gunar-game-visibility',active},'*');}
$('arcade-full').addEventListener('click',async()=>{if(!arcadeFrame)return;try{if(document.fullscreenElement)await document.exitFullscreen();else await arcadeFrame.requestFullscreen();}catch{ $('arcade-full').textContent='Használd a játékon belüli teljes képernyő gombot'; }});

function route(){
  setMenu(false);
  const hash=location.hash;
  const platform=hash==='#videok/tiktok'||hash==='#tiktok'?'tiktok':
    ['#videok','#videok/youtube','#youtube'].includes(hash)?'youtube':'';
  const page=platform?'videok':hash==='#csatornak'?'csatornak':hash==='#jatekok'?'jatekok':hash==='#jatekhub'?'jatekhub':hash==='#tojaskaland'?'tojaskaland':'kezdolap';
  closePlayer();currentPlatform=platform;
  const selected=document.getElementById(page);
  for(const section of $('tartalom').querySelectorAll(':scope > section')) {
    const active=section===selected;
    section.hidden=!active;
    section.classList.toggle('page-active',active);
  }
  syncArcade(page==='tojaskaland');
  $('youtube-panel').hidden=platform!=='youtube';$('tiktok-panel').hidden=platform!=='tiktok';
  const navHash=platform==='tiktok'?'#videok/tiktok':platform==='youtube'?'#videok':'#'+page;
  for(const a of document.querySelectorAll('#site-menu a,[data-feed]')){
    const active=a.dataset.feed?a.dataset.feed===platform:a.hash===navHash||(page==='tojaskaland'&&a.hash==='#jatekhub');
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  const label=platform==='youtube'?'YouTube-videók':platform==='tiktok'?'TikTok-klipek':page==='csatornak'?'Közösségi csatornák':page==='jatekok'?'Játékok':page==='jatekhub'?'JátékHub':page==='tojaskaland'?'Tojáskaland':'Kezdőlap';
  document.title='Gamer Gúnár | '+label;
  if(platform){
    const info=platforms[platform];$('media-title').textContent=label;$('feed-title').textContent=info.title;$('feed-link').href=info.url;$('feed-link').textContent=info.label;
    if(platform==='youtube')loadVideos();else loadTikTok();
  }
  window.scrollTo({top:0,behavior:'instant'});
}
const gameFilters = document.querySelectorAll('[data-game-filter]');
for(const button of gameFilters) button.addEventListener('click',()=>{
 const filter=button.dataset.gameFilter;
 for(const b of gameFilters)b.setAttribute('aria-pressed',String(b===button));
 let count=0;
 for(const card of document.querySelectorAll('[data-game-status]')){card.hidden=filter!=='all'&&card.dataset.gameStatus!==filter;if(!card.hidden)count++;}
 for(const group of document.querySelectorAll('[data-game-group]'))group.hidden=!group.querySelector('.game-card:not([hidden])');
 $('game-result').textContent=count+' játék';
});
$('refresh-videos').addEventListener('click',()=>loadVideos(true));$('playlist-button').addEventListener('click',()=>openPlayer(null,$('playlist-button')));
$('retry-tiktok').addEventListener('click',()=>location.reload());
if(!hosted)$('playlist-button').textContent='Összes feltöltés a YouTube-on ↗';
addEventListener('keydown',event=>{if(event.key==='Escape'&&!player.hidden){closePlayer();if(playerTrigger?.isConnected)playerTrigger.focus();}});
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();$('tartalom').focus();$('tartalom').scrollIntoView();});
addEventListener('hashchange',()=>{route();$('tartalom').focus({preventScroll:true});});buildGameBackground();addEventListener('resize',()=>{clearTimeout(window.__gunarBgResize);window.__gunarBgResize=setTimeout(buildGameBackground,140);});route();
setInterval(()=>{if(!document.hidden&&currentPlatform==='youtube')loadVideos();},300000);

})();
