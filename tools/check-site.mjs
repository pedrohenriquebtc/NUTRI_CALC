/* Verificação estática do site gerado (sem dependências).
   Uso: npm run check */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ORIGEM } from "./lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEM_REGEX = ORIGEM.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const problemas = [];
const avisos = [];

const PAGINAS = [
  "index.html",
  "calculadora-metabolismo.html",
  "calculadora-macros.html",
  "calculadora-imc.html",
  "calculadora-hidratacao.html",
  "calculadora-peso-ideal.html",
  "calculadora-gordura-corporal.html",
  "calculadora-proteina.html",
  "calculadora-meta-de-peso.html",
  "calculadora-relacao-cintura-quadril.html",
  "calculadora-relacao-cintura-altura.html",
  "calculadora-gasto-calorico-exercicio.html",
  "calculadora-deficit-calorico.html",
  "calculadora-fibras.html",
  "sobre.html",
  "politica-de-privacidade.html",
  "termos-de-uso.html",
  "aviso-legal.html",
  "contato.html",
  "painel.html",
];
const EXTRAS = ["404.html"];
const FERRAMENTAS = PAGINAS.filter((p) => p.startsWith("calculadora-"));
const COM_ADS = new Set(["index.html", ...FERRAMENTAS]);
const TEXTO_AVISO =
  "Esta ferramenta fornece estimativas baseadas em fórmulas científicas e não substitui a avaliação individualizada de um nutricionista ou médico. Consulte sempre um profissional de saúde antes de iniciar qualquer dieta ou programa alimentar.";

