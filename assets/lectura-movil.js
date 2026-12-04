/* Lectura en el teléfono · Portal Público Trinity
   En pantallas angostas (hasta 600 px) agranda la letra de lectura sin tocar el diseño de la
   computadora: ajusta el tamaño aparente de cada fuente con font-size-adjust y da un trazo más
   firme a Cormorant Garamond. Las medidas, los colores y la composición quedan como están.
   Aprobado por Arturo el 3 de diciembre de 2026. */
(function () {
  'use strict';
  var MQ = '(max-width: 600px)';
  if (!window.matchMedia || !window.CSS || !CSS.supports || !CSS.supports('font-size-adjust', '0.5')) return;
  var mq = window.matchMedia(MQ);

  // Altura de la x de cada familia, en proporción al cuerpo (medida en Chrome).
  var ALTURA = { 'cormorant garamond': 0.39, 'eb garamond': 0.41, 'lora': 0.5, 'georgia': 0.46,
                 'inter': 0.55, 'source sans 3': 0.49, 'cinzel': 0.6 };
  var SERIF = { 'cormorant garamond': 1, 'eb garamond': 1, 'lora': 1, 'georgia': 1 };
  var SANS = { 'inter': 1, 'source sans 3': 1 };

  // Cuánto agrandar según la familia y el tamaño original (px). Los títulos grandes no cambian.
  function factor(fam, s, rotulo) {
    if (rotulo) return s < 12 ? Math.min(12 / s, 1.3) : 1;
    if (SERIF[fam]) {
      if (s < 24) return Math.max(1.18, Math.min(15 / s, 1.4));
      if (s < 36) return 1.18 - 0.18 * (s - 24) / 12;
      return 1;
    }
    if (fam === 'cinzel') return s < 12 ? Math.min(12 / s, 1.35) : 1;
    if (SANS[fam]) return s < 14 ? Math.min(14 / s, 1.3) : 1;
    return 1;
  }
  function familia(ff) {
    return (ff.split(',')[0] || '').replace(/["']/g, '').trim().toLowerCase();
  }

  var SALTAR = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, CANVAS: 1, IFRAME: 1, VIDEO: 1,
                 AUDIO: 1, IMG: 1, BR: 1, HR: 1, LINK: 1, META: 1, TITLE: 1, HEAD: 1 };
  var SVG = 'http://www.w3.org/2000/svg';

  // Un elemento con data-lm-fijo (las cartas del oráculo, por ejemplo) conserva su medida: su
  // composición está calculada para su tamaño.
  function reunir(raiz, lista) {
    if (raiz.nodeType !== 1 || SALTAR[raiz.tagName] || raiz.namespaceURI === SVG) return;
    if (raiz.hasAttribute('data-lm-fijo')) {
      raiz.style.setProperty('--lm-a', 'none');
      raiz.setAttribute('data-lm', '');
      return;
    }
    lista.push(raiz);
    for (var c = raiz.firstElementChild; c; c = c.nextElementSibling) reunir(c, lista);
  }

  // Mide con los ajustes apagados (clase lm-medir) para no sumar un ajuste sobre otro.
  function procesar(raices) {
    var els = [];
    raices.forEach(function (r) { reunir(r, els); });
    if (!els.length) return;
    var de = document.documentElement;
    de.classList.add('lm-medir');
    var med = els.map(function (e) {
      var c = getComputedStyle(e);
      var ls = parseFloat(c.letterSpacing) || 0, fs = parseFloat(c.fontSize);
      return [familia(c.fontFamily), fs, parseInt(c.fontWeight, 10), c.textTransform === 'uppercase' && ls >= 0.08 * fs];
    });
    de.classList.remove('lm-medir');
    els.forEach(function (e, i) {
      var fam = med[i][0], s = med[i][1], w = med[i][2];
      var f = ALTURA[fam] ? factor(fam, s, med[i][3]) : 1;
      e.style.setProperty('--lm-a', f > 1.001 ? (ALTURA[fam] * f).toFixed(3) : 'none');
      e.setAttribute('data-lm', '');
      if (fam === 'cormorant garamond' && (w === 300 || w === 400)) {
        e.style.setProperty('--lm-w', String(w + 100));
        e.setAttribute('data-lm-w', '');
      }
    });
  }

  // Si un texto agrandado se sale de la pantalla (botones o tablas angostas), su fila vuelve al
  // tamaño y al trazo originales.
  function retroceder() {
    var W = window.innerWidth;
    var cand = [].slice.call(document.querySelectorAll('[data-lm]')).filter(function (e) {
      if (e.style.getPropertyValue('--lm-a').trim() === 'none' && !e.hasAttribute('data-lm-w')) return false;
      var texto = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (!texto) return false;
      var r = e.getBoundingClientRect();
      return r.width && (r.right > W + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed';
    });
    cand.forEach(function (e) {
      // La fila es el padre; si está dentro de una grilla o una tabla, la grilla entera.
      var fila = e.parentElement || e, sube = fila;
      for (var k = 0; k < 3 && sube.parentElement; k++) {
        sube = sube.parentElement;
        if (/grid|table/.test(getComputedStyle(sube).display)) fila = sube;
      }
      [fila].concat([].slice.call(fila.querySelectorAll('[data-lm]'))).forEach(function (x) {
        x.style.setProperty('--lm-a', 'none');
        x.removeAttribute('data-lm-w');
      });
    });
  }

  // Las barras fijas (navegación arriba o abajo) no deben crecer: si con el ajuste ocupan más
  // alto, vuelven a como estaban.
  function barras() {
    var fijas = [].slice.call(document.querySelectorAll('body *')).filter(function (e) {
      if (e.namespaceURI === SVG) return false;
      var pos = getComputedStyle(e).position;
      return (pos === 'fixed' || pos === 'sticky' || e.tagName === 'NAV') && e.getBoundingClientRect().height > 0;
    });
    if (!fijas.length) return;
    var de = document.documentElement, ahora = fijas.map(function (e) { return e.getBoundingClientRect().height; });
    de.classList.add('lm-medir');
    var antes = fijas.map(function (e) { return e.getBoundingClientRect().height; });
    de.classList.remove('lm-medir');
    fijas.forEach(function (e, i) {
      if (ahora[i] <= antes[i] + 2) return;
      [e].concat([].slice.call(e.querySelectorAll('[data-lm]'))).forEach(function (x) {
        x.style.setProperty('--lm-a', 'none');
        x.removeAttribute('data-lm-w');
      });
    });
  }

  var listo = false;
  function empezar() {
    if (listo || !mq.matches) return;
    listo = true;
    var st = document.createElement('style');
    st.textContent = '@media ' + MQ + '{' +
      'html:not(.lm-medir) [data-lm]{font-size-adjust:var(--lm-a)!important}' +
      'html:not(.lm-medir) [data-lm-w]{font-weight:var(--lm-w)!important}}';
    document.head.appendChild(st);
    var fuente = document.createElement('link');
    fuente.rel = 'stylesheet';
    fuente.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap';
    document.head.appendChild(fuente);
    function revisar() { barras(); retroceder(); }
    procesar([document.body]);
    revisar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(revisar);
    window.addEventListener('load', revisar);
    var nuevos = [], pendiente = false;
    new MutationObserver(function (cambios) {
      cambios.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i++) if (m.addedNodes[i].nodeType === 1) nuevos.push(m.addedNodes[i]);
      });
      if (nuevos.length && !pendiente) {
        pendiente = true;
        requestAnimationFrame(function () {
          pendiente = false;
          var lote = nuevos.filter(function (n) { return n.isConnected; });
          nuevos = [];
          procesar(lote);
          revisar();
        });
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', empezar);
  else empezar();
  if (mq.addEventListener) mq.addEventListener('change', empezar);
})();
