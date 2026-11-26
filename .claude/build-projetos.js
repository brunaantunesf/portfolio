/* =========================================================
   Gera a página Projetos (mosaico por categoria) e os carrosséis da home
   a partir de uma lista única de projetos.
   Uso: node .claude/build-projetos.js
   Para adicionar um projeto: inclua um item em PROJECTS e rode de novo.
   ========================================================= */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const R = (p) => path.join(ROOT, p);

const CATS = [
  { id: "produtos", n: "01", key: "cat1" },
  { id: "ecommerce", n: "02", key: "cat2" },
  { id: "midias", n: "03", key: "cat3" },
];

/* home: true = aparece no carrossel da home (3 por categoria)
   mosaic: "a" (60/40), "b" (40/60) ou "c" (uma imagem larga)
   second: segunda imagem do mosaico; phones: duas telas de celular sobre a cor "bg" */
const PROJECTS = [
  { cat: "produtos", slug: "poupi", key: "p27", year: 2026, meta: "PWA · Desktop · IA", home: true, mosaic: "a",
    cover: "assets/img/poupi/capa.jpg" },
  { cat: "produtos", slug: "aplicativo-hospital", key: "p16", year: 2024, meta: "Mobile · iOS & Android", home: true, mosaic: "a",
    cover: "assets/img/aplicativo-hospital/capa.jpg", phones: ["assets/img/aplicativo-hospital/paciente-home.jpg", "assets/img/aplicativo-hospital/medico-prontuario.jpg"], bg: "#0034CF" },
  { cat: "produtos", slug: "central-do-paciente", key: "p17", year: 2023, meta: "Mobile · Low-code", mosaic: "b",
    cover: "assets/img/central-do-paciente/capa.jpg", phones: ["assets/img/central-do-paciente/home.jpg", "assets/img/central-do-paciente/espera.jpg"], bg: "#9E0F34" },
  { cat: "produtos", slug: "talkers", key: "p18", year: 2023, meta: "Desktop · Mobile", home: true, mosaic: "a",
    cover: "assets/img/talkers/capa.jpg", phones: ["assets/img/talkers/m-medicos.jpg", "assets/img/talkers/m-mensagem.jpg"], bg: "#3BAD13" },
  { cat: "produtos", slug: "pesquisa-de-mercado", key: "p25", year: 2023, meta: "Mobile · Tablet · Low-code", mosaic: "b",
    cover: "assets/img/pesquisa/capa.jpg", phones: ["assets/img/pesquisa/m-menu.jpg", "assets/img/pesquisa/m-qualitativa.jpg"], bg: "#00358E" },
  { cat: "produtos", slug: "clic", key: "p26", year: 2023, meta: "Desktop · PT/ES", mosaic: "a",
    cover: "assets/img/clic/capa.jpg" },
  { cat: "produtos", slug: "prefeitura-digital", key: "p19", year: 2022, meta: "App · Desktop · Low-code", mosaic: "b",
    cover: "assets/img/prefeitura-digital/capa.jpg", phones: ["assets/img/prefeitura-digital/m-home.jpg", "assets/img/prefeitura-digital/login.jpg"], bg: "#61AE30" },
  { cat: "produtos", slug: "transformacao-digital", key: "p20", year: 2022, meta: "Mobile · Low-code", mosaic: "a",
    cover: "assets/img/instituto-saude/capa.jpg" },
  { cat: "produtos", slug: "sim-maternidade", key: "p1", year: 2024, meta: "Mobile · Web", home: true, mosaic: "a",
    cover: "assets/img/sim-maternidade/capa.svg", second: "assets/img/sim-maternidade/tela-portal-web.png" },

  { cat: "ecommerce", slug: "pecas-automotivas", key: "p9", year: 2022, meta: "VTEX", home: true, mosaic: "a",
    cover: "assets/img/pecas-automotivas/capa.jpg", second: "assets/img/pecas-automotivas/variacao-lado.jpg" },
  { cat: "ecommerce", slug: "influencer-digital", key: "p8", year: 2022, meta: "Nuvemshop", home: true, mosaic: "b",
    cover: "assets/img/influencer-digital/capa.jpg", second: "assets/img/influencer-digital/desktop-banners.jpg" },
  { cat: "ecommerce", slug: "orbit-ads", key: "p3", year: 2022, meta: "WordPress", home: true, mosaic: "a",
    cover: "assets/img/orbit-ads/capa.jpg", second: "assets/img/orbit-ads/desktop-hero.jpg" },
  { cat: "ecommerce", slug: "moveis-decoracao", key: "p6", year: 2022, meta: "Tray", mosaic: "b",
    cover: "assets/img/moveis-decoracao/capa.jpg", second: "assets/img/moveis-decoracao/desktop-topo.jpg" },
  { cat: "ecommerce", slug: "papelaria", key: "p7", year: 2022, meta: "Tray", mosaic: "a",
    cover: "assets/img/papelaria/capa.jpg", second: "assets/img/papelaria/desktop-categorias.jpg" },
  { cat: "ecommerce", slug: "loja-de-moveis", key: "p10", year: 2022, meta: "Tray · Redesign", mosaic: "b",
    cover: "assets/img/loja-de-moveis/capa.jpg", second: "assets/img/loja-de-moveis/desktop-categorias.jpg" },
  { cat: "ecommerce", slug: "produtos-naturais", key: "p11", year: 2022, meta: "VTEX", mosaic: "a",
    cover: "assets/img/produtos-naturais/capa.jpg", second: "assets/img/produtos-naturais/desktop-objetivos-2.jpg" },
  { cat: "ecommerce", slug: "moda-feminina", key: "p12", year: 2022, meta: "Tray", mosaic: "b",
    cover: "assets/img/moda-feminina/capa.jpg", second: "assets/img/moda-feminina/produto-topo.jpg" },
  { cat: "ecommerce", slug: "marca-infantil", key: "p13", year: 2022, meta: "Tray", mosaic: "c",
    cover: "assets/img/marca-infantil/capa.jpg" },
  { cat: "ecommerce", slug: "loja-de-acessorios", key: "p14", year: 2022, meta: "Tray", mosaic: "a",
    cover: "assets/img/loja-de-acessorios/capa.jpg", second: "assets/img/loja-de-acessorios/produto.jpg" },
  { cat: "ecommerce", slug: "sex-shop", key: "p15", year: 2022, meta: "Tray", mosaic: "b",
    cover: "assets/img/sex-shop/capa.jpg", second: "assets/img/sex-shop/produto-topo.jpg" },

  { cat: "midias", slug: "acessorios-beleza", key: "p22", year: 2023, meta: "Social media · Banners", home: true, mosaic: "c",
    cover: "assets/img/acessorios-beleza/capa.jpg" },
  { cat: "midias", slug: "materiais-construcao", key: "p23", year: 2022, meta: "Social media · Ads", home: true, mosaic: "c",
    cover: "assets/img/construcao/capa.jpg" },
  { cat: "midias", slug: "loja-autopecas", key: "p24", year: 2022, meta: "Social media · Black Friday", mosaic: "c",
    cover: "assets/img/autopecas/capa.jpg" },
  { cat: "midias", slug: "servicos-automotivos", key: "p21", year: 2022, meta: "Social media · Freelance", home: true, mosaic: "c",
    cover: "assets/img/servicos-automotivos/capa.jpg" },
];

