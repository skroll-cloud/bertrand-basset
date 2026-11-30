/* lecteur de série : une image à la fois, flèches, son quand l'entretien existe.
   Plusieurs lecteurs peuvent vivre sur une page ; dans une ligne dépliable, le lecteur ne charge qu'à l'ouverture.
   Depuis le 30 nov. 2026 : toucher une photo l'ouvre en plein écran, dans une marie-louise blanche (demande de Bertrand :
   « ce que je vends, c'est de la photo »). Vaut pour les lecteurs de série et pour toute image placée dans un [data-agrandir]. */
(function(){
var actif=null;

/* ---- plein écran ---- */
var CSS='html.agrandi{overflow:hidden}'
+'[data-agrandir] img,.visionneuse .img img{cursor:zoom-in}'
+'.agrandir{position:fixed;inset:0;z-index:1000;background:var(--papier,#f8f7f3);color:var(--encre,#0a0a0a);display:flex;align-items:center;justify-content:center;padding:clamp(14px,3vw,40px);touch-action:pan-y;-webkit-user-select:none;user-select:none}'
+'.agrandir[hidden]{display:none}'
+'.agrandir figure{margin:0;display:flex;flex-direction:column;align-items:center;max-width:100%}'
+'.agrandir .cadre{background:#fff;padding:clamp(12px,3.4vw,46px);box-shadow:0 0 0 1px rgba(10,10,10,.14),0 40px 70px -40px rgba(0,0,0,.35);line-height:0}'
+'.agrandir img{display:block;width:auto;height:auto;max-width:calc(100vw - 2*clamp(14px,3vw,40px) - 2*clamp(12px,3.4vw,46px));max-height:calc(100vh - 2*clamp(14px,3vw,40px) - 2*clamp(12px,3.4vw,46px) - 58px);object-fit:contain;transition:opacity .35s}'
+'.agrandir figcaption{margin-top:16px;font:300 14px/1.5 var(--sans,"IBM Plex Sans",system-ui,sans-serif);display:flex;gap:18px;align-items:baseline;max-width:100%;min-height:22px}'
+'.agrandir .cap span{color:var(--gris,#8b8a85)}'
+'.agrandir .cnt{font-weight:400;font-size:11px;letter-spacing:.24em;color:var(--gris,#8b8a85);white-space:nowrap}'
+'.agrandir button{position:absolute;background:none;border:0;color:inherit;cursor:pointer;font:200 46px/1 var(--sans,"IBM Plex Sans",system-ui,sans-serif);opacity:.45;padding:10px 16px;transition:opacity .2s}'
+'.agrandir button:hover{opacity:1}'
+'.agrandir .fermer{top:6px;right:8px;font-size:38px}'
+'.agrandir .av{left:2px;top:50%;transform:translateY(-50%)}.agrandir .ap{right:2px;top:50%;transform:translateY(-50%)}'
+'@media(max-width:700px){.agrandir .av,.agrandir .ap{display:none}.agrandir .cadre{padding:clamp(10px,3vw,16px)}}'
+'.shozo .agrandir{background:#2e3620;color:#ece9df}.shozo .agrandir .cap span,.shozo .agrandir .cnt{color:#b9b6a6}.shozo .agrandir .cadre{box-shadow:0 40px 70px -40px rgba(0,0,0,.6)}'
+'.visionneuse .legende .agr{font:inherit;font-weight:400;font-size:11.5px;letter-spacing:.24em;text-transform:uppercase;background:none;border:0;color:var(--gris);cursor:pointer;padding:4px 0 0;margin-left:18px;white-space:nowrap}';
var L,liste=[],idx=0,retour=null,jetonL=0;
function creer(){
  if(L)return L;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  L=document.createElement('div');L.className='agrandir';L.hidden=true;L.setAttribute('role','dialog');L.setAttribute('aria-label','Photo en plein écran');
  L.innerHTML='<button class="fermer" aria-label="Fermer">×</button><button class="av" aria-label="Précédente">‹</button><button class="ap" aria-label="Suivante">›</button><figure><div class="cadre"><img alt=""></div><figcaption><span class="cap"></span><span class="cnt"></span></figcaption></figure>';
  document.body.appendChild(L);
  L.querySelector('.fermer').onclick=function(e){e.stopPropagation();fermer()};
  L.querySelector('.av').onclick=function(e){e.stopPropagation();aller(-1)};
  L.querySelector('.ap').onclick=function(e){e.stopPropagation();aller(1)};
  L.addEventListener('click',function(e){if(!e.target.closest('.cadre'))fermer()});
  var x0=null,y0=null;
  L.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  L.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)aller(dx<0?1:-1);else if(dy>90&&Math.abs(dy)>Math.abs(dx)*1.5)fermer()},{passive:true});
  addEventListener('popstate',function(){if(!L.hidden)fermer(true)});
  return L;
}
function legende(el,t){el.textContent='';var p=(t||'').split(/ · |, /);el.appendChild(document.createTextNode(p[0]));if(p.length>1){var g=document.createElement('span');g.textContent=' · '+p.slice(1).join(' · ');el.appendChild(g)}}
function montrer(){
  var d=liste[idx],img=L.querySelector('img'),j=++jetonL;
  img.style.opacity=0;var n=new Image();n.onload=function(){if(j!==jetonL)return;img.src=d.src;img.alt=d.cap||'';img.style.opacity=1};n.src=d.src;
  legende(L.querySelector('.cap'),d.cap);L.querySelector('.cnt').textContent=liste.length>1?(idx+1)+' / '+liste.length:'';
  L.querySelector('.av').hidden=L.querySelector('.ap').hidden=liste.length<2;
  if(retour)retour(idx);
  [idx+1,idx-1].forEach(function(k){if(liste.length>1){var p=new Image();p.src=liste[(k+liste.length)%liste.length].src}});
}
function aller(k){if(liste.length<2)return;idx=(idx+k+liste.length)%liste.length;montrer()}
function ouvrir(l,i,cb){creer();liste=l;idx=i||0;retour=cb||null;L.hidden=false;document.documentElement.classList.add('agrandi');try{history.pushState({agrandir:1},'')}catch(e){}montrer();L.querySelector('.fermer').focus()}
function fermer(depuisHistorique){if(!L||L.hidden)return;L.hidden=true;document.documentElement.classList.remove('agrandi');if(!depuisHistorique&&history.state&&history.state.agrandir){try{history.back()}catch(e){}}}
addEventListener('keydown',function(e){
  if(L&&!L.hidden){if(e.key==='Escape')fermer();if(e.key==='ArrowRight')aller(1);if(e.key==='ArrowLeft')aller(-1);return}
  if(!actif||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(e.key==='ArrowRight')actif.pas(1);if(e.key==='ArrowLeft')actif.pas(-1);
});
/* images libres : chaque [data-agrandir] est un groupe (on glisse de l'une à l'autre) */
[].forEach.call(document.querySelectorAll('[data-agrandir]'),function(g){
  var imgs=[].slice.call(g.querySelectorAll('img')).filter(function(im){return !im.closest('a')||im.closest('a').getAttribute('href')==='#'});
  imgs.forEach(function(im,i){im.addEventListener('click',function(e){e.preventDefault();ouvrir(imgs.map(function(x){return{src:x.currentSrc||x.src,cap:x.dataset.cap||(x.alt||'').split(/, /)[0]}}),i)})});
});
creer();

/* ---- lecteur de série ---- */
function monter(v){
  if(v.pas) return;
  var D=JSON.parse(v.querySelector('script[type="application/json"]').textContent),i=0,jeton=0;
  var img=v.querySelector('.img img'),cap=v.querySelector('.cap'),cnt=v.querySelector('.cnt'),son=v.querySelector('.son'),au=son&&son.querySelector('audio');
  function legende(t){cap.textContent='';var p=t.split(' · ');cap.appendChild(document.createTextNode(p[0]));if(p.length>1){var g=document.createElement('span');g.className='g';g.textContent=' '+p.slice(1).join(' · ');cap.appendChild(g)}}
  function show(){var d=D[i],j=++jeton;img.style.opacity=0;var n=new Image();n.onload=function(){if(j!==jeton)return;img.src=d.src;img.alt=d.cap;img.style.opacity=1};n.src=d.src;
    legende(d.cap);cnt.textContent=(i+1)+' / '+D.length;
    if(son){au.pause();if(d.audio){au.src=d.audio;son.hidden=false}else{au.removeAttribute('src');son.hidden=true}}}
  v.pas=function(k){actif=v;i=(i+k+D.length)%D.length;show()};
  v.querySelector('.prev').onclick=function(){v.pas(-1)};
  v.querySelector('.next').onclick=function(){v.pas(1)};
  function grand(){actif=v;ouvrir(D,i,function(k){if(k!==i){i=k;show()}})}
  img.onclick=grand;
  var agr=document.createElement('button');agr.className='agr';agr.type='button';agr.textContent='Plein écran';agr.onclick=grand;cnt.parentNode.appendChild(agr);
  if(D.length<2){v.querySelector('.prev').hidden=v.querySelector('.next').hidden=true}
  show();
}
[].forEach.call(document.querySelectorAll('.visionneuse'),function(v){
  var d=v.closest('details');
  if(!d){monter(v);actif=actif||v;return}
  d.addEventListener('toggle',function(){
    var a=v.querySelector('audio');
    if(d.open){monter(v);actif=v;d.scrollIntoView({behavior:'smooth',block:'start'})}
    else{if(a)a.pause();if(actif===v)actif=null}
  });
  if(d.open){monter(v);actif=v}
});
})();