for (const arquivo of [...PAGINAS, ...EXTRAS]) {
  const caminho = resolve(ROOT, arquivo);
  if (!existsSync(caminho)) {
    problemas.push(`${arquivo}: não existe`);
    continue;
  }
  const html = readFileSync(caminho, "utf8");
  const semScripts = html.replace(/<script[\s\S]*?<\/script>/g, "");
  const ehFerramenta = FERRAMENTAS.includes(arquivo);
  const ehExtra = EXTRAS.includes(arquivo);

  /* head */
  if (!html.includes('<html lang="pt-BR">')) problemas.push(`${arquivo}: lang pt-BR ausente`);
  const titulo = html.match(/<title>([^<]+)<\/title>/);
  if (!titulo) problemas.push(`${arquivo}: title ausente`);
  else {
    if ([...titulo[1]].length > 60) problemas.push(`${arquivo}: título com ${[...titulo[1]].length} caracteres`);
    if (!titulo[1].endsWith("| Nutri Calc")) problemas.push(`${arquivo}: título sem sufixo`);
  }
  const desc = html.match(/<meta name="description" content="([^"]+)">/);
  if (!desc) problemas.push(`${arquivo}: description ausente`);
  else if ([...desc[1]].length > 160) problemas.push(`${arquivo}: description com ${[...desc[1]].length} caracteres`);
  if (!new RegExp(`<link rel="canonical" href="${ORIGEM_REGEX}/[^"]*">`).test(html)) problemas.push(`${arquivo}: canonical ausente ou fora do domínio configurado`);
  for (const prop of ["og:type", "og:site_name", "og:locale", "og:title", "og:description", "og:url", "og:image"]) {
    if (!html.includes(`property="${prop}"`)) problemas.push(`${arquivo}: ${prop} ausente`);
  }
  if (!html.includes(`content="${ORIGEM}/icons/og-image.png"`)) problemas.push(`${arquivo}: og:image fora do domínio configurado`);
  if (!/name="twitter:card" content="summary_large_image"/.test(html)) problemas.push(`${arquivo}: twitter:card ausente`);
  const temaLimpo = html.match(/<meta name="theme-color" content="([^"]+)">/);
  if (!temaLimpo || temaLimpo[1] !== "#e8f2f4") problemas.push(`${arquivo}: theme-color inicial diferente de #e8f2f4`);
  if (!html.includes('<link rel="icon" href="favicon.svg" type="image/svg+xml">')) problemas.push(`${arquivo}: favicon ausente`);
  if (!html.includes('<link rel="stylesheet" href="css/styles.css">')) problemas.push(`${arquivo}: stylesheet ausente`);
  if (!html.includes('name="color-scheme"')) problemas.push(`${arquivo}: meta color-scheme ausente`);
  if (!html.includes('localStorage.getItem("tema")') || !html.includes('data-tema')) problemas.push(`${arquivo}: script de tema inicial ausente`);
  if (!html.includes('data-tema-toggle')) problemas.push(`${arquivo}: botão de tema ausente`);
  if (!html.includes("prefers-color-scheme")) problemas.push(`${arquivo}: preferência do sistema ausente`);
  if (!html.includes('<link rel="manifest" href="manifest.webmanifest">')) problemas.push(`${arquivo}: manifest ausente`);
  if (!html.includes('class="nav-indicador"')) problemas.push(`${arquivo}: indicador da navegação ausente`);
  if (!html.includes("data-nav-lista")) problemas.push(`${arquivo}: lista de navegação sem gancho do indicador`);
  if (!/<noscript>[\s\S]*?menu-movel[\s\S]*?<\/noscript>/.test(html)) problemas.push(`${arquivo}: fallback sem JavaScript (noscript) ausente`);

  /* anúncios (inativos) */
  if (COM_ADS.has(arquivo)) {
    if (!html.includes("<!-- ADSENSE_SLOT: topo -->")) problemas.push(`${arquivo}: falta ADSENSE_SLOT topo`);
    if (!html.includes("<!-- ADSENSE_SLOT: rodape -->")) problemas.push(`${arquivo}: falta ADSENSE_SLOT rodape`);
    if (!html.includes('src="js/ads.js"')) problemas.push(`${arquivo}: falta js/ads.js`);
  } else if (html.includes("ADSENSE_SLOT")) {
    problemas.push(`${arquivo}: não deveria ter ADSENSE_SLOT`);
  }
  if (/googlesyndication|googletagmanager|google-analytics/.test(html)) problemas.push(`${arquivo}: script de anúncio/analytics ativo`);
  if (/<script[^>]+src="https?:/.test(html)) problemas.push(`${arquivo}: script externo`);
  if (/<link[^>]+rel="(?:stylesheet|preload|preconnect|icon)"[^>]+href="https?:/.test(html)) problemas.push(`${arquivo}: recurso externo em <link>`);

  /* ferramentas */
  if (ehFerramenta) {
    if (!html.includes("Valores de referência para conferência rápida")) problemas.push(`${arquivo}: falta bloco de referência`);
    if (!html.includes(TEXTO_AVISO)) problemas.push(`${arquivo}: aviso legal divergente/ausente`);
    if (!html.includes('"@type": "FAQPage"')) problemas.push(`${arquivo}: JSON-LD FAQPage ausente`);
    if (/<h2[^>]*>\s*O que (é|são)/i.test(semScripts)) problemas.push(`${arquivo}: ainda contém seção explicativa "O que é"`);
    if (html.includes('id="o-que-e"')) problemas.push(`${arquivo}: ainda contém seção o-que-e`);
    if (!html.includes('class="formula-bloco"')) problemas.push(`${arquivo}: bloco de fórmula ausente`);
    if (!html.includes('class="referencias"')) problemas.push(`${arquivo}: referências ausentes`);
    if (["calculadora-imc.html", "calculadora-gordura-corporal.html", "calculadora-relacao-cintura-quadril.html", "calculadora-relacao-cintura-altura.html"].includes(arquivo) && !html.includes('class="nivel-card')) {
      problemas.push(`${arquivo}: cartão de classificação ausente`);
    }
    for (const tag of html.match(/<input[^>]*>/g) || []) {
      if (/type="range"/.test(tag)) continue;
      if (/\s(min|max)=/.test(tag)) {
        problemas.push(`${arquivo}: input com atributo min/max (não deve impor limites nativos)`);
        break;
      }
    }
    for (const m of html.matchAll(/<input[^>]*type="number"[^>]*>/g)) {
      const idCampo = (m[0].match(/\sid="([^"]+)"/) || [])[1];
      if (!idCampo) {
        problemas.push(`${arquivo}: input numérico sem id`);
      } else if (!new RegExp(`data-slider-for="${idCampo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(html)) {
        problemas.push(`${arquivo}: campo numérico ${idCampo} sem barra horizontal (slider)`);
      }
    }
    for (const m of semScripts.matchAll(/data-stepper-acao="(-?1)"[^>]*aria-controls="([^"]+)"/g)) {
      if (!html.includes(`id="${m[2]}"`)) problemas.push(`${arquivo}: stepper aponta para campo inexistente ${m[2]}`);
    }
    if (!semScripts.includes("data-stepper")) problemas.push(`${arquivo}: nenhum campo com stepper`);
    if (!html.includes("data-copiar-resultado")) problemas.push(`${arquivo}: botão de copiar resultado ausente`);
    if (!html.includes("data-resumo-resultado")) problemas.push(`${arquivo}: resumo para copiar ausente`);
    const relacionadas = [...html.matchAll(/<a class="relacionada" href="([^"]+)"/g)].map((m) => m[1]);
    if (relacionadas.length !== 3) problemas.push(`${arquivo}: ${relacionadas.length} ferramentas relacionadas, esperado 3`);
    if (relacionadas.includes(arquivo)) problemas.push(`${arquivo}: ferramenta relacionada aponta para si mesma`);
    if (!html.includes('id="relacionadas-titulo"')) problemas.push(`${arquivo}: seção de ferramentas relacionadas ausente`);
  }
  if (arquivo === "contato.html") {
    if (!html.includes('id="previa-email"')) problemas.push("contato.html: prévia de e-mail ausente");
    if (html.includes("window.location.href = \"mailto:\"")) problemas.push("contato.html: ainda abre mailto automaticamente");
  }
  if (arquivo === "index.html") {
    if (!html.includes('"@type": "WebSite"')) problemas.push("index.html: JSON-LD WebSite ausente");
    const cards = (html.match(/<a class="tool-card/g) || []).length;
    if (cards !== FERRAMENTAS.length) problemas.push(`index.html: ${cards} cards de ferramentas, esperado ${FERRAMENTAS.length}`);
    if (html.includes("btn-card")) problemas.push("index.html: ainda contém botão btn-card (o card inteiro deve ser o link)");
    if (!html.includes('id="hero-simulador"') || !html.includes('id="sim-peso"') || !html.includes('id="sim-altura"') || !html.includes('id="sim-idade"')) problemas.push("index.html: simulador interativo do hero ausente");
    if (!html.includes("js/calculo.js")) problemas.push("index.html: falta js/calculo.js para o simulador");
    if (!html.includes('id="sim-usar-valores"')) problemas.push("index.html: link de usar os valores do simulador ausente");
  }

  /* links e recursos locais */
  for (const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
    const alvo = m[1];
    if (/^(https?:|mailto:|#)/.test(alvo)) continue;
    const limpo = alvo.split("#")[0];
    if (!existsSync(resolve(ROOT, limpo))) problemas.push(`${arquivo}: link/arquivo inexistente -> ${alvo}`);
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    if (!html.includes(`id="${m[1]}"`)) problemas.push(`${arquivo}: âncora inexistente -> #${m[1]}`);
  }

  /* ids únicos */
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const duplicados = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicados.length) problemas.push(`${arquivo}: ids duplicados: ${[...new Set(duplicados)].join(", ")}`);

  /* referências de acessibilidade */
  for (const attr of ["for", "aria-describedby", "aria-labelledby", "aria-controls"]) {
    for (const m of html.matchAll(new RegExp(`\\s${attr}="([^"]+)"`, "g"))) {
      for (const id of m[1].split(/\s+/)) {
        if (!ids.includes(id)) problemas.push(`${arquivo}: ${attr} aponta para id inexistente "${id}"`);
      }
    }
  }
  if (!/<main[^>]*id="conteudo"/.test(html)) problemas.push(`${arquivo}: main#conteudo ausente`);

  /* tabelas roláveis: região rotulada e alcançável pelo teclado */
  for (const m of html.matchAll(/<div class="tabela-bloco"[^>]*>/g)) {
    if (!/role="region"/.test(m[0]) || !/aria-label="[^"]+"/.test(m[0]) || !/tabindex="0"/.test(m[0])) {
      problemas.push(`${arquivo}: tabela rolável sem role="region", aria-label e tabindex="0"`);
    }
  }

  /* scripts inline: sintaxe e ids referenciados existentes */
  for (const m of html.matchAll(/<script(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)) {
    const codigo = m[1];
    if (!codigo.trim()) continue;
    try { new Function(codigo); } catch (e) { problemas.push(`${arquivo}: erro de sintaxe no script inline: ${e.message}`); }
    for (const ref of codigo.matchAll(/getElementById\("([^"]+)"\)/g)) {
      if (!ids.includes(ref[1])) problemas.push(`${arquivo}: script referencia id inexistente -> ${ref[1]}`);
    }
  }

  /* JSON-LD válido, FAQ sincronizado, BreadcrumbList e WebApplication nas calculadoras */
  const nosJsonLd = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const dados = JSON.parse(m[1]);
      if (Array.isArray(dados["@graph"])) nosJsonLd.push(...dados["@graph"]);
      else nosJsonLd.push(dados);
    } catch (e) { problemas.push(`${arquivo}: JSON-LD inválido: ${e.message}`); }
  }
  const noFaq = nosJsonLd.find((n) => n["@type"] === "FAQPage");
  if (noFaq) {
    const perguntas = [...semScripts.matchAll(/class="acc-head"[^>]*>\s*<span>([^<]+)<\/span>/g)].map((x) => x[1].trim());
    const nomes = noFaq.mainEntity.map((q) => q.name);
    if (JSON.stringify(perguntas) !== JSON.stringify(nomes)) problemas.push(`${arquivo}: FAQ do JSON-LD difere do HTML (${perguntas.length} x ${nomes.length})`);
    if (perguntas.length < 3 || perguntas.length > 4) problemas.push(`${arquivo}: FAQ deveria ter 3-4 perguntas (${perguntas.length})`);
  }
  if (ehFerramenta) {
    const trilha = nosJsonLd.find((n) => n["@type"] === "BreadcrumbList");
    if (!trilha) {
      problemas.push(`${arquivo}: JSON-LD BreadcrumbList ausente`);
    } else {
      const nav = semScripts.match(/<nav aria-label="Trilha de navegação"[\s\S]*?<\/nav>/);
      const rotulosHtml = nav ? [...nav[0].matchAll(/<li(?![^>]*aria-hidden="true")[^>]*>(?:<a[^>]*>)?([^<]+)/g)].map((x) => x[1].trim()) : [];
      const rotulosJson = trilha.itemListElement.map((i) => i.name);
      if (JSON.stringify(rotulosHtml) !== JSON.stringify(rotulosJson)) problemas.push(`${arquivo}: BreadcrumbList difere da trilha visível (${rotulosJson.join(" > ")} x ${rotulosHtml.join(" > ")})`);
    }
    const app = nosJsonLd.find((n) => n["@type"] === "WebApplication");
    if (!app || !app.url || !app.offers || String(app.offers.price) !== "0") problemas.push(`${arquivo}: JSON-LD WebApplication ausente ou incompleto`);
  }

  /* rodapé enxuto */
  if (!html.includes("Links institucionais") || !html.includes("data-ano-atual")) problemas.push(`${arquivo}: rodapé incompleto`);
  if (arquivo === "politica-de-privacidade.html" && !html.includes("<code>tema</code>")) problemas.push("política de privacidade: chave tema não documentada");
  if (arquivo === "politica-de-privacidade.html" && (!html.includes("<code>sim_perfil</code>") || !html.includes("<code>sessionStorage</code>"))) problemas.push("política de privacidade: handoff sim_perfil/sessionStorage não documentado");
  if (arquivo === "404.html") {
    if (!html.includes('<meta name="robots" content="noindex">')) problemas.push("404.html: falta meta robots noindex");
    const cards = (html.match(/<a class="tool-card/g) || []).length;
    if (cards !== FERRAMENTAS.length) problemas.push(`404.html: ${cards} cards de ferramentas, esperado ${FERRAMENTAS.length}`);
    if (!html.includes('id="busca-calculadora"') || !html.includes('id="lista-ferramentas"')) problemas.push("404.html: busca de calculadoras ausente");
    if (!html.includes('href="index.html"')) problemas.push("404.html: link para a home ausente");
  }
  if (ehExtra && !html.includes('<meta name="robots" content="noindex">')) problemas.push(`${arquivo}: página extra sem noindex`);
}

/* JS externo */
for (const f of ["js/calculo.js", "js/ui.js", "js/ads.js"]) {
  try { new Function(readFileSync(resolve(ROOT, f), "utf8")); } catch (e) { problemas.push(`${f}: erro de sintaxe: ${e.message}`); }
}
const adsSemComentarios = readFileSync(resolve(ROOT, "js/ads.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").trim();
if (adsSemComentarios) problemas.push("ads.js: contém código ativo");
if (!/^\s*# google\.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\s*$/m.test(readFileSync(resolve(ROOT, "ads.txt"), "utf8"))) problemas.push("ads.txt: linha placeholder comentada ausente");

/* sitemap x arquivos */
const sitemap = readFileSync(resolve(ROOT, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(new RegExp(`<loc>${ORIGEM_REGEX}/([^<]*)</loc>`, "g"))].map((m) => m[1] || "index.html");
for (const p of PAGINAS) if (!locs.includes(p)) problemas.push(`sitemap.xml: falta ${p}`);
for (const l of locs) if (!PAGINAS.includes(l)) problemas.push(`sitemap.xml: página inesperada ${l}`);
if (!readFileSync(resolve(ROOT, "robots.txt"), "utf8").includes(`Sitemap: ${ORIGEM}/sitemap.xml`)) problemas.push("robots.txt: sitemap ausente ou fora do domínio configurado");

/* arquivos obrigatórios */
for (const f of ["css/styles.css", "css/input.css", "js/calculo.js", "js/ui.js", "js/ads.js", "favicon.svg", "404.html", "sitemap.xml", "robots.txt", "ads.txt", "manifest.webmanifest", "sw.js", "icons/icone-192.png", "icons/icone-512.png", "icons/og-image.png", "README.md", "AGENTS.md", "CONTEXTO.md", "package.json", ".gitignore", "tests/calculo.test.js", "tests/ui.test.js", "tools/build-pages.mjs", "tools/lib.mjs", ".agents/product-marketing.md"]) {
  if (!existsSync(resolve(ROOT, f))) problemas.push(`arquivo obrigatório ausente: ${f}`);
}
/* CSS gerado precisa manter as preferências de acessibilidade */
const cssCompacto = readFileSync(resolve(ROOT, "css/styles.css"), "utf8").replace(/\s+/g, "");
for (const recurso of ["prefers-reduced-motion:reduce", "prefers-reduced-transparency:reduce", "prefers-contrast:more", "forced-colors:active"]) {
  if (!cssCompacto.includes(recurso)) problemas.push(`css/styles.css: preferência de acessibilidade ausente -> ${recurso}`);
}
/* Service worker precisa listar todas as páginas geradas */
const sw = readFileSync(resolve(ROOT, "sw.js"), "utf8");
for (const p of [...PAGINAS, ...EXTRAS]) if (!sw.includes(`"./${p}"`)) problemas.push(`sw.js: página fora do cache -> ${p}`);
try {
  const manifest = JSON.parse(readFileSync(resolve(ROOT, "manifest.webmanifest"), "utf8"));
  if (!manifest.name || !manifest.start_url || !Array.isArray(manifest.icons) || manifest.icons.length < 2) problemas.push("manifest.webmanifest: campos obrigatórios ausentes");
} catch (e) {
  problemas.push(`manifest.webmanifest inválido: ${e.message}`);
}
const extras = readdirSync(ROOT).filter((n) => n.endsWith(".html") && !PAGINAS.includes(n) && !EXTRAS.includes(n));
if (extras.length) avisos.push(`HTML inesperado: ${extras.join(", ")}`);

console.log(problemas.length ? "PROBLEMAS:\n- " + problemas.join("\n- ") : `Verificação estática: tudo ok (${PAGINAS.length} páginas + 404).`);
if (avisos.length) console.log("Avisos:\n- " + avisos.join("\n- "));
process.exitCode = problemas.length ? 1 : 0;