// ordena: mais recente primeiro (provisórios por último; mesmo ano mantém a ordem da lista)
PROJECTS.sort((a, b) => (a.placeholder ? 0 : a.year) < (b.placeholder ? 0 : b.year) ? 1 : (a.placeholder ? 0 : a.year) > (b.placeholder ? 0 : b.year) ? -1 : 0);

// confere se todas as imagens existem
const missing = [];
for (const p of PROJECTS) for (const f of [p.cover, p.second, ...(p.phones || [])].filter(Boolean)) if (!fs.existsSync(R(f))) missing.push(f);
if (missing.length) { console.error("Imagens não encontradas:\n" + missing.join("\n")); process.exit(1); }

// lê títulos (pt) do i18n para o texto inicial do HTML
const vm = require("vm"); const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(R("js/i18n.js"), "utf8"), ctx);
const PT = ctx.window.I18N.pt;
const t = (k) => PT[k] || "";
const href = (p) => "projetos/" + p.slug + ".html";
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ---------- Página Projetos: mosaico ---------- */
function tile(src, cls = "") {
  return `<span class="mosaic__tile ${cls}"><img src="${src}" alt="" loading="lazy"></span>`;
}
function phonesTile(p) {
  return `<span class="mosaic__tile mosaic__tile--phones" style="--tile:${p.bg}">${p.phones.map(s => `<span class="mosaic__phone"><img src="${s}" alt="" loading="lazy"></span>`).join("")}</span>`;
}
function row(p) {
  // grade de 2 em 2: cada projeto é um card com a capa e o texto embaixo
  return `
          <a href="${href(p)}" class="prow reveal-up" data-cursor>
            <span class="prow__media">${tile(p.cover, "mosaic__tile--main").replace('alt=""', `alt="${t(p.key + ".alt")}" data-i18n-alt="${p.key}.alt"`)}</span>
            <div class="prow__head">
              <div>
                <h3 class="prow__title" data-i18n="${p.key}.title">${t(p.key + ".title")}</h3>
                <p class="prow__desc" data-i18n="${p.key}.desc">${t(p.key + ".desc")}</p>
              </div>
              <p class="prow__meta">${p.meta} <span>${p.year}</span></p>
            </div>
          </a>`;
}
function countKey(n) { return "cat.count" + n; }

