/* Accueil : grille infinie (molette, glisser, flèches) et apparition des éléments. */
(function(){
var root=document.documentElement;
root.classList.add('js-reveal');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.brand,.side-link').forEach(function(el,i){setTimeout(function(){el.classList.add('is-in-side');},150+i*110);});
var main=document.querySelector('.main-content'),grid=document.querySelector('.project-grid');if(!main||!grid)return;
var tpl=Array.prototype.slice.call(grid.querySelectorAll('.project-card'));var SET=tpl.length;if(!SET)return;
function addSet(){tpl.forEach(function(c){var n=c.cloneNode(true);n.setAttribute('aria-hidden','true');n.setAttribute('tabindex','-1');grid.appendChild(n);});}
addSet();
var setW=0;
function layout(){var cs=grid.querySelectorAll('.project-card');setW=cs[SET].offsetLeft-cs[0].offsetLeft;var g=0;while(grid.scrollWidth<main.clientWidth+setW+200&&g<10){addSet();g++;}}
layout();
var all=grid.querySelectorAll('.project-card');all.forEach(function(c,i){setTimeout(function(){c.classList.add('is-in');},250+Math.min(i,14)*90);});
var x=0,target=0,drift=reduce?0:0.35,idle=0,hover=false;
main.addEventListener('mouseenter',function(){hover=true;});main.addEventListener('mouseleave',function(){hover=false;});
function poke(){idle=performance.now()+2500;}
main.addEventListener('wheel',function(e){var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(e.deltaMode===1)d*=16;target+=d;poke();e.preventDefault();},{passive:false});
var down=false,sx=0,sy=0,lx=0,moved=0,vel=0,horiz=null;
function start(px,py){down=true;sx=lx=px;sy=py;moved=0;vel=0;horiz=null;poke();}
function move(px,py,e){if(!down)return;if(horiz===null&&(Math.abs(px-sx)>6||Math.abs(py-sy)>6))horiz=Math.abs(px-sx)>Math.abs(py-sy);if(!horiz)return;var dx=px-lx;lx=px;target-=dx;vel=dx;moved+=Math.abs(dx);main.classList.add('is-dragging');if(e&&e.cancelable)e.preventDefault();poke();}
function end(){if(!down)return;down=false;main.classList.remove('is-dragging');target-=vel*12;}
main.addEventListener('mousedown',function(e){if(e.button===0){start(e.clientX,e.clientY);e.preventDefault();}});
window.addEventListener('mousemove',function(e){move(e.clientX,e.clientY,e);});window.addEventListener('mouseup',end);
main.addEventListener('touchstart',function(e){var t=e.touches[0];start(t.clientX,t.clientY);},{passive:true});
main.addEventListener('touchmove',function(e){var t=e.touches[0];move(t.clientX,t.clientY,e);},{passive:false});
main.addEventListener('touchend',end);
main.addEventListener('click',function(e){if(moved>8){e.preventDefault();e.stopPropagation();}},true);
window.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){target+=setW/4;poke();}if(e.key==='ArrowLeft'){target-=setW/4;poke();}});
window.addEventListener('resize',function(){layout();});
function tick(){if(!down&&!hover&&performance.now()>idle)target+=drift;x+=(target-x)*(reduce?1:0.085);if(setW>0){if(x>=setW){x-=setW;target-=setW;}else if(x<0){x+=setW;target+=setW;}}grid.style.transform='translate3d('+(-x).toFixed(2)+'px,0,0)';requestAnimationFrame(tick);}
requestAnimationFrame(tick);
})();
