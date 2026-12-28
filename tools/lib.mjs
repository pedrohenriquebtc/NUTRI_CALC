/* Biblioteca do gerador de páginas do Nutri Calc (uso apenas em desenvolvimento) */

export const SITE = "Nutri Calc";
export const ORIGEM = "https://pedrohenriquebtc.github.io/NUTRI_CALC";
export const EMAIL = "pedrohenriquebastos@gmail.com";
export const DATA_EXTENSO = "28 de dezembro de 2026";
export const DATA_ISO = "2026-12-28";

export function esc(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* ------------------------------------------------------------------ */
/* Ícones SVG inline (mesma família, traço 2)                         */
/* ------------------------------------------------------------------ */

const ICONES = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrowRight: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  flame:
    '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  droplet:
    '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  flask:
    '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  alert:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  trendingDown:
    '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  fileText:
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  clipboardList:
    '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  sparkles:
    '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.287 1.288L3 12l5.8 1.9a2 2 0 0 1 1.288 1.287L12 21l1.9-5.8a2 2 0 0 1 1.287-1.288L21 12l-5.8-1.9a2 2 0 0 1-1.288-1.287Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  percent: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  ruler:
    '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  personStanding:
    '<circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  hourglass:
    '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  egg: '<path d="M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z"/>',
  calendar:
    '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
};

