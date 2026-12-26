/* Bouteille Brumenn : le modèle exporté de Blender (brumenn_bouteille.glb) et la lumière de son studio
   (studio.hdr), avec les réglages de la page de démonstration brumenn/web/index.html.
   Affichage : <model-viewer> 4.0.0 (Google), copié ici pour fonctionner aussi sans connexion. */
import { ModelViewerElement } from './model-viewer.min.js';

const ICI = new URL('.', import.meta.url).href;
self.ModelViewerElement = Object.assign(self.ModelViewerElement || {}, { dracoDecoderLocation: ICI + 'draco/' });
ModelViewerElement.dracoDecoderLocation = ICI + 'draco/';

const MILIEU = 0.098, DEMI = 0.0985, MAX = 7; /* en mètres : centre et demi-hauteur de la bouteille ; zoom maximal */
const VITESSE = 18 * Math.PI / 180;
const borne = (n, a, b) => Math.max(a, Math.min(b, n));
const rad = Math.PI / 180;

export async function installer(hote) {
	if (hote.dataset.pret) return; hote.dataset.pret = '1';
	const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const mv = new ModelViewerElement();
	const regler = (o) => Object.keys(o).forEach((k) => mv.setAttribute(k, o[k]));
	regler({
		loading: 'eager', 'interaction-prompt': 'none', 'camera-target': `0m ${MILIEU}m 0m`, 'camera-orbit': '0deg 84deg auto', 'field-of-view': 'auto',
		'min-camera-orbit': 'auto 45deg auto', 'max-camera-orbit': 'auto 100deg auto', 'min-field-of-view': '1deg',
		'environment-image': ICI + 'studio.hdr', 'tone-mapping': 'neutral', exposure: '0.9', 'shadow-intensity': '0.5', 'shadow-softness': '1',
		src: ICI + 'brumenn_bouteille.glb', alt: (hote.dataset.nom || 'Bouteille Brumenn') + ' en 3D. Flèches pour tourner, plus et moins pour zoomer.',
	});
	mv.tabIndex = 0;

	/* État visé (v*) et affiché : a rotation, i inclinaison (degrés), z zoom, y hauteur regardée. */
	const e = { a: 0, va: 0, i: 84, vi: 84, z: 1, vz: 1, y: 0, vy: 0 };
	const pts = new Map();
	let champ = 30, dist = 0.5, visible = false, boucle = 0, avant = 0, repos = 0, actif = false, ecart = 0, pret = false;
	const demiVue = () => Math.tan(champ * rad / 2) * dist;
	const debord = () => DEMI * borne((e.vz - 1) / 1.2, 0, 0.97);

	function placer() {
		mv.resetTurntableRotation(e.a);
		const cle = [e.z, e.y, e.i].join();
		if (cle === placer.cle) return; placer.cle = cle;
		mv.cameraTarget = `0m ${(MILIEU + e.y).toFixed(5)}m 0m`;
		mv.cameraOrbit = `0deg ${e.i.toFixed(3)}deg ${e.z === 1 ? 'auto' : dist.toFixed(5) + 'm'}`;
		mv.fieldOfView = e.z === 1 ? 'auto' : (2 * Math.atan(Math.tan(champ * rad / 2) / e.z) / rad).toFixed(4) + 'deg';
		mv.jumpCameraToGoal();
	}
	function image(t) {
		boucle = 0; if (!mv.isConnected || !visible) return;
		const dt = avant ? Math.min(0.05, (t - avant) / 1000) : 0.016; avant = t;
		const libre = !calme && e.vz === 1;
		if (libre && !pts.size && t > repos) e.va += dt * VITESSE;
		const k = 1 - Math.exp(-dt * 10); let reste = 0;
		[['a', 'va', 1e-4], ['i', 'vi', 1e-2], ['z', 'vz', 1e-3], ['y', 'vy', 1e-6]].forEach(([x, v, fin]) => { const d = e[v] - e[x]; if (Math.abs(d) < fin) e[x] = e[v]; else { e[x] += d * k; reste = 1; } });
		placer();
		if (reste || libre || pts.size) boucle = requestAnimationFrame(image);
	}
	function touche() { if (pret && visible && !boucle) { avant = 0; boucle = requestAnimationFrame(image); } }
	function zoomer(z, versY) {
		if (!pret) return;
		if (e.z === 1 && e.vz === 1) { champ = mv.getFieldOfView(); dist = mv.getCameraOrbit().radius; } /* cadrage de départ */
		const av = e.vz; e.vz = borne(z, 1, MAX);
		if (versY != null && e.vz > av) e.vy += versY * demiVue() * (1 / av - 1 / e.vz); /* garde ce qui est sous le pointeur */
		e.vy = borne(e.vy, -debord(), debord());
		if (e.vz < 1.03) { e.vz = 1; e.vy = 0; }
		repos = performance.now() + 2000; hote.classList.toggle('est-zoomee', e.vz > 1);
		moins.disabled = e.vz <= 1; plus.disabled = e.vz >= MAX; touche();
	}

	/* ---------- Commandes ---------- */
	const outils = document.createElement('div'); outils.className = 'b3d-outils';
	const bouton = (texte, nom, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texte; b.setAttribute('aria-label', nom); b.addEventListener('click', f); outils.appendChild(b); return b; };
	const aide = document.createElement('p'); aide.className = 'b3d-aide';
	aide.textContent = matchMedia('(pointer: coarse)').matches ? 'Glisse pour tourner, pince pour zoomer' : 'Glisse pour tourner, double-clique pour zoomer';
	const decouvert = () => aide.classList.add('est-vue');
	const moins = bouton('−', 'Dézoomer', () => { decouvert(); zoomer(e.vz / 1.6); }), plus = bouton('+', 'Zoomer sur la bouteille', () => { decouvert(); zoomer(e.vz * 1.6); });
	moins.disabled = true;

	const hauteur = (ev) => { const r = hote.getBoundingClientRect(); return 1 - (ev.clientY - r.top) / r.height * 2; };
	const distance = () => { const [p, q] = [...pts.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
	mv.addEventListener('pointerdown', (ev) => {
		if (ev.button) return; actif = true;
		try { mv.setPointerCapture(ev.pointerId); } catch (x) { /* pointeur déjà relâché */ }
		pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
		if (pts.size === 2) ecart = distance(); hote.classList.add('est-tenue'); touche();
	});
	mv.addEventListener('pointermove', (ev) => {
		const p = pts.get(ev.pointerId); if (!p) return;
		const dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY;
		if (pts.size === 2) { const d = distance(); if (ecart) zoomer(e.vz * d / ecart); ecart = d; decouvert(); return; }
		if (pts.size > 2) return;
		if (Math.abs(dx) + Math.abs(dy) > 2) decouvert();
		e.va += dx * 0.0095 / Math.pow(e.vz, 0.85);
		if (e.vz > 1) e.vy = borne(e.vy + dy * 2 * demiVue() / (hote.clientHeight * e.vz), -debord(), debord());
		else e.vi = borne(e.vi - dy * 0.25, 45, 100);
		touche();
	});
	const lache = (ev) => { if (!pts.delete(ev.pointerId)) return; ecart = 0; if (!pts.size) hote.classList.remove('est-tenue'); repos = performance.now() + 2000; touche(); };
	['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => mv.addEventListener(n, lache));
	mv.addEventListener('dblclick', (ev) => { decouvert(); if (e.vz > 1.5) zoomer(1); else zoomer(3.2, hauteur(ev)); });
	/* La molette fait défiler la page ; elle zoome après un clic sur la bouteille, ou au pincement du pavé tactile. */
	hote.addEventListener('pointerleave', () => { if (!pts.size) actif = false; });
	mv.addEventListener('wheel', (ev) => {
		if (!ev.ctrlKey && (!actif || (e.vz === 1 && ev.deltaY > 0))) return;
		ev.preventDefault(); ev.stopPropagation(); decouvert();
		zoomer(e.vz * Math.exp(-borne(ev.deltaY * (ev.deltaMode ? 16 : 1), -60, 60) * (ev.ctrlKey ? 0.012 : 0.004)), hauteur(ev));
	}, { passive: false });
	let depart = 1; /* pincement dans Safari */
	mv.addEventListener('gesturestart', (ev) => { ev.preventDefault(); depart = e.vz; });
	mv.addEventListener('gesturechange', (ev) => { ev.preventDefault(); if (pts.size < 2) { decouvert(); zoomer(depart * ev.scale, hauteur(ev)); } });
	mv.addEventListener('keydown', (ev) => {
		if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
		const monter = (d) => () => { e.vy = borne(e.vy + d * 0.018 / e.vz, -debord(), debord()); };
		const f = { ArrowLeft: () => { e.va -= 0.25; }, ArrowRight: () => { e.va += 0.25; }, '+': () => zoomer(e.vz * 1.4), '=': () => zoomer(e.vz * 1.4), '-': () => zoomer(e.vz / 1.4) }[ev.key]
			|| (e.vz > 1 && { ArrowUp: monter(1), ArrowDown: monter(-1), Escape: () => zoomer(1) }[ev.key]);
		if (!f) return; ev.preventDefault(); ev.stopPropagation(); f(); decouvert(); repos = performance.now() + 2000; touche();
	});

	const chargee = new Promise((ok, non) => { mv.addEventListener('load', ok, { once: true }); mv.addEventListener('error', (ev) => non(new Error((ev.detail && ev.detail.type) || 'chargement')), { once: true }); });
	hote.append(mv, outils, aide);
	try { await chargee; } catch (x) { mv.remove(); outils.remove(); aide.remove(); throw x; }
	await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	pret = true; repos = performance.now() + 2000; hote.classList.add('est-prete');
	let taille = '';
	new ResizeObserver(() => { const t = hote.clientWidth + 'x' + hote.clientHeight; if (taille && t !== taille) zoomer(1); taille = t; }).observe(hote);
	new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; touche(); }).observe(hote);
}
