/* =========================================================
   Assinatura animada "Bruna Antunes"
   - Bruna: sans fina e geométrica (Jost), construída letra a letra,
     como se fosse renderizada por código.
   - Antunes: manuscrita (Allura), escrita com uma pena fina da
     esquerda para a direita.
   Uso: <span data-brand-sign="intro|header"></span>
   Para trocar pela logo oficial, substitua as fontes/textos abaixo
   (ou os <text> por <path> com os traços da logo).
   ========================================================= */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var FONT_SANS = "Jost", FONT_SCRIPT = "Allura";
  var SIZE = 100;                 // tamanho base no viewBox
  var SCRIPT_SCALE = 1.5;         // Antunes um pouco maior (x-height da cursiva é baixo)
  var uid = 0;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("200 " + SIZE + "px " + FONT_SANS),
      document.fonts.load(SIZE * SCRIPT_SCALE + "px " + FONT_SCRIPT)
    ]).catch(function () {});
  }

  /* Monta o SVG e devolve as partes para animar */
  function build(host) {
    var id = "bs" + (++uid);
    host.innerHTML = "";
    var svg = el("svg", { class: "brand-sign__svg", role: "img", "aria-label": "Bruna Antunes", focusable: "false" }, host);
    var defs = el("defs", {}, svg);

    // --- Bruna (uma tspan por letra) ---
    var bruna = el("text", { class: "bs-bruna", x: 0, y: SIZE, "font-size": SIZE }, svg);
    var letters = "Bruna".split("").map(function (ch) { var t = el("tspan", {}, bruna); t.textContent = ch; return t; });

    // --- Antunes (máscara com borda suave para o traço da pena) ---
    var grad = el("linearGradient", { id: id + "g", x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
    el("stop", { offset: 0, "stop-color": "#fff" }, grad);
    el("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }, grad);
    var mask = el("mask", { id: id + "m", maskUnits: "userSpaceOnUse", x: -1000, y: -1000, width: 5000, height: 3000 }, defs);
    var mSolid = el("rect", { x: 0, y: -400, width: 0, height: 900, fill: "#fff" }, mask);
    var mEdge = el("rect", { x: 0, y: -400, width: 70, height: 900, fill: "url(#" + id + "g)" }, mask);
    var antunesG = el("g", { mask: "url(#" + id + "m)" }, svg);
    var antunes = el("text", { class: "bs-antunes", x: 0, y: SIZE * 1.08, "font-size": SIZE * SCRIPT_SCALE }, antunesG);
    antunes.textContent = "Antunes";

    // --- guias "digitais" de Bruna: linha de base e cursor ---
    var guide = el("line", { class: "bs-guide", x1: 0, y1: SIZE + 6, x2: 0, y2: SIZE + 6 }, svg);
    var caret = el("line", { class: "bs-caret", x1: 0, y1: SIZE * 0.22, x2: 0, y2: SIZE + 6 }, svg);

    // Posiciona Antunes logo depois de Bruna e calcula o viewBox
    var bw = bruna.getComputedTextLength();
    var ax = bw + SIZE * 0.22;
    antunes.setAttribute("x", ax);
    var aw = antunes.getComputedTextLength();
    var bb = svg.getBBox();
    var pad = 6;
    var vbX = Math.min(bb.x, 0) - pad, vbY = bb.y - pad, vbW = Math.max(bb.width, ax + aw) + pad * 2 + 8, vbH = bb.height + pad * 2;
    svg.setAttribute("viewBox", [vbX, vbY, vbW, vbH].map(function (n) { return Math.round(n * 10) / 10; }).join(" "));
    svg.style.aspectRatio = vbW + " / " + vbH;
    guide.setAttribute("x2", 0);
    mSolid.setAttribute("x", ax - 20); mEdge.setAttribute("x", ax - 20);

    // posição de cada letra (para o cursor)
    var stops = letters.map(function (_, i) { return bruna.getEndPositionOfChar(i).x; });

    return { svg: svg, letters: letters, antunes: antunes, guide: guide, caret: caret, mSolid: mSolid, mEdge: mEdge,
      ax: ax, aw: aw, bw: bw, stops: stops };
  }

  /* Estado final, sem animação */
  function finish(p) {
    p.letters.forEach(function (t) { t.style.fillOpacity = 1; t.style.strokeOpacity = 0; });
    p.antunes.style.fillOpacity = 1; p.antunes.style.strokeOpacity = 0;
    p.mSolid.setAttribute("width", p.aw + 200);
    p.mEdge.setAttribute("x", p.ax + p.aw + 180);
    p.guide.style.opacity = 0; p.caret.style.opacity = 0;
  }

  /* Linha do tempo da assinatura (GSAP). speed < 1 = mais rápida */
  function timeline(p, speed) {
    var g = window.gsap, s = speed || 1;
    var tl = g.timeline({ defaults: { ease: "power2.inOut" } });
    var DASH = 900;

    // estado inicial
    p.letters.forEach(function (t) { g.set(t, { fillOpacity: 0, strokeOpacity: 1, strokeDasharray: DASH, strokeDashoffset: DASH }); });
    g.set(p.antunes, { fillOpacity: 0, strokeOpacity: 1, strokeDasharray: 1400, strokeDashoffset: 1400 });
    g.set([p.guide, p.caret], { opacity: 1 });

    // 1. Construção digital: linha-guia percorre a largura, cursor salta de letra em letra
    var guideObj = { x: 0 };
    tl.to(guideObj, { x: p.bw, duration: 0.7 * s, ease: "power3.out", onUpdate: function () { p.guide.setAttribute("x2", guideObj.x); } });
    var caretObj = { x: 0 };
    p.letters.forEach(function (t, i) {
      var at = 0.25 * s + i * 0.16 * s;
      tl.to(t, { strokeDashoffset: 0, duration: 0.55 * s, ease: "power1.inOut" }, at)
        .to(t, { fillOpacity: 1, duration: 0.35 * s, ease: "power1.out" }, at + 0.3 * s)
        .to(t, { strokeOpacity: 0, duration: 0.4 * s }, at + 0.5 * s)
        .to(caretObj, { x: p.stops[i], duration: 0.16 * s, ease: "steps(1)",
          onUpdate: function () { p.caret.setAttribute("x1", caretObj.x); p.caret.setAttribute("x2", caretObj.x); } }, at);
    });
    var endB = 0.25 * s + (p.letters.length - 1) * 0.16 * s + 0.6 * s;
    tl.to([p.guide, p.caret], { opacity: 0, duration: 0.45 * s, ease: "power1.out" }, endB - 0.1 * s);

    // 2. Expressão criativa: a pena escreve "Antunes" da esquerda para a direita
    var pen = { w: 0 };
    var startA = endB - 0.15 * s, durA = 1.9 * s;
    tl.to(pen, { w: p.aw + 200, duration: durA, ease: "power1.inOut",
      onUpdate: function () { p.mSolid.setAttribute("width", pen.w); p.mEdge.setAttribute("x", p.ax - 20 + pen.w); } }, startA)
      .to(p.antunes, { strokeDashoffset: 0, duration: durA, ease: "power1.inOut" }, startA)
      .to(p.antunes, { fillOpacity: 1, duration: 0.9 * s, ease: "power1.out" }, startA + durA * 0.45)
      .to(p.antunes, { strokeOpacity: 0, duration: 0.6 * s }, startA + durA * 0.85);

    return tl;
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* API pública */
  window.BrandSign = {
    ready: fontsReady,
    /* monta todas as assinaturas; header anima rápido se pedido */
    mount: function (host) { return build(host); },
    finish: finish,
    timeline: function (p, speed) { if (reduce || !window.gsap) { finish(p); return null; } return timeline(p, speed); }
  };
})();
