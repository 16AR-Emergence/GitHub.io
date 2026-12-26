/* Page Contact : le haut de la bouteille Brumenn, qui tourne sans s'arrêter. Fond transparent : la couleur est celle de la page.
   Même modèle et même lumière que bouteille.js, sans zoom ni boutons ; on peut la faire tourner à la souris ou au doigt. */
import { ModelViewerElement } from './model-viewer.min.js';

const ICI = new URL('.', import.meta.url).href;
self.ModelViewerElement = Object.assign(self.ModelViewerElement || {}, { dracoDecoderLocation: ICI + 'draco/' });
ModelViewerElement.dracoDecoderLocation = ICI + 'draco/';

const HAUT = 0.2035, VUE = 0.1188, RECUL = 0.9; /* en mètres : haut de l'image, hauteur montrée, distance de la caméra */
const LARGE = 0.078; /* mobile et tablette : largeur montrée ; plus l'écran est long, plus on voit la bouteille vers le bas */
const MOBILE = matchMedia('(max-width:991px)');
const VITESSE = 18 * Math.PI / 180;

export async function installer(hote) {
	if (hote.dataset.pret) return; hote.dataset.pret = '1';
	const mv = new ModelViewerElement();
	function cadrage() {
		const l = hote.clientWidth, h = hote.clientHeight;
		const vue = MOBILE.matches && l && h ? Math.max(VUE, LARGE * h / l) : VUE;
		return { 'camera-target': `0m ${HAUT - vue / 2}m 0m`, 'field-of-view': (2 * Math.atan(vue / 2 / RECUL) * 180 / Math.PI).toFixed(3) + 'deg' };
	}
	const o = {
		loading: 'eager', 'interaction-prompt': 'none', 'camera-orbit': `0deg 86deg ${RECUL}m`, ...cadrage(),
		'min-camera-orbit': 'auto auto 0.1m', 'max-camera-orbit': 'auto auto 3m', 'min-field-of-view': '1deg',
		'environment-image': ICI + 'studio.hdr', 'tone-mapping': 'neutral', exposure: '0.9', 'shadow-intensity': '0',
		src: ICI + 'brumenn_bouteille.glb', alt: hote.dataset.nom || '',
	};
	Object.keys(o).forEach((k) => mv.setAttribute(k, o[k]));

	let angle = 0, elan = VITESSE, tenu = null, x = 0, avant = 0, boucle = 0, visible = false, pret = false;
	const normale = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : VITESSE;
	function image(t) {
		boucle = 0; if (!mv.isConnected || !visible) return;
		const dt = avant ? Math.min(0.05, (t - avant) / 1000) : 0.016; avant = t;
		if (tenu === null) { elan += (normale - elan) * (1 - Math.exp(-dt * 2.5)); angle += elan * dt; } /* lâchée, elle reprend sa vitesse en douceur */
		mv.resetTurntableRotation(angle);
		boucle = requestAnimationFrame(image);
	}
	const lancer = () => { if (pret && visible && !boucle) { avant = 0; boucle = requestAnimationFrame(image); } };

	hote.addEventListener('pointerdown', (e) => { if (e.button || tenu !== null) return; tenu = e.pointerId; x = e.clientX; elan = 0; hote.setPointerCapture(tenu); hote.classList.add('est-tenue'); });
	hote.addEventListener('pointermove', (e) => { if (e.pointerId !== tenu) return; const d = (e.clientX - x) * 0.0095; x = e.clientX; angle += d; elan = Math.max(-6, Math.min(6, elan * 0.6 + d * 60 * 0.4)); });
	['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => hote.addEventListener(n, (e) => { if (e.pointerId === tenu) { tenu = null; hote.classList.remove('est-tenue'); } }));

	const chargee = new Promise((ok, non) => { mv.addEventListener('load', ok, { once: true }); mv.addEventListener('error', (e) => non(new Error((e.detail && e.detail.type) || 'chargement')), { once: true }); });
	hote.append(mv);
	try { await chargee; } catch (e) { mv.remove(); throw e; }
	await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	const recadrer = () => { const c = cadrage(); if (Object.keys(c).every((k) => mv.getAttribute(k) === c[k])) return; Object.keys(c).forEach((k) => mv.setAttribute(k, c[k])); mv.updateComplete.then(() => mv.jumpCameraToGoal()); };
	new ResizeObserver(recadrer).observe(hote);
	pret = true; elan = 0; hote.classList.add('est-prete');
	new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; lancer(); }).observe(hote);
}