export function icone(nome, classes = "", extras = "") {
  return `<svg class="${classes}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extras ? " " + extras : ""}>${ICONES[nome]}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Cabeçalho, rodapé e estrutura                                      */
/* ------------------------------------------------------------------ */

const LINKS_NAV = [
  ["home", "Home", "index.html"],
  ["ferramentas", "Ferramentas", "index.html#ferramentas"],
  ["painel", "Meu painel", "painel.html"],
  ["sobre", "Sobre", "sobre.html"],
];

function cabecalho(ativo) {
  const itens = LINKS_NAV.map(([chave, rotulo, href], i) => {
    /* "Ferramentas" agrupa as calculadoras: nas páginas de ferramenta ele fica como item atual do grupo */
    const atual = chave !== ativo ? "" : (chave === "ferramentas" ? ' aria-current="true"' : ' aria-current="page"');
    return `<li class="nav-item"><a href="${href}" class="nav-link"${atual} style="--i:${i}">${rotulo}</a></li>`;
  }).join("\n            ");

  return `<header class="site-header">
    <div class="container-page flex h-16 items-center justify-between gap-3">
      <a href="index.html" class="brand-link" aria-label="${SITE} — página inicial">
        <span class="brand-icone">${icone("droplet", "h-5 w-5")}</span>
        <span class="text-lg font-extrabold tracking-tight text-ink-strong sm:text-xl">Nutri <span class="text-brand-text">Calc</span></span>
      </a>
      <div class="flex items-center gap-1">
        <nav id="menu-principal" class="menu-movel" data-aberto="false" aria-label="Navegação principal">
          <ul class="nav-lista flex flex-col gap-1 px-4 py-4 sm:px-6 md:flex-row md:items-center md:gap-1 md:p-0" data-nav-lista>
            ${itens}
            <li class="nav-indicador" aria-hidden="true"></li>
          </ul>
        </nav>
        <button type="button" class="icon-btn" data-tema-toggle aria-pressed="false" aria-label="Modo escuro" title="Ativar modo escuro">
          <span class="icon-swap" aria-hidden="true">
            ${icone("moon", "icone-lua h-5 w-5")}
            ${icone("sun", "icone-sol h-5 w-5")}
          </span>
        </button>
        <button type="button" id="menu-btn" class="icon-btn menu-btn md:hidden" aria-controls="menu-principal" aria-expanded="false" aria-label="Abrir menu">
          <span class="icon-swap" aria-hidden="true">
            ${icone("menu", "icone-menu h-6 w-6")}
            ${icone("close", "icone-fechar h-6 w-6")}
          </span>
        </button>
      </div>
    </div>
  </header>`;
}

function rodape() {
  const links = [
    ["sobre.html", "Sobre"],
    ["politica-de-privacidade.html", "Política de Privacidade"],
    ["termos-de-uso.html", "Termos de Uso"],
    ["aviso-legal.html", "Aviso Legal"],
    ["contato.html", "Contato"],
  ]
    .map(([href, rotulo]) => `<li><a href="${href}" class="footer-link">${rotulo}</a></li>`)
    .join("\n          ");

  return `<footer class="site-footer">
    <div class="container-page flex flex-col gap-2 py-4 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <p>© <span data-ano-atual>2026</span> ${SITE} · Conteúdo educativo: os resultados não substituem a avaliação de um nutricionista ou médico.</p>
      <nav aria-label="Links institucionais" class="shrink-0">
        <ul class="flex flex-wrap items-center gap-x-4 gap-y-1">
          ${links}
        </ul>
      </nav>
    </div>
  </footer>`;
}

/* Evita piscar o tema errado: roda antes do CSS pintar a página */
const SCRIPT_TEMA = `  <script>
    (function () {
      var t = "claro";
      try {
        t = localStorage.getItem("tema");
      } catch (e) {
        /* armazenamento indisponível: segue o sistema abaixo */
      }
      if (t !== "claro" && t !== "escuro") {
        t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
      }
      document.documentElement.setAttribute("data-tema", t);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute("content", t === "escuro" ? "#0b1220" : "#e8f2f4");
      }
    })();
  </script>`;

/* Monta o JSON-LD de uma calculadora: FAQPage + BreadcrumbList + WebApplication */
function comporJsonLd({ jsonLd, breadcrumb, arquivo, nome, descricao }) {
  if (!jsonLd || !breadcrumb || !breadcrumb.length) {
    return jsonLd;
  }
  const url = ORIGEM + "/" + arquivo;
  const base = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((bloco) => {
    const copia = { ...bloco };
    delete copia["@context"];
    return copia;
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...base,
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumb.map(([rotulo, href], indice) => ({
          "@type": "ListItem",
          position: indice + 1,
          name: rotulo,
          item: href ? ORIGEM + "/" + href.replace(/^index\.html$/, "") : url,
        })),
      },
      {
        "@type": "WebApplication",
        name: nome,
        url,
        description: descricao,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        browserRequirements: "Requer JavaScript",
        inLanguage: "pt-BR",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        isPartOf: { "@type": "WebSite", name: SITE, url: ORIGEM + "/" },
      },
    ],
  };
}

/**
 * Monta uma página completa.
 * @param {object} p
 * @param {string} p.arquivo - nome do arquivo (ex.: "sobre.html")
 * @param {string} p.titulo - <title> completo
 * @param {string} p.descricao - meta description
 * @param {string|null} [p.ativo] - chave do item ativo do menu ("home" | "sobre")
 * @param {object|null} [p.jsonLd] - dados estruturados
 * @param {Array<[string, string|null]>|null} [p.breadcrumb] - trilha visível (rótulo, href) para o BreadcrumbList e o WebApplication
 * @param {string} p.conteudo - HTML dentro de <main>
 * @param {string} [p.inline] - <script> inline da página (antes do </body>)
 * @param {boolean} [p.calculo] - inclui js/calculo.js
 * @param {boolean} [p.ads] - inclui comentários de slot e js/ads.js
 * @param {boolean} [p.noindex] - adiciona meta robots noindex (ex.: página 404)
 */
export function pagina({ arquivo, titulo, descricao, ativo = null, jsonLd = null, breadcrumb = null, conteudo, inline = "", calculo = false, ads = false, noindex = false }) {
  const canonical = arquivo === "index.html" ? ORIGEM + "/" : ORIGEM + "/" + arquivo;
  const h1 = conteudo.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const nomeApp = h1 ? h1[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : titulo.replace(/ \| Nutri Calc$/, "");
  const dadosJsonLd = comporJsonLd({ jsonLd, breadcrumb, arquivo, nome: nomeApp, descricao });
  const jsonLdTag = dadosJsonLd
    ? `\n  <script type="application/ld+json">\n${JSON.stringify(dadosJsonLd, null, 2)}\n  </script>`
    : "";
  const slotTopo = ads ? "  <!-- ADSENSE_SLOT: topo -->\n" : "";
  const slotRodape = ads ? "  <!-- ADSENSE_SLOT: rodape -->\n" : "";

  const scripts = [
    calculo ? '  <script src="js/calculo.js" defer></script>' : "",
    '  <script src="js/ui.js" defer></script>',
    ads ? '  <script src="js/ads.js" defer></script>' : "",
    inline ? inline : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">${noindex ? '\n  <meta name="robots" content="noindex">' : ""}
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#e8f2f4">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ORIGEM}/icons/og-image.png">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Nutri Calc — calculadoras gratuitas de nutrição e metabolismo">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(titulo)}">
  <meta name="twitter:description" content="${esc(descricao)}">
  <meta name="twitter:image" content="${ORIGEM}/icons/og-image.png">
  <meta name="mobile-web-app-capable" content="yes">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" href="icons/icone-192.png">
${SCRIPT_TEMA}
  <link rel="stylesheet" href="css/styles.css">
  <noscript>
    <style>
      /* Sem JavaScript: menu em fluxo, botões mortos e recursos dependentes de script ocultos */
      .site-header .menu-btn, .site-header [data-tema-toggle], .nav-indicador, [data-busca-ferramentas], #busca-status, .hero-visual { display: none !important; }
      .menu-movel { position: static; opacity: 1; visibility: visible; pointer-events: auto; transform: none; border: 0; background: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
      .menu-movel a { opacity: 1; translate: none; }
      @media (max-width: 767px) {
        .site-header > .container-page { height: auto; flex-wrap: wrap; padding-top: 0.75rem; padding-bottom: 0.25rem; }
        .site-header > .container-page > div { flex: 1 1 100%; }
        .menu-movel { flex: 1 1 auto; }
        .site-header .nav-lista { padding-left: 0; padding-right: 0; }
      }
    </style>
  </noscript>${jsonLdTag}
</head>
<body class="flex min-h-screen flex-col bg-page">
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${cabecalho(ativo)}
${slotTopo}  <main id="conteudo" class="flex-1" tabindex="-1">
${conteudo}
  </main>
${slotRodape}${rodape()}
${scripts}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Blocos reutilizáveis                                               */
/* ------------------------------------------------------------------ */

export function trilha(itens) {
  const partes = itens.map(([rotulo, href], indice) => {
    const ultimo = indice === itens.length - 1;
    if (ultimo || !href) {
      return `<li aria-current="page" class="text-ink-2">${rotulo}</li>`;
    }
    return `<li><a href="${href}" class="link">${rotulo}</a></li>`;
  });
  return `<nav aria-label="Trilha de navegação" class="trilha mb-3 text-xs sm:text-sm">
        <ol class="flex flex-wrap items-center gap-2">
          ${partes.join('\n          <li aria-hidden="true" class="text-muted">/</li>\n          ')}
        </ol>
      </nav>`;
}

/* Bolhas de vidro decorativas (Frutiger Aero) */
export function bolhas() {
  return `<span class="bolha bolha-1" aria-hidden="true"></span><span class="bolha bolha-2" aria-hidden="true"></span><span class="bolha bolha-3" aria-hidden="true"></span><span class="bolha bolha-4" aria-hidden="true"></span><span class="bolha bolha-5" aria-hidden="true"></span>`;
}

/* Ícones temáticos (gota e folha) em cápsulas de vidro flutuantes */
export function iconesAero() {
  return `<span class="aero-flutuante aero-1" aria-hidden="true">${icone("droplet", "h-5 w-5")}</span><span class="aero-flutuante aero-2" aria-hidden="true">${icone("leaf", "h-4 w-4")}</span>`;
}

/* Ondas de água animadas na base das faixas de topo e do hero */
export function ondasAero() {
  return `<svg class="ondas-aero" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="onda onda-3" d="M0,62 C240,108 480,20 720,54 C960,88 1200,40 1440,68 L1440,120 L0,120 Z"/><path class="onda onda-2" d="M0,78 C220,42 460,102 700,78 C940,54 1180,96 1440,62 L1440,120 L0,120 Z"/><path class="onda onda-1" d="M0,92 C260,120 520,66 760,88 C1000,110 1220,74 1440,92 L1440,120 L0,120 Z"/></svg>`;
}

/**
 * Faixa de topo das páginas internas: compacta, com orb de vidro e animações leves.
 */
export function topoPagina({ trilhaItens = null, eyebrow = "", titulo, lead = "", atualizado = false, icone: nomeIcone = "sparkles" }) {
  const trilhaHtml = trilhaItens ? `\n          ${trilha(trilhaItens)}` : "";
  const eyebrowHtml = eyebrow ? `\n          <p class="eyebrow">${eyebrow}</p>` : "";
  const leadHtml = lead ? `\n          <p class="topo-lead">${lead}</p>` : "";
  const dataHtml = atualizado ? `\n          <p class="mt-2 text-sm text-muted">Última atualização: ${DATA_EXTENSO}.</p>` : "";
  return `    <section class="topo-pagina">
      <div class="hero-fundo" aria-hidden="true"></div>
      ${bolhas()}${iconesAero()}${ondasAero()}
      <div class="container-narrow relative py-6 sm:py-7">
        <div class="topo-grade">
          <div class="min-w-0">${trilhaHtml}${eyebrowHtml}
            <h1 class="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-ink-strong sm:text-3xl">${titulo}</h1>${leadHtml}${dataHtml}
          </div>
          <div class="topo-orb" aria-hidden="true">${icone(nomeIcone, "")}</div>
        </div>
      </div>
    </section>`;
}

export function faqSecao(itens) {
  const itensHtml = itens
    .map(({ p, r }, i) => {
      const aberto = i === 0;
      const n = i + 1;
      return `          <div class="acc-item" data-open="${aberto}">
            <h3>
              <button type="button" class="acc-head" id="faq-btn-${n}" aria-expanded="${aberto}" aria-controls="faq-painel-${n}">
                <span>${p}</span>
                <span class="acc-chevron" aria-hidden="true">${icone("chevron", "")}</span>
              </button>
            </h3>
            <div class="acc-panel" id="faq-painel-${n}" role="region" aria-labelledby="faq-btn-${n}"${aberto ? "" : " inert"}>
              <div class="acc-panel-inner">
                <p class="acc-resposta">${r}</p>
              </div>
            </div>
          </div>`;
    })
    .join("\n");
  return `<section aria-labelledby="faq-titulo">
          <h2 id="faq-titulo">Perguntas frequentes</h2>
          <div class="faq">
