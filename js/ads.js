/*
 * ads.js — espaço reservado para anúncios e métricas (INATIVO)
 *
 * Nenhum script de anúncio ou rastreamento é carregado nesta versão.
 * Este arquivo existe apenas para documentar onde colar os códigos quando
 * as contas forem aprovadas.
 *
 * ---------------------------------------------------------------------------
 * 1) GOOGLE ADSENSE (quando aprovado)
 * ---------------------------------------------------------------------------
 * a) Cole aqui o script global do AdSense, que fica no <head>:
 *
 *      (function () {
 *        var s = document.createElement("script");
 *        s.async = true;
 *        s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-SEU_ID";
 *        s.crossOrigin = "anonymous";
 *        document.head.appendChild(s);
 *      })();
 *
 * b) Em cada página com anúncios (index.html e calculadora-*.html), troque os
 *    comentários <!-- ADSENSE_SLOT: topo --> e <!-- ADSENSE_SLOT: rodape -->
 *    pelo bloco de anúncio responsivo:
 *
 *      <ins class="adsbygoogle" style="display:block"
 *           data-ad-client="ca-pub-SEU_ID"
 *           data-ad-slot="SEU_ID_DE_BLOCO"
 *           data-ad-format="auto"
 *           data-full-width-responsive="true"></ins>
 *      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
 *
 * c) Em /ads.txt, tire o "#" da linha e troque pub-XXXXXXXXXXXXXXXX pelo ID.
 * d) Atualize politica-de-privacidade.html (seção de cookies e terceiros).
 *
 * ---------------------------------------------------------------------------
 * 2) GOOGLE ANALYTICS 4 COM CONSENTIMENTO (opcional, quando for usar)
 * ---------------------------------------------------------------------------
 * Só carregue o Analytics depois que a pessoa clicar em "Aceitar". Exemplo
 * pronto para ativação (descomente e ajuste o ID "G-XXXXXXXXXX"):
 *
 *   (function () {
 *     var CHAVE = "analytics_consent";
 *     function carregarAnalytics() {
 *       var tag = document.createElement("script");
 *       tag.async = true;
 *       tag.src = "https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX";
 *       document.head.appendChild(tag);
 *       window.dataLayer = window.dataLayer || [];
 *       window.gtag = function () { window.dataLayer.push(arguments); };
 *       gtag("js", new Date());
 *       gtag("config", "G-XXXXXXXXXX", { anonymize_ip: true });
 *     }
 *     if (localStorage.getItem(CHAVE) === "aceito") { carregarAnalytics(); return; }
 *     // Banner simples de consentimento (criar o HTML com os botões):
 *     // <div id="banner-cookies" role="region" aria-label="Aviso de cookies" hidden>
 *     //   <p>Usamos cookies do Google Analytics para entender o uso do site.
 *     //      <a href="politica-de-privacidade.html">Saiba mais</a>.</p>
 *     //   <button type="button" id="aceitar-cookies" class="btn btn-primary">Aceitar</button>
 *     // </div>
 *     var banner = document.getElementById("banner-cookies");
 *     var aceitar = document.getElementById("aceitar-cookies");
 *     if (banner && aceitar) {
 *       banner.hidden = false;
 *       aceitar.addEventListener("click", function () {
 *         localStorage.setItem(CHAVE, "aceito");
 *         banner.hidden = true;
 *         carregarAnalytics();
 *       });
 *     }
 *   })();
 */