let projetosMain = `<main id="conteudo">
    <section class="hero hero--case">
      <div class="hero__glow" aria-hidden="true"></div>
      <div class="container">
        <p class="eyebrow reveal-up" data-i18n="pp.eyebrow">Portfólio</p>
        <h1 class="hero__title case__title" aria-label="Projetos">
          <span class="line"><span class="split" data-i18n="nav.work">Projetos</span></span>
        </h1>
        <p class="case__subtitle reveal-up" data-i18n="pp.lead">${t("pp.lead")}</p>
        <nav class="cats cats--page reveal-up" aria-label="Categorias de projetos" data-i18n-aria="cats.aria">
${CATS.map(c => `          <a href="#${c.id}" class="cats__link"><span>${c.n}</span> <span data-i18n="${c.key}.title">${t(c.key + ".title")}</span></a>`).join("\n")}
        </nav>
      </div>
    </section>
`;
for (const c of CATS) {
  const list = PROJECTS.filter(p => p.cat === c.id);
  projetosMain += `
    <section class="work work--page" id="${c.id}">
      <div class="container">
        <header class="category__head reveal-up">
          <span class="category__n">${c.n}</span>
          <h2 class="category__title"><span data-i18n="${c.key}.title">${t(c.key + ".title")}</span> <em data-i18n="${c.key}.sub">${t(c.key + ".sub")}</em></h2>
          <span class="category__count" data-i18n="${countKey(list.length)}">${t(countKey(list.length))}</span>
        </header>
        <div class="prows">${list.map(row).join("")}
        </div>
      </div>
    </section>
`;
}
projetosMain += `
    <section class="contact" id="contato">
      <div class="container">
        <p class="eyebrow reveal-up"><span>✦</span> <span data-i18n="contact.eyebrow">Contato</span></p>
        <h2 class="contact__title">
          <span class="line"><span class="split" data-i18n="contact.t1">Vamos criar</span></span>
          <span class="line"><em class="split" data-i18n="contact.t2">algo juntos?</em></span>
        </h2>
        <div class="contact__links">
          <a href="mailto:antunessbrunaa@gmail.com" class="contact__mail magnetic">antunessbrunaa@gmail.com</a>
          <a href="https://www.linkedin.com/in/bruna-antunes-27a93572/" target="_blank" rel="noopener" class="btn btn--ghost magnetic">LinkedIn
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a>
        </div>
      </div>
    </section>
  </main>`;