${itensHtml}
          </div>
        </section>`;
}

export function faqJsonLd(itens) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: itens.map(({ p, r }) => ({
      "@type": "Question",
      name: p,
      acceptedAnswer: { "@type": "Answer", text: r },
    })),
  };
}

/* Ferramentas relacionadas: navegação interna ao final das calculadoras */
const FERRAMENTAS_RELACIONADAS = {
  "calculadora-metabolismo.html": ["calculadora-macros.html", "calculadora-deficit-calorico.html", "calculadora-gasto-calorico-exercicio.html"],
  "calculadora-macros.html": ["calculadora-metabolismo.html", "calculadora-proteina.html", "calculadora-deficit-calorico.html"],
  "calculadora-imc.html": ["calculadora-peso-ideal.html", "calculadora-gordura-corporal.html", "calculadora-relacao-cintura-altura.html"],
  "calculadora-hidratacao.html": ["calculadora-gasto-calorico-exercicio.html", "calculadora-metabolismo.html", "calculadora-imc.html"],
  "calculadora-peso-ideal.html": ["calculadora-imc.html", "calculadora-gordura-corporal.html", "calculadora-meta-de-peso.html"],
  "calculadora-gordura-corporal.html": ["calculadora-imc.html", "calculadora-relacao-cintura-quadril.html", "calculadora-peso-ideal.html"],
  "calculadora-relacao-cintura-quadril.html": ["calculadora-relacao-cintura-altura.html", "calculadora-gordura-corporal.html", "calculadora-imc.html"],
  "calculadora-relacao-cintura-altura.html": ["calculadora-relacao-cintura-quadril.html", "calculadora-imc.html", "calculadora-gordura-corporal.html"],
  "calculadora-gasto-calorico-exercicio.html": ["calculadora-metabolismo.html", "calculadora-macros.html", "calculadora-hidratacao.html"],
  "calculadora-meta-de-peso.html": ["calculadora-deficit-calorico.html", "calculadora-imc.html", "calculadora-metabolismo.html"],
  "calculadora-proteina.html": ["calculadora-macros.html", "calculadora-metabolismo.html", "calculadora-deficit-calorico.html"],
  "calculadora-deficit-calorico.html": ["calculadora-metabolismo.html", "calculadora-macros.html", "calculadora-meta-de-peso.html"],
  "calculadora-fibras.html": ["calculadora-hidratacao.html", "calculadora-macros.html", "calculadora-metabolismo.html"],
};

const NOMES_FERRAMENTAS = {
  "calculadora-metabolismo.html": ["Calculadora de Metabolismo", "flame"],
  "calculadora-macros.html": ["Calculadora de Macronutrientes", "pie"],
  "calculadora-imc.html": ["Calculadora de IMC", "gauge"],
  "calculadora-hidratacao.html": ["Calculadora de Hidratação", "droplet"],
  "calculadora-peso-ideal.html": ["Calculadora de Peso Ideal", "target"],
  "calculadora-gordura-corporal.html": ["Calculadora de Gordura Corporal", "percent"],
  "calculadora-relacao-cintura-quadril.html": ["Relação Cintura-Quadril (RCQ)", "personStanding"],
  "calculadora-relacao-cintura-altura.html": ["Relação Cintura-Altura (RCA)", "ruler"],
  "calculadora-gasto-calorico-exercicio.html": ["Calorias Queimadas por Exercício", "activity"],
  "calculadora-meta-de-peso.html": ["Calculadora de Meta de Peso", "hourglass"],
  "calculadora-proteina.html": ["Calculadora de Proteína Diária", "egg"],
  "calculadora-deficit-calorico.html": ["Calculadora de Déficit Calórico", "trendingDown"],
  "calculadora-fibras.html": ["Calculadora de Fibras Diárias", "leaf"],
};

export function ferramentasRelacionadas(arquivo) {
  const itens = (FERRAMENTAS_RELACIONADAS[arquivo] || [])
    .map((href) => {
      const [titulo, nomeIcone] = NOMES_FERRAMENTAS[href];
      return `          <a class="relacionada" href="${href}" data-reveal>
            <span class="relacionada-icone">${icone(nomeIcone, "h-5 w-5")}</span>
            <span class="min-w-0 flex-1">${titulo}</span>
            ${icone("arrowRight", "relacionada-seta h-4 w-4")}
          </a>`;
    })
    .join("\n");
  return `<section aria-labelledby="relacionadas-titulo">
          <h2 id="relacionadas-titulo">Ferramentas relacionadas</h2>
          <div class="relacionadas-grade">
