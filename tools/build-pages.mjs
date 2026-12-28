/* Gera as páginas HTML, o sitemap.xml, o robots.txt e o service worker (sw.js).
   Uso: npm run build:pages */
import { writeFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ORIGEM, DATA_ISO } from "./lib.mjs";
import { paginasSite, paginaNaoEncontrada } from "./pages/site.mjs";
import { paginaPainel } from "./pages/painel.mjs";
import { paginaMetabolismo } from "./pages/metabolismo.mjs";
import { paginaMacros } from "./pages/macros.mjs";
import { paginaImc } from "./pages/imc.mjs";
import { paginaHidratacao } from "./pages/hidratacao.mjs";
import { paginaPesoIdeal } from "./pages/peso-ideal.mjs";
import { paginaGorduraCorporal } from "./pages/gordura-corporal.mjs";
import { paginaRcq } from "./pages/rcq.mjs";
import { paginaRca } from "./pages/rca.mjs";
import { paginaGastoExercicio } from "./pages/gasto-exercicio.mjs";
import { paginaMetaDePeso } from "./pages/meta-de-peso.mjs";
import { paginaProteina } from "./pages/proteina.mjs";
import { paginaDeficitCalorico } from "./pages/deficit-calorico.mjs";
import { paginaFibras } from "./pages/fibras.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERSAO = JSON.parse(readFileSync(path.join(RAIZ, "package.json"), "utf8")).version;

const ferramentas = [
  paginaMetabolismo(),
  paginaMacros(),
  paginaImc(),
  paginaHidratacao(),
  paginaPesoIdeal(),
  paginaGorduraCorporal(),
  paginaRcq(),
  paginaRca(),
  paginaGastoExercicio(),
  paginaMetaDePeso(),
  paginaProteina(),
  paginaDeficitCalorico(),
  paginaFibras(),
];

/* Home + institucionais + painel primeiro; depois as calculadoras.
   A página 404 é gerada e vai para o cache offline, mas fica fora do sitemap (noindex). */
const indexaveis = [...paginasSite(), paginaPainel(), ...ferramentas];
const extras = [paginaNaoEncontrada()];
const paginas = [...indexaveis, ...extras];

/* ---------- sitemap.xml ---------- */
const urls = indexaveis
  .map(({ arquivo }) => {
    const loc = arquivo === "index.html" ? ORIGEM + "/" : ORIGEM + "/" + arquivo;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${DATA_ISO}</lastmod>\n  </url>`;
  })
  .join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
writeFileSync(path.join(RAIZ, "sitemap.xml"), sitemap, "utf8");

/* ---------- robots.txt (aponta para o sitemap do domínio configurado) ---------- */
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${ORIGEM}/sitemap.xml\n`;
writeFileSync(path.join(RAIZ, "robots.txt"), robots, "utf8");

/* ---------- sw.js (PWA: cache dos arquivos estáticos para uso offline) ---------- */
const arquivosCache = [
  "./",
  ...paginas.map(({ arquivo }) => "./" + arquivo),
  "./css/styles.css",
  "./js/calculo.js",
  "./js/ui.js",
  "./js/ads.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icons/icone-192.png",
  "./icons/icone-512.png",
];
const sw = `/* Gerado por tools/build-pages.mjs — não editar à mão.
   Cache-first para os arquivos estáticos; mude a versão em package.json e rode npm run build. */
const CACHE = "nutri-calc-${VERSAO}";
const ARQUIVOS = ${JSON.stringify(arquivosCache, null, 2)};

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const requisicao = evento.request;
  if (requisicao.method !== "GET") return;
  const url = new URL(requisicao.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(requisicao, { ignoreSearch: true }).then((emCache) => {
      if (emCache) return emCache;
      return fetch(requisicao).then((resposta) => {
        if (resposta && resposta.ok) {
          const copia = resposta.clone();
          caches.open(CACHE).then((cache) => cache.put(requisicao, copia));
        }
        return resposta;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
`;
writeFileSync(path.join(RAIZ, "sw.js"), sw, "utf8");

/* ---------- HTML + checagem de SEO ---------- */
let problemas = 0;
for (const { arquivo, titulo, descricao, html } of paginas) {
  writeFileSync(path.join(RAIZ, arquivo), html, "utf8");
  const tamTitulo = [...titulo].length;
  const tamDesc = [...descricao].length;
  const alertas = [];
  if (tamTitulo > 60) { alertas.push(`TÍTULO LONGO (${tamTitulo})`); problemas += 1; }
  if (tamDesc > 160) { alertas.push(`DESCRIÇÃO LONGA (${tamDesc})`); problemas += 1; }
  if (!titulo.endsWith("| Nutri Calc")) { alertas.push("SEM SUFIXO"); problemas += 1; }
  console.log(`${arquivo.padEnd(42)} titulo=${String(tamTitulo).padStart(2)} desc=${String(tamDesc).padStart(3)} ${alertas.join(" ")}`);
}
console.log(problemas ? `\n${problemas} problema(s) de SEO.` : `\n${paginas.length} páginas geradas; SEO básico ok.`);
if (problemas) process.exitCode = 1;
