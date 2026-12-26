/* Transitions sans chargement.
   Projets : le header se déplie, les images descendent.
   À propos et Contact : la barre noire s'étend à toute la page et pousse les images. */
(function(){
var root=document.documentElement;
if(root.classList.contains('w-editor')||!window.fetch||!window.DOMParser||!root.animate||!history.pushState)return;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var MOVE=1100,EASE='cubic-bezier(.76,0,.18,1)',OUT='cubic-bezier(.16,1,.3,1)';
var cache={},layer=null,ticket=0;
/* version en ligne : une seule page, l'adresse des vues est dans #nom */
function norm(u){return '/'+new URL(u,location.href).hash.slice(1);}
function adresse(p){try{history.pushState({pv:p},'',p==='/'?location.pathname+location.search:'#'+p.slice(1));}catch(e){}}
var base='/',courant='/',baseTitle=document.title,isHome=!!document.querySelector('.project-grid');
var VUE='.project-view,.page-view';
var page=document.querySelector(isHome?'.page-wrap':VUE);
if(!page)return;
function small(){return innerWidth<992;}
function run(el,frames,ms,delay,ease){
  if(!el||reduce)return Promise.resolve();
  var a=el.animate(frames,{duration:ms,delay:delay||0,easing:ease||EASE,fill:'both'});
  return a.finished.then(function(){a.cancel();},function(){});
}
/* comme run(), mais l'élément garde son état final (sinon il réapparaît) jusqu'à release() */
var held=[];
function hold(el,frames,ms,delay,ease){
  if(!el||reduce)return;
  held.push(el.animate(frames,{duration:ms,delay:delay||0,easing:ease||EASE,fill:'both'}));
}
function release(){held.splice(0).forEach(function(a){a.cancel();});}
function load(p){
  if(!cache[p]){
    var t=document.querySelector('template[data-page="'+p.slice(1)+'"]');
    if(!t)return Promise.reject(new Error('no view'));
    var v=t.content.querySelector(VUE);
    v.querySelectorAll('.bento-item img').forEach(function(im,i){if(i<3){new Image().src=im.getAttribute('src');im.setAttribute('loading','eager');}});
    cache[p]=Promise.resolve({title:t.dataset.titre,view:v});
  }
  return cache[p];
}
/* si le téléphone refuse la lecture automatique (économie d'énergie), elle repart au premier toucher */
var refus=[];
function lire(v){var pr=v.play();if(pr)pr.catch(function(e){if(e.name==='NotAllowedError'&&refus.indexOf(v)<0)refus.push(v);});}
document.addEventListener('touchend',function(){refus.splice(0).forEach(function(v){if(v.isConnected&&v.vue)lire(v);});},{passive:true});
function media(scope,scroller){
  var vids=scope.querySelectorAll('video');if(!vids.length)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    e.target.vue=e.isIntersecting;if(!e.isIntersecting)e.target.pause();else if(!reduce)lire(e.target);
  });},{root:scroller||null,rootMargin:'200px'});
  vids.forEach(function(v){if(v.dataset.mobile&&small())v.src=v.dataset.mobile; /* version légère, s'il y en a une */
    v.muted=true;v.playsInline=true;v.loop=true;if(reduce)v.controls=true;io.observe(v);});
}
function all(l,q){return Array.prototype.slice.call(l.querySelectorAll(q));}
function words(l){return all(l,'.panel-title,.panel-tag,.panel-text>*,.vue-mot');}
/* limite la galerie à la partie visible pendant le mouvement */
function band(l,g){var s=l===page?scrollY:l.scrollTop,h=g.offsetHeight;return 'inset('+Math.min(s,h)+'px 0 '+Math.max(0,h-s-innerHeight)+'px 0)';}
function slide(l,from,to,ms){var g=l.querySelector('.project-gallery'),c=band(l,g);return run(g,[{transform:'translateY('+from+')',clipPath:c},{transform:'translateY('+to+')',clipPath:c}],ms);}
/* le texte se déplie de haut en bas */
function unfold(l,delay){words(l).forEach(function(t,i){run(t,[{opacity:0,clipPath:'inset(0 0 100% 0)',transform:'translateY(-18px)'},{opacity:1,clipPath:'inset(0 0 -10% 0)',transform:'none'}],750,delay+i*110,OUT);});}
/* le texte se replie, du bas vers le haut ; il reste caché jusqu'à la fin du mouvement */
function fold(l){
  words(l).reverse().forEach(function(t,i){
    var o=getComputedStyle(t).opacity;
    hold(t,[{opacity:o,clipPath:'inset(0 0 -10% 0)',transform:'none'},{opacity:0,clipPath:'inset(0 0 100% 0)',transform:'translateY(-14px)'}],240,i*35,'cubic-bezier(.4,0,.6,1)');
  });
}
/* copie des liens de l'accueil, pour qu'ils s'effacent en douceur */
function ghost(l,show){
  var s=document.querySelector('.page-wrap .sidebar');if(!s||reduce)return;
  var c=s.cloneNode(true);c.setAttribute('aria-hidden','true');c.inert=true;
  c.style.cssText='background:none;pointer-events:none;z-index:3';
  var top=c.querySelector('.sidebar-top');if(top)top.style.visibility='hidden';
  l.appendChild(c);
  all(c,'.side-nav,.sidebar-bottom').forEach(function(e){
    var off={opacity:0,transform:'translateX(-24px)'},on={opacity:1,transform:'none'};
    if(show)run(e,[off,on],520,420,OUT);else hold(e,[on,off],320,0,'ease');
  });
  if(!show)setTimeout(function(){c.remove();},330);
}
/* À propos et Contact */
function vue(l){return l&&(l.matches('.page-view')?l:l.querySelector('.page-view'));}
function efface(l,ms){hold(l.querySelector('.vue-contenu'),[{opacity:1},{opacity:0}],ms,0,'ease');}
var BARRE=getComputedStyle(root).getPropertyValue('--barre').trim()||'300px'; /* largeur choisie dans Header */
var REPLI='inset(0 calc(100% - '+BARRE+') 0 0)',PLEIN='inset(0 0 0 0)',HORS='translateX(calc(100vw - '+BARRE+'))';
/* le lien en surbrillance change en douceur, sans saut entre les deux barres */
function liens(de,vers){
  var a=all(de,'.side-link');
  all(vers,'.side-link').forEach(function(n,i){if(!a[i])return;
    run(n,[{offset:0,color:getComputedStyle(a[i]).color}],400,0,'ease');
    run(n.firstElementChild,[{offset:0,transform:getComputedStyle(a[i].firstElementChild).transform}],300,0,'ease');});
}
function enterVue(l,prev){
  var v=vue(l),jobs=[];
  liens(prev||page,l);
  if(prev&&vue(prev)){ /* de l'une à l'autre : la barre ne bouge pas, le texte change */
    efface(prev,260);
    jobs.push(run(v,[{opacity:0},{opacity:1}],1,260,'linear'));
    unfold(l,280);
    return Promise.all(jobs);
  }
  if(small()){unfold(l,300);return run(l,[{clipPath:'inset(0 0 100% 0)'},{clipPath:PLEIN}],900);}
  if(prev)fold(prev);
  else run(document.querySelector('.main-content'),[{transform:'none'},{transform:HORS}],MOVE);
  jobs.push(run(v,[{clipPath:prev?'inset(0 60% 0 0)':REPLI},{clipPath:PLEIN}],MOVE));
  unfold(l,prev?420:520);
  return Promise.all(jobs);
}
function enter(l,prev){
  if(vue(l))return enterVue(l,prev);
  var panel=l.querySelector('.project-panel'),jobs=[],home=document.querySelector('.main-content');
  if(small()){
    unfold(l,300);
    return run(l,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],900);
  }
  jobs.push(slide(l,'-100vh','0',MOVE));
  all(l,'.bento-item').slice(0,6).forEach(function(t,i){run(t,[{transform:'translateY('+(i*22-132)+'px)'},{transform:'none'}],MOVE+150,0);});
  if(prev){
    if(vue(prev))efface(prev,300);else{fold(prev);slide(prev,'0','100vh',MOVE);}
    run(panel,[{opacity:0},{opacity:1}],1,345,'linear');
    unfold(l,360);
  }else{
    ghost(l,false);
    jobs.push(run(panel,[{clipPath:'inset(0 calc(100% - '+BARRE+') 0 0)'},{clipPath:'inset(0 0 0 0)'}],850));
    run(home,[{transform:'none'},{transform:'translateY(100vh)'}],MOVE);
    run(l.querySelector('.panel-nav'),[{opacity:0},{opacity:1}],500,650,'ease');
    unfold(l,380);
  }
  return Promise.all(jobs);
}
function ready(v){
  var w=all(v,'.bento-item,.vue-media,.vue-bouteille').slice(0,4).map(function(b){
    var m=b.querySelector('img,video'),n=m;if(!m)return null;
    if(m.tagName==='VIDEO'){n=new Image();n.src=m.poster;}else m.loading='eager';
    return n.decode?n.decode().catch(function(){}):null;
  });
  return Promise.race([Promise.all(w),new Promise(function(r){setTimeout(r,700);})]);
}
function open(p,push){
  var my=++ticket;courant=p;
  return load(p).then(function(d){
    var v=document.importNode(d.view,true);
    return ready(v).then(function(){
      if(my!==ticket)return;
      var old=layer,l=document.createElement('div');
      l.className='pv-layer is-moving';l.tabIndex=-1;l.setAttribute('role','region');l.setAttribute('aria-label',d.title);
      l.appendChild(v);
      if(old){old.classList.add('is-moving');old.inert=true;}
      document.body.appendChild(l);layer=l;root.classList.add('pv-open');page.inert=true;
      if(push)adresse(p);
      document.title=d.title;l.focus({preventScroll:true});
      prefetchNext(l);
      return enter(l,old||(isHome?null:page)).then(function(){l.classList.remove('is-moving');media(l,l);if(old)old.remove();if(l===layer)release();all(document,'.en-route').forEach(function(a){a.classList.remove('en-route');});});
    });
  }).catch(function(e){console.warn(e);});
}
function close(push){
  ticket++;courant=base;
  if(push)adresse(base);
  document.title=baseTitle;
  var l=layer;if(!l)return;layer=null;
  all(document,'.pv-layer').forEach(function(o){if(o!==l)o.remove();});
  l.inert=true;l.classList.add('is-moving');page.inert=false;
  var jobs=[],decales=[],nav=l.querySelector('.panel-nav');
  if(vue(l)&&!isHome&&vue(page))jobs.push(run(l,[{opacity:1},{opacity:0}],320,0,'ease'));
  else if(vue(l)&&isHome&&!small()){ /* la barre se replie et ramène les images */
    efface(l,320);
    all(l,'.side-link').forEach(function(a,i){
      var h=all(page,'.side-link')[i],t=getComputedStyle(a.firstElementChild).transform;if(!h)return;
      hold(a,[{color:getComputedStyle(a).color},{color:getComputedStyle(h).color}],400,0,'ease');
      hold(a.firstElementChild,[{transform:t},{transform:t}],400);
      decales.push([h.firstElementChild,t]);
    });
    jobs.push(run(vue(l),[{clipPath:PLEIN},{clipPath:REPLI}],950));
    run(document.querySelector('.main-content'),[{transform:HORS},{transform:'none'}],950);
  }else if(small()||!isHome)jobs.push(run(l,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],750));
  else{
    fold(l);hold(nav,[{opacity:getComputedStyle(nav).opacity},{opacity:0}],240,0,'ease');ghost(l,true);
    jobs.push(run(l.querySelector('.project-panel'),[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 calc(100% - '+BARRE+') 0 0)'}],900));
    jobs.push(slide(l,'0','-100vh',900));
    run(document.querySelector('.main-content'),[{transform:'translateY(100vh)'},{transform:'none'}],900);
  }
  Promise.all(jobs).then(function(){l.remove();decales.forEach(function(d){run(d[0],[{offset:0,transform:d[1]}],300,0,'ease-in');});if(!layer){root.classList.remove('pv-open');release();}});
}
function prefetchNext(s){var n=s.querySelector('.panel-next');if(n)load(norm(n.href)).catch(function(){});}
document.addEventListener('click',function(e){
  var b=e.target.closest('.bento-sound');
  if(b){var v=b.parentNode.querySelector('video');if(v){v.muted=!v.muted;b.textContent=v.muted?'Activer le son':'Couper le son';}return;}
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest('a');if(!a||a.target==='_blank'||a.matches('.pf-modifier'))return;
  if(a.matches('.project-card,.panel-next,[data-vue]')){
    var p=norm(a.href);e.preventDefault();if(p===courant)return;
    if(p===base)close(true);else{a.classList.add('en-route');open(p,true);}
  }else if(isHome&&a.closest('.project-view,.page-view,.sidebar')&&a.origin===location.origin&&norm(a.href)===base){e.preventDefault();if(layer)close(true);}
});
function suivre(){var p=norm(location.href);if(p===courant)return;if(p===base)close(false);else open(p,false);}
addEventListener('popstate',suivre);addEventListener('hashchange',suivre);suivre();
addEventListener('keydown',function(e){if(e.key!=='Escape'||!layer||!isHome)return;if(e.target.matches('input,textarea'))e.target.blur();else close(true);});
function warm(){
  if(isHome){var seen={};document.querySelectorAll('.project-card,.side-link[data-vue]').forEach(function(c){var p=norm(c.href);if(p!==base&&!seen[p]){seen[p]=1;load(p).catch(function(){});}});}
  else{media(document);prefetchNext(document);}
}
if(document.readyState==='complete')setTimeout(warm,300);else addEventListener('load',function(){setTimeout(warm,300);});
})();