${itens}
          </div>
        </section>`;
}

export const TEXTO_AVISO_LEGAL =
  "Esta ferramenta fornece estimativas baseadas em fórmulas científicas e não substitui a avaliação individualizada de um nutricionista ou médico. Consulte sempre um profissional de saúde antes de iniciar qualquer dieta ou programa alimentar.";

export function avisoLegal() {
  return `<aside class="aviso-legal" aria-label="Aviso legal">
        ${icone("shield", "mt-0.5 h-5 w-5 shrink-0")}
        <p><strong class="font-semibold text-ink-strong">Aviso importante:</strong> ${TEXTO_AVISO_LEGAL}</p>
      </aside>`;
}

/* ------------------------------------------------------------------ */
/* Fórmula e tabelas                                                  */
/* ------------------------------------------------------------------ */

/**
 * Bloco visual da fórmula utilizada.
 * @param {{ nome: string, kicker?: string, icone?: string, linhas: Array<{rotulo: string, expressao: string}>, legenda?: string, referencias: string }} p
 */
export function formulaBloco({ nome, kicker = "Fórmula utilizada", icone: nomeIcone = "sigma", linhas, legenda = "", referencias }) {
  const linhasHtml = linhas
    .map(({ rotulo, expressao }) => `          <div class="formula-linha">
            <span class="formula-rotulo">${rotulo}</span>
            <code class="formula-expressao">${expressao}</code>
          </div>`)
    .join("\n");
  const legendaHtml = legenda ? `\n        <p class="formula-legenda">${legenda}</p>` : "";
  return `<figure class="formula-bloco">
        <div class="formula-topo">
          <span class="formula-icone">${icone(nomeIcone, "h-5 w-5")}</span>
          <span class="min-w-0">
            <span class="block formula-kicker">${kicker}</span>
            <span class="block formula-nome">${nome}</span>
          </span>
        </div>
        <div class="formula-corpo">
