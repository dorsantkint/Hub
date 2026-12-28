'use strict';{
const $=i=>document.getElementById(i),LIM=1800,NV=10;
const S=Object.fromEntries(Object.entries({economie:'Économie',technologie:'Technologie',geopolitique:'Géopolitique',culture:'Culture',sport:'Sport',sciences:'Sciences',neige:'Neige',course:'Course',planete:'Planète',auto:'Auto'}).map(([k,v])=>[k,[v]]));
/* Thèmes du fil Infos ; les autres ne servent qu'aux vidéos */
const NEWS=['economie','technologie','geopolitique','culture','sport','sciences'],OLD={monde:'geopolitique',neige:'sport',course:'sport',planete:'sciences',auto:'technologie'};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s??'').replace(/« /g,'«\u00a0').replace(/ ([»?!:;])/g,'\u00a0$1').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),url=u=>/^https:\/\//.test(u)?esc(u):'#';
let off=get('fil-off',[]),kept=get('fil-kept',[]),seen=new Set(get('fil-vues',[])),pick=get('fil-jour',{}),t=get('fil-temps',{}),all=[],loaded=false;
if(t.jour!==today())t={jour:today(),sec:0};
const day=p=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(p.date);if(!m)return'';const d=new Date(+m[1],m[2]-1,+m[3]),o=p.approx?{month:'long',year:'numeric'}:{day:'numeric',month:'long'};if(!p.approx&&d.getFullYear()!==new Date().getFullYear())o.year='numeric';return d.toLocaleDateString('fr-BE',o)};
const flat=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
let ch=[],masq=new Set(get('fil-masq',[]));
const chaine=p=>{const x=flat(p.source);return ch.find(c=>flat(c.nom)===x||c.id===x)};
const paused=p=>{const c=chaine(p);return!!c&&masq.has(flat(c.nom))};
const byDate=(a,b)=>String(b.date).localeCompare(String(a.date));
const uniq=l=>{const s=new Set();return l.filter(p=>!s.has(p.url)&&s.add(p.url))};
const norme=p=>p.type==='article'&&OLD[p.sujet]?{...p,sujet:OLD[p.sujet]}:p;
const pool=k=>uniq(all.map(norme).filter(p=>p.type==='video'||NEWS.includes(p.sujet))).filter(p=>p.type===k&&!(k==='video'&&paused(p))).sort(byDate);
const find=i=>[...all,...kept].find(p=>p.id===i);
function card(p){const k=S[p.sujet]?p.sujet:'geopolitique',vid=p.type==='video',kp=kept.some(x=>x.id===p.id),d=day(p);
return `<article><div class="who">${Visuels.mini(p.visuel,k,p.id)}<div><b>${esc(vid&&chaine(p)?.nom||p.source)}</b><small>${S[k][0]}${d?', '+d:''}${p.duree?', '+esc(p.duree):''}</small></div></div><a class="art" data-o="${esc(p.id)}" href="${url(p.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 390 320" aria-hidden="true">${Visuels.dessin(p.visuel,k,p.id,vid)}</svg><h3>${esc(p.titre)}</h3></a><p class="txt">${esc(p.resume)}</p><div class="act"><a class="go" data-o="${esc(p.id)}" href="${url(p.url)}" target="_blank" rel="noopener">${vid?'Regarder':"Lire l'article"}</a>${vid?`<button class="keep" data-s="${esc(p.id)}">Déjà vue</button>`:''}<button class="keep" data-k="${esc(p.id)}" aria-pressed="${kp}">${kp?'Gardé':'Garder'}</button></div></article>`}
function news(){$('chips').innerHTML=NEWS.map(k=>`<button id="t-${k}" data-t="${k}" aria-pressed="${!off.includes(k)}">${S[k][0]}</button>`).join('');
const l=pool('article').filter(p=>!off.includes(p.sujet));
$('news').innerHTML=l.map(card).join('')||'<p class="msg">Aucun article pour ces sujets. Réactive un sujet ci-dessus.</p>'}
function choose(){if(!loaded)return;const v=pool('video');if(pick.jour!==today())pick={jour:today(),n:NV,ids:v.filter(p=>!seen.has(p.id)).slice(0,NV).map(p=>p.id)};
else if(pick.n!==NV){pick.n=NV;for(const p of v)if(pick.ids.length<NV&&!seen.has(p.id)&&!pick.ids.includes(p.id))pick.ids.push(p.id);savePick()}
pick.ids=pick.ids.filter(i=>v.some(p=>p.id===i));put('fil-jour',pick)}
function vids(){if(!loaded)return;const l=pick.ids.map(find).filter(Boolean);$('vids').innerHTML=l.map(card).join('');
$('vmsg').textContent=l.length?l.length+(l.length>1?' vidéos':' vidéo')+" pour aujourd'hui, que tu n'as pas encore vues.":"Plus de vidéo inédite pour le moment. Reviens après la prochaine mise à jour, vers 8h ou 14h."}
function keeps(){$('kept').innerHTML=kept.length?'<div class="h"><h2>Gardé pour plus tard</h2></div><ul>'+kept.map(p=>`<li><a href="${url(p.url)}" target="_blank" rel="noopener">${esc(p.titre)}</a></li>`).join('')+'</ul>':'<p class="msg">Rien pour le moment. Touche « Garder » sous une publication pour la retrouver ici.</p>'}
/* Tout reste dans ce navigateur : aucune donnée n'est envoyée. */
const mark=i=>{if(seen.has(i))return;seen.add(i);put('fil-vues',[...seen])};
const savePick=()=>{put('fil-jour',pick)};
/* Mes chaînes : la liste vient de chaines.json, le masquage reste local */
function chaines(){$('chs').innerHTML=[...ch].sort((a,b)=>a.nom.localeCompare(b.nom,'fr')).map(c=>{const m=masq.has(flat(c.nom));return `<div class="ch"><div><a href="${url(c.url)}" target="_blank" rel="noopener">${esc(c.nom)}</a></div><div class="lv" role="group" aria-label="${esc(c.nom)}"><button data-c="${esc(flat(c.nom))}" data-l="0" aria-pressed="${!m}">Afficher</button><button data-c="${esc(flat(c.nom))}" data-l="1" aria-pressed="${m}">Masquer</button></div></div>`}).join('')||'<p class="msg">La liste des chaînes n\'a pas pu se charger.</p>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const{c,l}=b.dataset;l==='1'?masq.add(c):masq.delete(c);put('fil-masq',[...masq]);if(loaded){pick.n=0;choose();vids()}chaines();[...document.querySelectorAll('[data-l]')].find(x=>x.dataset.c===c&&x.dataset.l===l)?.focus()});
/* Limite de 30 minutes */
function clock(){const l=Math.max(0,LIM-t.sec),m=Math.ceil(l/60);$('left').textContent=l?m+' min restantes':'Temps écoulé';$('bar').firstChild.style.width=Math.min(100,t.sec/LIM*100)+'%';
const s=!l;if(s!==!$('stop').hidden){$('stop').hidden=!s;document.querySelector('main').inert=document.querySelector('nav').inert=s;document.body.style.overflow=s?'hidden':'';if(s)$('st').focus()}}
const saveT=()=>{const o=get('fil-temps',{});if(o.jour===t.jour)t.sec=Math.max(t.sec,o.sec||0);put('fil-temps',t)};
let last=Date.now();setInterval(()=>{const n=Date.now(),d=Math.min(3,(n-last)/1000);last=n;if(document.hidden)return;
if(t.jour!==today()){t={jour:today(),sec:0};choose();vids()}
if(t.sec<LIM){const a=t.sec;t.sec+=d;if(Math.floor(a/10)!==Math.floor(t.sec/10)||t.sec>=LIM)saveT()}clock()},1000);
document.addEventListener('visibilitychange',()=>{last=Date.now();if(document.hidden)saveT()});
document.addEventListener('click',e=>{const c=s=>e.target.closest(s);let b;
if(b=c('[data-t]')){const x=b.dataset.t;off=off.includes(x)?off.filter(y=>y!==x):[...off,x];put('fil-off',off);const sx=$('chips').scrollLeft;news();$('chips').scrollLeft=sx;$('t-'+x).focus({preventScroll:true})}
if(b=c('[data-k]')){const i=b.dataset.k,had=kept.some(p=>p.id===i);kept=had?kept.filter(p=>p.id!==i):[...kept,find(i)];put('fil-kept',kept);b.setAttribute('aria-pressed',!had);b.textContent=had?'Garder':'Gardé';keeps()}
if(b=c('[data-o]')){if(find(b.dataset.o)?.type==='video')mark(b.dataset.o)}
if(b=c('[data-s]')){const i=b.dataset.s,n=pick.ids.indexOf(i);mark(i);const nx=pool('video').find(p=>!seen.has(p.id)&&!pick.ids.includes(p.id));pick.ids.splice(n,1,...(nx?[nx.id]:[]));savePick();vids()}});
function route(){const L=['infos','youtube','chaines','gardes'],h=L.includes(location.hash.slice(1))?location.hash.slice(1):'infos';for(const s of L)$(s).hidden=s!==h;document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+(h==='chaines'?'youtube':h)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)}
addEventListener('hashchange',route);route();clock();keeps();chaines();
let lu=0;
const lire=()=>{lu=Date.now();return Promise.all([fetch('feed.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}),fetch('chaines.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[])]).then(([d,c])=>{const neuf=JSON.stringify(d)!==JSON.stringify(all);all=d;ch=c;chaines();if(neuf||!loaded){loaded=true;choose();news();vids()}})};
lire().catch(()=>{$('news').innerHTML='<p class="msg">Le fil n\'a pas pu se charger. Vérifie ta connexion, puis rouvre Hub.</p>'});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lu>18e5)lire().catch(()=>{})});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}