/* ---------- Home: carrosséis ---------- */
function ccard(p) {
  return `
              <a href="${href(p)}" class="ccard" data-cursor>
                <span class="ccard__media"><img src="${p.cover}" alt="${t(p.key + ".alt")}" data-i18n-alt="${p.key}.alt" loading="lazy"></span>
                <span class="ccard__info">
                  <span class="ccard__title" data-i18n="${p.key}.title">${t(p.key + ".title")}</span>
                  <span class="ccard__meta">${p.meta} · ${p.year}</span>
                </span>
              </a>`;
}
let carousels = CATS.map(c => {
  const list = PROJECTS.filter(p => p.cat === c.id && p.home).slice(0, 3);
  return `
        <div class="carousel reveal-up" data-carousel>
          <div class="carousel__head">
            <h3 class="category__title"><span class="category__n">${c.n}</span> <span data-i18n="${c.key}.title">${t(c.key + ".title")}</span> <em data-i18n="${c.key}.sub">${t(c.key + ".sub")}</em></h3>
            <div class="carousel__ctrl">
              <button class="carousel__btn" data-dir="-1" aria-label="Anterior" data-i18n-aria="car.prev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
              <button class="carousel__btn" data-dir="1" aria-label="Próximo" data-i18n-aria="car.next">${ARROW}</button>
              <a href="projetos.html#${c.id}" class="carousel__all"><span data-i18n="car.all">Ver todos</span> ${ARROW}</a>
            </div>
          </div>
          <div class="carousel__track" tabindex="0">${list.map(ccard).join("")}
          </div>
        </div>`;
}).join("\n");
const homeWork = `<section class="work" id="projetos">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow reveal-up"><span>02</span> <span data-i18n="work.eyebrow">Trabalhos selecionados</span></p>
          <h2 class="section-title reveal-up" data-i18n-html="work.title">${t("work.title")}</h2>
        </div>
${carousels}
        <div class="work__more reveal-up">
          <a href="projetos.html" class="btn btn--primary magnetic"><span data-i18n="work.allbtn">Ver todos os projetos</span> ${ARROW}</a>
        </div>
      </div>
    </section>`;

/* ---------- Escreve arquivos ---------- */
let index = fs.readFileSync(R("index.html"), "utf8");
const a = index.indexOf('<section class="work" id="projetos">');
// fim da seção work = comentário da próxima seção (Contato)
const introAt = index.indexOf("<!-- CONTATO -->", a);
if (a < 0 || introAt < 0) throw new Error("seção work não encontrada na home");
index = index.slice(0, a) + homeWork + "\n\n    " + index.slice(introAt);
// menu: Projetos → página Projetos
index = index.replace(/<a href="#projetos" class="nav__link" data-i18n="nav.work">/, '<a href="projetos.html" class="nav__link" data-i18n="nav.work">')
             .replace(/<a href="#projetos" data-i18n="nav.work">/, '<a href="projetos.html" data-i18n="nav.work">');
fs.writeFileSync(R("index.html"), index);

// página Projetos a partir do cabeçalho/rodapé da home
const headEnd = index.indexOf('<main id="conteudo">'), tailStart = index.indexOf("</main>") + 7;
let head = index.slice(0, headEnd), tail = index.slice(tailStart);
head = head.replace(/<title>[^<]*<\/title>/, "<title>Projetos | Bruna Antunes</title>")
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Projetos de Bruna Antunes, Product Designer: produtos digitais, web e e-commerce e mídias digitais.">')
  .replace(/<link rel="stylesheet" href="css\/style.css">/, '<link rel="stylesheet" href="css/style.css">\n  <link rel="stylesheet" href="css/projetos.css">')
  .replace(/<div class="loader loader--brand" aria-hidden="true">[\s\S]*?<\/div>/, '<div class="loader" aria-hidden="true">\n    <span class="loader__name" data-i18n="nav.work">Projetos</span>\n    <span class="loader__count">0</span>\n  </div>')
  .replace('<a href="projetos.html" class="nav__link" data-i18n="nav.work">', '<a href="projetos.html" class="nav__link" data-i18n="nav.work" aria-current="page">')
  .replace(/<a href="#" class="nav__link" data-i18n="nav.home" aria-current="page">/, '<a href="index.html" class="nav__link" data-i18n="nav.home">')
  .replace(/<a href="#" data-i18n="nav.home">/, '<a href="index.html" data-i18n="nav.home">')
  .replace(/<a href="#(sobre)"/g, '<a href="index.html#$1"');
if (!head.includes("css/projetos.css")) head = head.replace("</head>", '  <link rel="stylesheet" href="css/projetos.css">\n</head>');
fs.writeFileSync(R("projetos.html"), head + projetosMain + tail);

// páginas de projeto: menu "Projetos" e "Todos os projetos" → página Projetos
for (const f of fs.readdirSync(R("projetos")).filter(f => f.endsWith(".html"))) {
  let s = fs.readFileSync(R("projetos/" + f), "utf8");
  s = s.replace(/href="\.\.\/index\.html#projetos"/g, 'href="../projetos.html"')
       .replace(/href="\.\.\/index\.html#(produtos|ecommerce|midias)"/g, 'href="../projetos.html#$1"');
  fs.writeFileSync(R("projetos/" + f), s);
}
console.log("ok · projetos:", PROJECTS.length, "· home:", PROJECTS.filter(p => p.home).length);