${linhasHtml}
        </div>${legendaHtml}
        <div class="referencias"><span class="referencias-titulo">Referências</span> ${referencias}</div>
      </figure>`;
}

/**
 * Tabela em bloco arredondado.
 * @param {{ cabecalhos: string[], linhas: Array<{ celulas: string[], attrs?: string }> }} p
 */
export function tabelaBloco({ cabecalhos, linhas, rotulo = "Tabela de referência" }) {
  const ths = cabecalhos.map((c) => `<th scope="col">${c}</th>`).join("");
  const trs = linhas
    .map(({ celulas, attrs = "" }) => `              <tr${attrs ? " " + attrs : ""}>${celulas.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("\n");
  /* Região rolável: tabindex="0" permite rolar a tabela pelo teclado em telas estreitas */
  return `<div class="tabela-bloco" role="region" aria-label="${rotulo}" tabindex="0">
          <table class="tabela">
            <thead>
              <tr>${ths}</tr>
            </thead>
            <tbody>
${trs}
            </tbody>
          </table>
        </div>`;
}

export function referencias(html) {
  return `<p class="referencias"><span class="referencias-titulo">Referências</span> ${html}</p>`;
}

/* ------------------------------------------------------------------ */
/* Campos de formulário                                               */
/* ------------------------------------------------------------------ */

