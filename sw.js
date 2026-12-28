/* Gerado por tools/build-pages.mjs — não editar à mão.
   Cache-first para os arquivos estáticos; mude a versão em package.json e rode npm run build. */
const CACHE = "nutri-calc-1.5.0";
const ARQUIVOS = [
  "./",
  "./index.html",
  "./sobre.html",
  "./politica-de-privacidade.html",
  "./termos-de-uso.html",
  "./aviso-legal.html",
  "./contato.html",
  "./painel.html",
  "./calculadora-metabolismo.html",
  "./calculadora-macros.html",
  "./calculadora-imc.html",
  "./calculadora-hidratacao.html",
  "./calculadora-peso-ideal.html",
  "./calculadora-gordura-corporal.html",
  "./calculadora-relacao-cintura-quadril.html",
  "./calculadora-relacao-cintura-altura.html",
  "./calculadora-gasto-calorico-exercicio.html",
  "./calculadora-meta-de-peso.html",
  "./calculadora-proteina.html",
  "./calculadora-deficit-calorico.html",
  "./calculadora-fibras.html",
  "./404.html",
  "./css/styles.css",
  "./js/calculo.js",
  "./js/ui.js",
  "./js/ads.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icons/icone-192.png",
  "./icons/icone-512.png"
];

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
