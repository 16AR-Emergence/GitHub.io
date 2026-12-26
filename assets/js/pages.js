/* Fond noir ou blanc ; pages « À propos » et « Contact » : aperçu des projets au survol, motif du mail, copie de l'adresse.
   Les écouteurs sont sur le document : ils marchent aussi dans les pages ouvertes par transitions.js. */
(function(){
/* ---- aperçu d'un projet qui suit la souris ---- */
var fin=matchMedia('(hover: hover) and (pointer: fine)').matches,calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(fin){
  var boite=document.createElement('div'),img=new Image(),x=0,y=0,tx=0,ty=0,visible=false,boucle=0;
  boite.className='vue-apercu';boite.setAttribute('aria-hidden','true');img.alt='';boite.appendChild(img);
  img.onload=function(){img.classList.add('est-chargee');};document.body.appendChild(boite);
  function suivre(){
    x+=(tx-x)*(calme?1:.16);y+=(ty-y)*(calme?1:.16);
    boite.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
    boucle=visible||Math.abs(tx-x)>.5?requestAnimationFrame(suivre):0;
  }
  function viser(e){
    var l=boite.offsetWidth,h=boite.offsetHeight;
    tx=e.clientX+56+l>innerWidth?e.clientX-56-l:e.clientX+56;
    ty=Math.max(12,Math.min(innerHeight-h-12,e.clientY-h/2));
  }
  function cacher(){visible=false;boite.classList.remove('est-visible');}
  document.addEventListener('mouseover',function(e){
    var a=e.target.closest&&e.target.closest('.vue-projet[data-image]');
    if(!a||!a.dataset.image){if(visible)cacher();return;}
    if(img.getAttribute('src')!==a.dataset.image){img.classList.remove('est-chargee');img.src=a.dataset.image;}
    viser(e);if(!visible){x=tx;y=ty;}
    visible=true;boite.classList.add('est-visible');if(!boucle)boucle=requestAnimationFrame(suivre);
  });
  document.addEventListener('mousemove',function(e){if(visible)viser(e);});
  document.addEventListener('click',cacher,true);
  document.addEventListener('scroll',cacher,true);
  /* prépare les images pour qu'elles s'affichent sans attendre */
  document.addEventListener('pointerover',function(e){
    var s=e.target.closest&&e.target.closest('.vue-savoirs');if(!s||s.dataset.pret)return;s.dataset.pret='1';
    s.querySelectorAll('.vue-projet').forEach(function(a){if(a.dataset.image)new Image().src=a.dataset.image;});
  });
}
/* ---- fond noir ou blanc, sur tout le site (inc/fond.php) ---- */
var racine=document.documentElement,minuteurFond;
function marquer(){
  var f=racine.dataset.fond==='blanc'?'blanc':'noir';
  document.querySelectorAll('.choix-fond button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.choix===f);});
}
document.addEventListener('click',function(e){
  var b=e.target.closest('.choix-fond button');if(!b)return;
  racine.classList.add('change-fond');racine.offsetWidth; /* le fondu est réglé en haut de site.css */
  clearTimeout(minuteurFond);minuteurFond=setTimeout(function(){racine.classList.remove('change-fond');},450);
  if(b.dataset.choix==='blanc')racine.dataset.fond='blanc';else delete racine.dataset.fond;
  try{localStorage.setItem('fond',b.dataset.choix);}catch(x){}
  marquer();
});
/* ---- Contact : le mail prend exactement la largeur du bloc des motifs ---- */
function ajuster(){
  document.querySelectorAll('.vue-adresse').forEach(function(z){
    var mail=z.querySelector('.vue-email'),g=Infinity,d=0;
    z.querySelectorAll('.vue-motifs label').forEach(function(l){g=Math.min(g,l.offsetLeft);d=Math.max(d,l.offsetLeft+l.offsetWidth);});
    if(!mail||d<=g)return;
    mail.style.fontSize='100px';
    var taille=(d-g)/(mail.offsetWidth/100+.045); /* .045 : l'interlettrage serré rogne la fin du dernier signe */
    mail.style.fontSize=Math.max(16,taille).toFixed(2)+'px';
  });
}
function installer(){marquer();ajuster();}
installer();addEventListener('resize',ajuster);
new MutationObserver(installer).observe(document.body,{childList:true}); /* pages ouvertes par transitions.js */
/* ---- Contact : motif ---- */
document.addEventListener('change',function(e){
  var c=e.target;
  /* le motif choisi devient l'objet du mail */
  if(c.matches('.vue-motifs input'))c.closest('.vue-adresse').querySelectorAll('[data-mail]').forEach(function(a){
    a.href='mailto:'+a.dataset.mail+'?subject='+encodeURIComponent(c.value)+'&body='+encodeURIComponent('Bonjour César,\r\n\r\n');
  });
});
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-copier]');if(!b)return;
  function dire(t){b.textContent=t;clearTimeout(b.minuteur);b.minuteur=setTimeout(function(){b.textContent='Copier';},2200);}
  if(!navigator.clipboard)return dire('À copier à la main');
  navigator.clipboard.writeText(b.dataset.copier).then(function(){dire('Copié');},function(){dire('À copier à la main');});
});
})();
