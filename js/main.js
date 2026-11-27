/* =========================================================
   Bruna Antunes — Portfólio
   Tema, idioma, menu e animações (GSAP + ScrollTrigger + Lenis)
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var animate = hasGsap && !reduceMotion;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var lenis = null;
  var wordTrigger = null;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Ano no rodapé ---------- */
  $$(".year").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Faixa: agrupa e duplica o conteúdo para loop contínuo ---------- */
  var track = $(".marquee__track");
  if (track) {
    var group = document.createElement("div");
    group.className = "marquee__group";
    while (track.firstChild) group.appendChild(track.firstChild);
    track.appendChild(group);
    track.appendChild(group.cloneNode(true));
  }

  /* ---------- Idioma ---------- */
  var currentLang = read("lang") === "en" ? "en" : "pt";

  function applyLang(lang) {
    var dict = (window.I18N || {})[lang];
    if (!dict) return;
    currentLang = lang;
    root.setAttribute("lang", lang === "en" ? "en" : "pt-BR");

    $$("[data-i18n]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n")];
      if (v != null) el.textContent = v;
    });
    $$("[data-i18n-html]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n-html")];
      if (v != null) el.innerHTML = v;
    });
    $$("[data-i18n-aria]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n-aria")];
      if (v != null) el.setAttribute("aria-label", v);
    });
    $$("[data-i18n-alt]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n-alt")];
      if (v != null) el.setAttribute("alt", v);
    });
    $$(".lang__btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });

    store("lang", lang);
    buildWordReveal();
    if (hasGsap) ScrollTrigger.refresh();
  }

  $$(".lang__btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var l = b.getAttribute("data-lang");
      if (l !== currentLang) applyLang(l);
    });
  });

  /* ---------- Tema claro/escuro ---------- */
  var themeBtn = $(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      store("theme", next);
    });
  }

  /* ---------- Menu mobile ---------- */
  var menuBtn = $(".menu-toggle");
  var mobileMenu = $(".mobile-menu");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    if (mobileMenu) mobileMenu.setAttribute("aria-hidden", String(!open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
  $$(".mobile-menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- Header: esconde ao rolar para baixo ---------- */
  var header = $(".header");
  var lastY = 0;
  function onScroll(y) {
    if (!header) return;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > lastY && y > 300 && !root.classList.contains("menu-open"));
    lastY = y;
  }
  window.addEventListener("scroll", function () { if (!lenis) onScroll(window.scrollY); }, { passive: true });

  /* ---------- Links internos (#) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      var target = id === "#" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: id === "#" ? 0 : -20, duration: 1.4 });
      else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* Abrir/fechar listas (ex.: competências) muda a altura: recalcula as animações de rolagem */
  $$("details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  });

  /* ---------- Carrosséis de projetos (home) ---------- */
  $$("[data-carousel]").forEach(function (car) {
    var track = $(".carousel__track", car);
    var prev = $('.carousel__btn[data-dir="-1"]', car), next = $('.carousel__btn[data-dir="1"]', car);
    if (!track) return;
    function step() { var c = track.querySelector(".ccard"); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth; }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    [prev, next].forEach(function (b) {
      if (b) b.addEventListener("click", function () { track.scrollBy({ left: step() * Number(b.getAttribute("data-dir")), behavior: reduceMotion ? "auto" : "smooth" }); });
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: step() * (e.key === "ArrowRight" ? 1 : -1) }); }
    });
    // rolagem do mouse sobre os cards move o carrossel para o lado;
    // nas pontas, a rolagem volta para a página
    var target = 0, raf = null, idle = null;
    function tick() {
      var d = target - track.scrollLeft;
      if (Math.abs(d) < 0.5) { track.scrollLeft = target; raf = null; return; }
      track.scrollLeft += reduceMotion ? d : d * 0.18;
      raf = requestAnimationFrame(tick);
    }
    track.addEventListener("wheel", function (e) {
      if (e.ctrlKey) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 40;
      var max = track.scrollWidth - track.clientWidth;
      var base = raf ? target : track.scrollLeft;
      if ((delta > 0 && base >= max - 1) || (delta < 0 && base <= 1)) return;
      e.preventDefault(); e.stopPropagation();
      target = Math.max(0, Math.min(max, base + delta));
      track.classList.add("is-wheeling");
      clearTimeout(idle); idle = setTimeout(function () { track.classList.remove("is-wheeling"); }, 300);
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------- Divide texto em letras / palavras ---------- */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = "";
    text.split("").forEach(function (ch) {
      var s = document.createElement("span");
      s.className = "char";
      s.textContent = ch === " " ? " " : ch;
      el.appendChild(s);
    });
    return $$(".char", el);
  }
  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = "";
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return $$(".word", el);
  }

  /* Texto "Sobre mim" que acende palavra por palavra ao rolar */
  function buildWordReveal() {
    if (!animate) return;
    var el = $(".reveal-words");
    if (!el) return;
    if (wordTrigger) { wordTrigger.kill(); wordTrigger = null; }
    var words = splitWords(el);
    var tween = gsap.fromTo(words, { opacity: 0.15 }, {
      opacity: 1, stagger: 0.05, ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true }
    });
    wordTrigger = tween.scrollTrigger;
  }

  /* Aplica idioma salvo (se for inglês) */
  if (currentLang === "en") applyLang("en");

  /* ---------- Hero: título que se digita alternando o que faço ---------- */
  function startRoles() {
    var word = $("[data-roles]");
    if (!word) return;
    var box = word.parentNode;
    var i = 0, timer = null;
    function roles() {
      var d = (window.I18N || {})[currentLang] || {};
      return String(d["hero.roles"] || word.textContent).split("|");
    }
    function erase(cb) {
      box.classList.add("is-typing");
      (function del() {
        var t = word.textContent;
        if (!t.length) return cb();
        word.textContent = t.slice(0, -1);
        timer = setTimeout(del, 38);
      })();
    }
    function type(text, cb) {
      var n = 0;
      (function add() {
        word.textContent = text.slice(0, ++n);
        if (n < text.length) timer = setTimeout(add, 75); else { box.classList.remove("is-typing"); cb(); }
      })();
    }
    function next() {
      timer = setTimeout(function () {
        var list = roles();
        i = (i + 1) % list.length;
        erase(function () { timer = setTimeout(function () { type(list[i], next); }, 250); });
      }, 2400);
    }
    next();
  }

  /* ---------- "Reduzir movimento" ligado: só esmaecer, sem deslizar nem dar zoom ---------- */
  function softMotion() {
    root.classList.add("soft");
    var els = $$(".reveal-up, .media-reveal, .hero__title .line");
    els.forEach(function (el) { el.classList.add("soft-hide"); });
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("soft-hide"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" }) : null;
    function start() {
      root.classList.remove("js");
      if (io) els.forEach(function (el) { io.observe(el); });
      else els.forEach(function (el) { el.classList.remove("soft-hide"); });
      startRoles();
    }
    if (!loader) return start();
    // home: assinatura pronta e o slogan inteiro de uma vez; demais páginas: só um instante
    var slogan = $(".loader__slogan"), typed = $(".loader__typed"), dot = $(".loader__dot");
    if (slogan && typed) {
      var d = (window.I18N || {})[currentLang] || {};
      typed.textContent = ["loader.w1", "loader.w2", "loader.w3"].map(function (k) { return d[k]; }).filter(Boolean).join(". ");
      if (dot) dot.classList.add("is-on");
    }
    loader.classList.add("loader--soft");
    setTimeout(function () {
      loader.classList.add("is-out");
      setTimeout(function () { loader.remove(); start(); }, 650);
    }, slogan ? 1800 : 300);
  }

  /* ---------- Sem animação: mostra tudo e encerra ---------- */
  var loader = $(".loader");
  if (!animate) {
    $$(".bar__fill").forEach(function (el) { el.style.setProperty("--v", el.getAttribute("data-value")); });
    $$("[data-count]").forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
    // "Reduzir movimento" ligado ou biblioteca de animação indisponível: versão suave (entrada + esmaecer + digitação)
    softMotion();
    // assinatura já completa, sem animação (preferência de redução de movimento)
    if (window.BrandSign) window.BrandSign.ready().then(function () {
      $$('[data-brand-sign]').forEach(function (h) { if (h.isConnected && h.getClientRects().length) window.BrandSign.finish(window.BrandSign.mount(h)); });
    });
    window.addEventListener("scroll", function () { onScroll(window.scrollY); }, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Rolagem suave (Lenis) ---------- */
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on("scroll", function (e) { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // trava durante o loader
  }

  /* ---------- Hero: prepara letras ---------- */
  var heroChars = [];
  $$(".hero__title .split").forEach(function (el) { heroChars = heroChars.concat(splitChars(el)); });
  gsap.set(heroChars, { yPercent: 110 });

  /* ---------- Loader → entrada do hero ----------
     Home: a assinatura "Bruna Antunes" se constrói na tela de entrada.
     Demais páginas: contador 0–100 e a assinatura do cabeçalho se escreve rápido. */
  var B = window.BrandSign;
  var introHost = $('[data-brand-sign="intro"]');
  var headerHost = $('[data-brand-sign="header"]');
  var fontWait = B ? Promise.race([B.ready(), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();

  fontWait.then(function () {
    var hp = B && headerHost ? B.mount(headerHost) : null;
    var intro = gsap.timeline({ defaults: { ease: "expo.out" } });
    var headerTl = null;

    if (B && introHost) {
      var ip = B.mount(introHost);
      var signTl = B.timeline(ip, 1);
      if (signTl) intro.add(signTl);
      // a assinatura diminui e sobe; o slogan é digitado embaixo, uma palavra de cada vez
      var slogan = $(".loader__slogan"), typed = $(".loader__typed"), dot = $(".loader__dot");
      var dict = (window.I18N || {})[currentLang] || {};
      var words = ["loader.w1", "loader.w2", "loader.w3"].map(function (k) { return dict[k]; }).filter(Boolean);
      intro.to({}, { duration: 0.4 });            // respira com a marca completa
      if (slogan && words.length) {
        intro.to(introHost, { scale: function () { return window.innerWidth < 700 ? 0.7 : 0.5; }, y: function () { return -window.innerHeight * 0.06; }, duration: 0.9, ease: "expo.inOut" });
        intro.add(function () { slogan.classList.add("is-typing"); });
        words.forEach(function (word, i) {
          var t = { n: 0 };
          intro.to(t, {
            n: word.length, duration: word.length * 0.07, ease: "none",
            onUpdate: function () { typed.textContent = word.slice(0, Math.round(t.n)); }
          }, "+=0.15");
          intro.add(function () { dot.classList.add("is-on"); });
          intro.to({}, { duration: i === words.length - 1 ? 0.7 : 0.55 });
          if (i < words.length - 1) {
            intro.add(function () { dot.classList.remove("is-on"); });
            intro.to(t, {
              n: 0, duration: word.length * 0.03, ease: "none",
              onUpdate: function () { typed.textContent = word.slice(0, Math.round(t.n)); }
            });
          }
        });
        intro.add(function () { slogan.classList.remove("is-typing"); });
      } else {
        intro.to({}, { duration: 0.4 });
      }
      if (hp) B.finish(hp);
    } else {
      var count = { v: 0 };
      var countEl = $(".loader__count");
      intro.to(count, {
        v: 100, duration: 1.4, ease: "power2.inOut",
        onUpdate: function () { if (countEl) countEl.textContent = Math.round(count.v); }
      });
      if (hp) headerTl = B.timeline(hp, 0.55);
    }

    intro
      .to(loader, { yPercent: -100, duration: 1, ease: "expo.inOut" })
      .to(heroChars, { yPercent: 0, duration: 1.3, stagger: 0.035 }, "-=0.45")
      .to(".hero .reveal-up", { opacity: 1, y: 0, duration: 1.1, stagger: 0.12 }, "-=1")
      .from(".header", { y: -30, opacity: 0, duration: 1, clearProps: "transform,opacity" }, "<")
      .from($(".hero__scroll") || {}, { opacity: 0, duration: 1 }, "<0.3")
      .add(function () {
        if (loader) loader.remove();
        if (lenis) lenis.start();
      }, "<")
      .add(startRoles);
    if (headerTl) intro.add(headerTl, "<0.1");
  });

  /* ---------- Brilho do hero segue o mouse ---------- */
  var glow = $(".hero__glow");
  if (glow && finePointer) {
    var gx = gsap.quickTo(glow, "x", { duration: 1.6, ease: "power3" });
    var gy = gsap.quickTo(glow, "y", { duration: 1.6, ease: "power3" });
    window.addEventListener("mousemove", function (e) {
      gx((e.clientX / window.innerWidth - 0.5) * 160);
      gy((e.clientY / window.innerHeight - 0.5) * 120);
    });
  }

  /* Hero sai suavemente ao rolar */
  gsap.to(".hero .container", {
    yPercent: -12, opacity: 0.25, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* ---------- Transição entre seções ----------
     A seção que chega sobe como um painel (cantos arredondados que se abrem);
     a que sai recua um pouco e escurece. */
  var panels = $(".hero") ? $$("main > section").filter(function (s) { return !s.classList.contains("hero"); }) : [];
  panels.forEach(function (sec, idx) {
    var inner = sec.querySelector(":scope > .container") || sec;
    sec.classList.add("panel");
    gsap.fromTo(sec,
      { clipPath: "inset(0% 3.5% 0% 3.5% round 40px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "top 25%", scrub: 0.6 } });
    gsap.fromTo(inner,
      { y: 120 },
      { y: 0, ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "top 25%", scrub: 0.6 } });
    if (idx < panels.length - 1) {
      gsap.to(inner, {
        opacity: 0.35, scale: 0.97, ease: "none", transformOrigin: "50% 0%",
        scrollTrigger: { trigger: panels[idx + 1], start: "top 90%", end: "top 20%", scrub: 0.6 }
      });
    }
  });

  /* ---------- Faixa em movimento (acelera com a rolagem) ---------- */
  if (track) {
    var marqueeTween = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = self.getVelocity() / 300;
        gsap.to(marqueeTween, { timeScale: gsap.utils.clamp(-6, 6, 1 + Math.abs(v)) * (self.direction === -1 ? -1 : 1), duration: 0.2, overwrite: true });
        gsap.to(marqueeTween, { timeScale: self.direction === -1 ? -1 : 1, duration: 1.2, delay: 0.2 });
      }
    });
  }

  /* ---------- Elementos que sobem ao entrar na tela ---------- */
  $$(".reveal-up").forEach(function (el) {
    if (el.closest(".hero")) return;
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.1, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  /* ---------- Cards: revelação + parallax da imagem ---------- */
  $$(".card").forEach(function (card) {
    var media = $(".card__media", card);
    var img = $("img", card);
    var info = $(".card__info", card);
    gsap.fromTo(media, { clipPath: "inset(18% 6% 0% 6% round 20px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: card, start: "top 85%", once: true }
    });
    gsap.from(info, {
      opacity: 0, y: 24, duration: 1, ease: "expo.out", delay: 0.2,
      scrollTrigger: { trigger: card, start: "top 85%", once: true }
    });
    gsap.fromTo(img, { yPercent: -10 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* ---------- Texto "Sobre" palavra por palavra ---------- */
  buildWordReveal();

  /* ---------- Contadores ---------- */
  $$("[data-count]").forEach(function (el) {
    var end = parseInt(el.getAttribute("data-count"), 10) || 0;
    var o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onUpdate: function () { el.textContent = Math.round(o.v); }
    });
  });

  /* ---------- Título do contato ---------- */
  gsap.from(".contact__title .split", {
    yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.12,
    scrollTrigger: { trigger: ".contact__title", start: "top 85%", once: true }
  });

  /* ---------- Estudos de caso ---------- */
  // Barra de progresso de leitura
  var progress = $(".progress span");
  if (progress) {
    gsap.to(progress, {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 }
    });
  }

  // Gráfico de barras
  $$(".bar").forEach(function (bar) {
    var fill = $(".bar__fill", bar);
    if (!fill) return;
    gsap.fromTo(fill, { "--v": 0 }, {
      "--v": parseFloat(fill.getAttribute("data-value")) || 0,
      duration: 1.6, ease: "expo.out",
      scrollTrigger: { trigger: bar, start: "top 88%", once: true }
    });
  });

  // Imagens que se revelam ao entrar na tela
  $$(".media-reveal").forEach(function (el) {
    gsap.fromTo(el, { clipPath: "inset(14% 5% 0% 5% round 20px)", opacity: 0.4 }, {
      clipPath: "inset(0% 0% 0% 0% round 20px)", opacity: 1, duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  // Parallax suave dentro das imagens
  $$(".parallax img").forEach(function (img) {
    gsap.fromTo(img, { yPercent: -8 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  // Página inteira rolando dentro de uma tela (notebook/celular) conforme o scroll
  $$("[data-scroll-shot]").forEach(function (screen) {
    var img = $("img", screen);
    if (!img) return;
    gsap.to(img, {
      y: function () { return -Math.max(0, img.offsetHeight - screen.clientHeight); },
      ease: "none",
      scrollTrigger: { trigger: screen, start: "top 75%", end: "bottom 15%", scrub: 0.6, invalidateOnRefresh: true }
    });
    img.addEventListener("load", function () { ScrollTrigger.refresh(); });
  });

  /* ---------- Cursor personalizado ---------- */
  var cursor = $(".cursor");
  if (cursor && finePointer) {
    var cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
    var cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
    window.addEventListener("mousemove", function (e) { cx(e.clientX); cy(e.clientY); });
    document.addEventListener("mouseover", function (e) {
      var t = e.target;
      var view = t.closest && t.closest("[data-cursor]");
      var link = t.closest && t.closest("a, button");
      cursor.classList.toggle("is-view", !!view);
      cursor.classList.toggle("is-link", !view && !!link);
    });
    document.addEventListener("mouseleave", function () { gsap.to(cursor, { opacity: 0, duration: 0.2 }); });
    document.addEventListener("mouseenter", function () { gsap.to(cursor, { opacity: 1, duration: 0.2 }); });
  } else if (cursor) {
    cursor.remove();
  }

  /* ---------- Botões magnéticos ---------- */
  if (finePointer) {
    $$(".magnetic").forEach(function (el) {
      var mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      var my = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener("mouseleave", function () { mx(0); my(0); });
    });
  }

  /* Recalcula posições quando as fontes carregarem */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