/**
 * Campo numérico com botões −/+ grandes. Sem atributos min/max: as regras
 * de validação ficam no JavaScript de cada página (sem mínimos arbitrários,
 * apenas valor positivo e tetos de sanidade).
 */
export function campoNumerico({ id, rotulo, unidade, nome, nomeAcessivel, placeholder, passo = "1", inputmode = "decimal", dica = "", classe = "", conversao = "", slider = null }) {
  const descrito = [];
  if (dica) descrito.push(`${id}-dica`);
  descrito.push(`erro-${id}`);
  const dicaHtml = dica ? `\n        <p class="form-hint" id="${id}-dica">${dica}</p>` : "";
  const conversaoHtml = conversao
    ? `\n        <p class="form-hint campo-conversao" id="${id}-conversao" data-conversao="${conversao}" data-conversao-para="${id}" hidden></p>`
    : "";
  const acessivel = nomeAcessivel || rotulo.toLowerCase();
  const sliderHtml = slider
    ? `\n        <input type="range" class="hero-range campo-slider" data-slider-for="${id}" min="${slider.min}" max="${slider.max}" step="${slider.step || passo}" value="${slider.min}" aria-label="Ajustar ${acessivel}">`
    : "";
  return `<div class="campo ${classe}">
        <label class="form-label" for="${id}">${rotulo} <span class="form-unidade">(${unidade})</span></label>
        <div class="campo-controle" data-stepper data-passo="${passo}">
          <input class="campo-entrada" id="${id}" name="${id}" type="number" inputmode="${inputmode}" step="${passo}" placeholder="${placeholder}" required aria-describedby="${descrito.join(" ")}">
          <span class="stepper">
            <button type="button" class="stepper-btn" data-stepper-acao="-1" aria-label="Diminuir ${acessivel}" aria-controls="${id}">${icone("minus", "h-4 w-4")}</button>
            <button type="button" class="stepper-btn" data-stepper-acao="1" aria-label="Aumentar ${acessivel}" aria-controls="${id}">${icone("plus", "h-4 w-4")}</button>
          </span>
        </div>${sliderHtml}${dicaHtml}${conversaoHtml}
        <p class="form-error" id="erro-${id}" hidden></p>
      </div>`;
}

export function campoSexo({ variavel = "sexo", classe = "sm:col-span-6" } = {}) {
  return `<fieldset class="campo ${classe}" aria-describedby="erro-${variavel}">
        <legend class="form-label">Sexo</legend>
        <div class="segment-group max-w-xs">
          <label class="segment">
            <input type="radio" name="${variavel}" id="${variavel}-masculino" value="masculino" required>
            <span>Masculino</span>
          </label>
          <label class="segment">
            <input type="radio" name="${variavel}" id="${variavel}-feminino" value="feminino" required>
            <span>Feminino</span>
          </label>
        </div>
        <p class="form-error" id="erro-${variavel}" hidden></p>
      </fieldset>`;
}

export function campoSelect({ id, rotulo, opcoes, dica = "", classe = "", placeholder = "Selecione…", unidade = "" }) {
  const opts = opcoes
    .map(([valor, texto]) => `<option value="${valor}">${texto}</option>`)
    .join("\n            ");
  const descrito = [];
  if (dica) descrito.push(`${id}-dica`);
  descrito.push(`erro-${id}`);
  const unidadeHtml = unidade ? ` <span class="form-unidade">(${unidade})</span>` : "";
  const dicaHtml = dica ? `\n        <p class="form-hint" id="${id}-dica">${dica}</p>` : "";
  const placeholderHtml = placeholder ? `\n            <option value="">${placeholder}</option>` : "";
  return `<div class="campo ${classe}">
        <label class="form-label" for="${id}">${rotulo}${unidadeHtml}</label>
        <div class="relative">
          <select class="form-input appearance-none pr-10" id="${id}" name="${id}" required aria-describedby="${descrito.join(" ")}">${placeholderHtml}
            ${opts}
          </select>
          ${icone("chevron", "pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted")}
        </div>${dicaHtml}
        <p class="form-error" id="erro-${id}" hidden></p>
      </div>`;
}

