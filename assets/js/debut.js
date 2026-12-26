/* Empêche d'afficher ce site à l'intérieur d'un autre. */
if(self!==top){document.documentElement.style.display='none';try{top.location=self.location.href;}catch(e){}}
/* Fond choisi par le visiteur, appliqué avant l'affichage. */
(function(){var f='noir';try{f=localStorage.getItem('fond')||f}catch(e){}if(f==='blanc')document.documentElement.dataset.fond='blanc'})()
