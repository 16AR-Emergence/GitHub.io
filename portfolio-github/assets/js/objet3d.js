/* Cases « objet 3D » : charge la scène quand la case approche de l'écran, y compris dans les pages
   ouvertes par transitions.js. Sans WebGL, l'image d'aperçu reste affichée. */
(function(){
var modules=window.PF3D||{};
if(!window.IntersectionObserver||!window.MutationObserver)return;
function lancer(c){
  if(!c.isConnected)return;
  if(c.closest('.pv-layer.is-moving')){setTimeout(function(){lancer(c);},150);return;} /* pas pendant l'animation */
  import(modules[c.dataset.objet3d]).then(function(m){return m.installer(c);}).catch(function(e){console.warn('Objet 3D indisponible :',e);});
}
var oeil=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){oeil.unobserve(e.target);lancer(e.target);}});},{rootMargin:'500px'});
function chercher(){
  document.querySelectorAll('[data-objet3d]:not([data-suivi])').forEach(function(c){
    if(!modules[c.dataset.objet3d])return;
    c.dataset.suivi='1';oeil.observe(c);
  });
}
chercher();
new MutationObserver(chercher).observe(document.body,{childList:true});
})();