/* Atalhos para os campos mais usados (com conversão de unidades abaixo do campo) */
export function campoPeso(classe = "") {
  return campoNumerico({ id: "peso", rotulo: "Peso", unidade: "kg", nome: "o peso", nomeAcessivel: "peso", placeholder: "80", passo: "0.1", classe, conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } });
}

export function campoAltura(classe = "") {
  return campoNumerico({ id: "altura", rotulo: "Altura", unidade: "cm", nome: "a altura", nomeAcessivel: "altura", placeholder: "170", passo: "1", inputmode: "numeric", classe, conversao: "altura", slider: { min: 120, max: 230, step: 1 } });
}

export function campoIdade(classe = "") {
  return campoNumerico({ id: "idade", rotulo: "Idade", unidade: "anos", nome: "a idade", nomeAcessivel: "idade", placeholder: "30", passo: "1", inputmode: "numeric", classe, slider: { min: 10, max: 100, step: 1 } });
}

export function campoAtividade(classe = "sm:col-span-6") {
  return campoSelect({
    id: "atividade",
    rotulo: "Nível de atividade",
    classe,
    opcoes: [
      ["sedentario", "Sedentário (pouco ou nenhum exercício)"],
      ["leve", "Levemente ativo (1-3 dias/semana)"],
      ["moderado", "Moderadamente ativo (3-5 dias/semana)"],
      ["muito", "Muito ativo (6-7 dias/semana)"],
      ["extremo", "Extremamente ativo (trabalho físico + treino)"],
    ],
  });
}

/**
 * Ações padrão do card de resultado: botões extras + Copiar resultado + Compartilhar
 * (o botão Compartilhar só aparece quando o navegador oferece Web Share).
 * @param {{ extras?: string, statusId?: string }} [p]
 */
export function acoesResultado({ extras = "", statusId = "" } = {}) {
  const idAttr = statusId ? ` id="${statusId}"` : "";
  return `<div class="mt-7">
          <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            ${extras}
            <button type="button" id="btn-copiar-resultado" class="btn btn-secondary btn-copiar" data-copiar-resultado data-copiado="false">
              <span class="icon-swap" aria-hidden="true">
                ${icone("copy", "icone-copy h-4 w-4")}
                ${icone("check", "icone-check h-4 w-4")}
              </span>
              Copiar resultado
            </button>
            <button type="button" class="btn btn-secondary" data-compartilhar-resultado hidden>
              ${icone("share", "h-4 w-4")}
              Compartilhar
            </button>
          </div>
          <p${idAttr} class="status-vivo mt-3 min-h-6 text-sm font-semibold text-brand-text" role="status" aria-live="polite" data-status-copia></p>
        </div>`;
}

/* ------------------------------------------------------------------ */
/* Resultado padrão (herói + dados secundários + alertas + ações)      */
/* ------------------------------------------------------------------ */

/**
 * Alerta do bloco de resultado. `tipo`: "erro" | "atencao" | "info".
 * O elemento nasce oculto (`hidden`) e o script da página só alterna `hidden`.
 */
export function resultadoAlerta({ id = "", tipo = "info", icone: nomeIcone = "", titulo = "", texto = "", oculto = true, classe = "mt-4" }) {
  const estilos = {
    erro: { icone: "alert", iconeClasse: "text-error" },
    atencao: { icone: "alert", iconeClasse: "text-accent-text" },
    info: { icone: "info", iconeClasse: "text-brand-text" },
  };
  const estilo = estilos[tipo] || estilos.info;
  const idAttr = id ? ` id="${id}"` : "";
  return `<div${idAttr} class="resultado-alerta resultado-alerta--${tipo} ${classe}"${oculto ? " hidden" : ""}>
          ${icone(nomeIcone || estilo.icone, `mt-0.5 h-5 w-5 shrink-0 ${estilo.iconeClasse}`)}
          <div>
            ${titulo ? `<p class="font-semibold text-ink-strong">${titulo}</p>` : ""}
            <p${titulo ? ' class="mt-1"' : ""}>${texto}</p>
          </div>
        </div>`;
}

