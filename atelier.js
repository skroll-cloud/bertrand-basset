// Atelier Basset — menu, mots-clés, carrousel, avis, vidéo au clic (maquette du 10 déc. 2026)
(function(){
  var panels=[].slice.call(document.querySelectorAll('.panel'));
  var ids=panels.map(function(p){return p.id});
  var tags=document.querySelector('.tags');
  function montre(id,defile){
    if(ids.indexOf(id)<0) id='portrait';
    var g=document.getElementById(id).dataset.g;
    panels.forEach(function(p){p.hidden=(p.id!==id)});
    var visible=false;
    document.querySelectorAll('.tags .rang').forEach(function(r){r.hidden=(r.dataset.g!==g); if(!r.hidden) visible=true;});
    tags.hidden=!visible;
    document.querySelectorAll('.tags a').forEach(function(a){a.classList.toggle('ici',a.dataset.p===id)});
    document.querySelectorAll('.menu a').forEach(function(a){a.classList.toggle('ici',a.dataset.g===g)});
    if(defile){
      function haut(){var b=document.querySelector('.pleine.nue');return b.getBoundingClientRect().bottom+window.scrollY-64}
      requestAnimationFrame(function(){window.scrollTo(0,haut());setTimeout(function(){window.scrollTo(0,haut())},60);});
    }
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[data-p], .menu a[data-g]'); if(!a) return;
    var id=a.dataset.p||(a.getAttribute('href').split('#')[1]); if(!id||ids.indexOf(id)<0) return;
    e.preventDefault(); history.replaceState(null,'','#'+id); montre(id,true);
  });
  window.addEventListener('hashchange',function(){montre(location.hash.slice(1),true)});
  montre(location.hash.slice(1)||'portrait',!!location.hash);

  document.querySelectorAll('.carr').forEach(function(c){
    var s=c.querySelector('.carrousel'), touche=false;
    function pas(){var i=s.querySelector('img');return (i?i.getBoundingClientRect().width:400)+12}
    function va(d){
      if(d>0 && s.scrollLeft+s.clientWidth>=s.scrollWidth-4) s.scrollTo({left:0,behavior:'smooth'});
      else s.scrollBy({left:d*pas(),behavior:'smooth'});
    }
    c.querySelector('.prev').onclick=function(){touche=true;va(-1)};
    c.querySelector('.next').onclick=function(){touche=true;va(1)};
    s.addEventListener('pointerdown',function(){touche=true});
    setInterval(function(){if(!touche && !document.hidden && !c.closest('.panel').hidden) va(1)},3500);
  });

  document.querySelectorAll('.defile').forEach(function(d){
    var q=[].slice.call(d.querySelectorAll('blockquote')), i=0, touche=false;
    function va(n){i=(i+n+q.length)%q.length; q.forEach(function(b,k){b.hidden=(k!==i)});}
    d.querySelector('.prev').onclick=function(){touche=true;va(-1)};
    d.querySelector('.next').onclick=function(){touche=true;va(1)};
    setInterval(function(){if(!touche && !document.hidden && !d.closest('.panel').hidden) va(1)},6000);
  });

  document.querySelectorAll('.video.clic').forEach(function(v){
    v.addEventListener('click',function(){
      var f=document.createElement('iframe'); f.src=v.dataset.src; f.allow='autoplay; fullscreen; picture-in-picture'; f.allowFullscreen=true;
      v.innerHTML=''; v.appendChild(f); v.classList.add('joue');
    });
  });
})();