/**
 * Card herói do resultado: um único número em destaque e, opcionalmente,
 * um cartão lateral (classificação, faixa de referência etc.).
 */
export function resultadoHeroi({ rotulo, valor, unidade = "", descricao = "", lateral = "", classe = "" }) {
  const valorHtml = Array.isArray(valor) ? valor.join("\n              ") : valor;
  return `<div class="resultado-heroi${lateral ? " resultado-heroi--duplo" : ""}${classe ? " " + classe : ""}">
          <div class="resultado-heroi-principal">
            <p class="resultado-rotulo">${rotulo}</p>
            <p class="resultado-heroi-numero">
              ${valorHtml}${unidade ? `\n              <span class="resultado-heroi-unidade">${unidade}</span>` : ""}
            </p>${descricao ? `\n            <p class="resultado-heroi-descricao">${descricao}</p>` : ""}
          </div>${lateral ? `\n          ${lateral}` : ""}
        </div>`;
}

/** Cartão lateral do herói (classificação ou faixa de referência). */
export function resultadoLateral({ id = "", rotulo, conteudo, attrs = "", classe = "nivel-card min-w-0" }) {
  const idAttr = id ? ` id="${id}"` : "";
  return `<div${idAttr} class="${classe}"${attrs ? " " + attrs : ""}>
            <p class="resultado-rotulo">${rotulo}</p>
            ${conteudo}
          </div>`;
}

/** Grade uniforme de dados secundários do resultado. */
export function resultadoGrade({ itens, colunas = 0, rotulo = "" }) {
  const lista = Array.isArray(itens) ? itens.join("\n          ") : itens;
  return `<div class="resultado-grade"${colunas ? ` data-colunas="${colunas}"` : ""}${rotulo ? ` role="group" aria-label="${rotulo}"` : ""}>
          ${lista}
        </div>`;
}

/** Item secundário do resultado: rótulo + valor + unidade + descrição curta opcional. */
export function resultadoTile({ rotulo, valor, unidade = "", sufixo = "", descricao = "", attrs = "", valorAttrs = "", classe = "" }) {
  return `<div class="resultado-tile${classe ? " " + classe : ""}"${attrs ? " " + attrs : ""}>
            <p class="resultado-rotulo">${rotulo}</p>
            <p class="resultado-tile-valor"><span${valorAttrs ? " " + valorAttrs : ""}>${valor}</span>${unidade ? `<span class="resultado-tile-unidade">${unidade}</span>` : ""}${sufixo}</p>${descricao ? `\n            <p class="resultado-tile-descricao">${descricao}</p>` : ""}
          </div>`;
}

/**
 * Seção de resultado completa e padronizada. O conteúdo visível fica em
 * #resultado-conteudo (para páginas que ocultam o corpo em casos bloqueantes),
 * seguido de resumo copiável e ações.
 */
export function resultadoSecao({ titulo = "Seu resultado", alertas = "", conteudo, nota = "", acoes = "", notaApos = "" }) {
  const acoesHtml = acoes || acoesResultado();
  return `<section id="resultado" class="resultado" aria-live="polite" hidden>
        <p class="resultado-selo">Resultado</p>
        <h2 class="resultado-titulo" data-resultado-titulo tabindex="-1">${titulo}</h2>${alertas ? `\n        ${alertas}` : ""}
        <div id="resultado-conteudo" class="resultado-corpo">
          ${conteudo}${nota ? `\n          <p class="resultado-nota">${nota}</p>` : ""}
          <p class="sr-only" id="resumo-resultado" data-resumo-resultado></p>
          ${acoesHtml}${notaApos ? `\n          <p class="resultado-nota">${notaApos}</p>` : ""}
        </div>
      </section>`;
}

/* Extrai arquivo, título e descrição de um HTML gerado por pagina() */
export function pacote(html) {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)[1];
  const prefixo = ORIGEM + "/";
  const relativo = canonical.startsWith(prefixo) ? canonical.slice(prefixo.length) : canonical;
  const titulo = html.match(/<title>([^<]+)<\/title>/)[1];
  const descricao = html.match(/<meta name="description" content="([^"]+)"/)[1];
  return { arquivo: relativo === "" ? "index.html" : relativo, titulo, descricao, html };
}
