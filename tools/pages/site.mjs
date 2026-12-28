/* Home, páginas institucionais e contato */

import { pagina, pacote, icone, topoPagina, bolhas, iconesAero, ondasAero, ORIGEM, EMAIL, DATA_EXTENSO } from "../lib.mjs";

/* ================================================================== */
/* Home                                                               */
/* ================================================================== */

const FERRAMENTAS = [
  {
    icone: "flame",
    categoria: "Energia",
    categoriaChave: "energia",
    titulo: "Calculadora de Metabolismo",
    descricao: "Estime sua taxa metabólica basal (TMB) e o gasto calórico diário (TDEE).",
    href: "calculadora-metabolismo.html",
  },
  {
    icone: "pie",
    categoria: "Energia",
    categoriaChave: "energia",
    titulo: "Calculadora de Macronutrientes",
    descricao: "Calcule calorias-alvo e os gramas diários de proteínas, carboidratos e gorduras.",
    href: "calculadora-macros.html",
  },
  {
    icone: "gauge",
    categoria: "Composição",
    categoriaChave: "composicao",
    titulo: "Calculadora de IMC",
    descricao: "Veja seu índice de massa corporal, a classificação da OMS e a faixa de peso saudável.",
    href: "calculadora-imc.html",
  },
  {
    icone: "droplet",
    categoria: "Hidratação",
    categoriaChave: "hidratacao",
    titulo: "Calculadora de Hidratação",
    descricao: "Estime quanta água você precisa por dia, com ajustes opcionais de exercício e clima.",
    href: "calculadora-hidratacao.html",
  },
  {
    icone: "target",
    categoria: "Composição",
    categoriaChave: "composicao",
    titulo: "Calculadora de Peso Ideal",
    descricao: "Compare as fórmulas de Devine, Robinson, Miller e Hamwi com a faixa saudável de IMC.",
    href: "calculadora-peso-ideal.html",
  },
  {
    icone: "percent",
    categoria: "Composição",
    categoriaChave: "composicao",
    titulo: "Calculadora de Gordura Corporal",
    descricao: "Estime o percentual de gordura corporal pelo método de circunferências da Marinha dos EUA.",
    href: "calculadora-gordura-corporal.html",
  },
  {
    icone: "egg",
    categoria: "Nutrientes",
    categoriaChave: "nutrientes",
    titulo: "Calculadora de Proteína",
    descricao: "Veja sua faixa diária de proteína em gramas conforme o peso e o perfil de atividade.",
    href: "calculadora-proteina.html",
  },
  {
    icone: "hourglass",
    categoria: "Energia",
    categoriaChave: "energia",
    titulo: "Calculadora de Meta de Peso",
    descricao: "Descubra em quanto tempo você pode perder ou ganhar o peso que deseja.",
    href: "calculadora-meta-de-peso.html",
  },
  {
    icone: "personStanding",
    categoria: "Composição",
    categoriaChave: "composicao",
    titulo: "Relação Cintura-Quadril",
    descricao: "Calcule a RCQ e veja o ponto de corte da OMS para risco substancialmente aumentado.",
    href: "calculadora-relacao-cintura-quadril.html",
  },
  {
    icone: "ruler",
    categoria: "Composição",
    categoriaChave: "composicao",
    titulo: "Relação Cintura-Altura",
    descricao: "Verifique se sua cintura está dentro da referência de menos da metade da altura.",
    href: "calculadora-relacao-cintura-altura.html",
  },
  {
    icone: "activity",
    categoria: "Exercício",
    categoriaChave: "exercicio",
    titulo: "Calculadora de Calorias Queimadas",
    descricao: "Estime as calorias queimadas em atividades físicas a partir dos valores de MET.",
    href: "calculadora-gasto-calorico-exercicio.html",
  },
  {
    icone: "trendingDown",
    categoria: "Energia",
    categoriaChave: "energia",
    titulo: "Calculadora de Déficit Calórico",
    descricao: "Veja quantas calorias comer para emagrecer e a perda de peso semanal estimada.",
    href: "calculadora-deficit-calorico.html",
  },
  {
    icone: "leaf",
    categoria: "Nutrientes",
    categoriaChave: "nutrientes",
    titulo: "Calculadora de Fibras Diárias",
    descricao: "Estime sua meta diária de fibras por sexo, idade e calorias, com referência do IOM.",
    href: "calculadora-fibras.html",
  },
];

function cartaoFerramenta(f) {
  return `          <a class="tool-card sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]" href="${f.href}" data-categoria="${f.categoriaChave}" data-reveal>
            <div class="flex items-center justify-between gap-3">
              <span class="tool-icone">${icone(f.icone, "h-5 w-5")}</span>
              <span class="tool-categoria flex items-center gap-1.5">${f.categoria}${icone("arrowRight", "icone-seta-card h-3.5 w-3.5")}</span>
            </div>
            <h3 class="mt-4 text-lg font-bold leading-snug text-ink-strong">${f.titulo}</h3>
            <p class="mt-2 flex-1 text-sm leading-relaxed text-ink-2">${f.descricao}</p>
          </a>`;
}

/* Simulador do hero: controles deslizantes atualizam os valores em tempo real */
const SCRIPT_HOME = String.raw`  <script>
    /* Simulador ilustrativo do hero — atualização em tempo real */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;
      var painel = document.getElementById("hero-simulador");
      if (!NC || !UI || !painel) return;

      var campoPeso = document.getElementById("sim-peso");
      var campoAltura = document.getElementById("sim-altura");
      var campoIdade = document.getElementById("sim-idade");
      var botoesSexo = painel.querySelectorAll("[data-sexo]");
      var outPeso = document.getElementById("sim-peso-valor");
      var outAltura = document.getElementById("sim-altura-valor");
      var outIdade = document.getElementById("sim-idade-valor");
      var outTmb = document.getElementById("sim-tmb");
      var outTdee = document.getElementById("sim-tdee");
      var outPctP = document.getElementById("sim-pct-proteina");
      var outPctC = document.getElementById("sim-pct-carbo");
      var outPctG = document.getElementById("sim-pct-gordura");
      var outProtG = document.getElementById("sim-proteina-g");
      var outCarbG = document.getElementById("sim-carbo-g");
      var outGordG = document.getElementById("sim-gordura-g");
      var barraP = document.getElementById("sim-barra-proteina");
      var barraC = document.getElementById("sim-barra-carbo");
      var barraG = document.getElementById("sim-barra-gordura");
      var outImc = document.getElementById("sim-imc");
      var outImcSelo = document.getElementById("sim-imc-selo");
      var outAgua = document.getElementById("sim-agua");
      var outCopos = document.getElementById("sim-copos");
      var sexo = "masculino";

      function preencherControle(input) {
        var min = Number(input.min);
        var max = Number(input.max);
        var valor = Number(input.value);
        input.style.setProperty("--preenchido", (((valor - min) / (max - min)) * 100).toFixed(1) + "%");
      }

      function percentuaisInteiros(valores) {
        var bases = valores.map(function (v) { return Math.floor(v); });
        var soma = bases.reduce(function (a, b) { return a + b; }, 0);
        var ordem = valores.map(function (v, i) { return { i: i, resto: v - Math.floor(v) }; });
        ordem.sort(function (a, b) { return (b.resto - a.resto) || (a.i - b.i); });
        var k = 0;
        while (soma < 100 && ordem.length) {
          bases[ordem[k % ordem.length].i] += 1;
          soma += 1;
          k += 1;
        }
        return bases;
      }

      function atualizar() {
        var peso = Number(campoPeso.value);
        var altura = Number(campoAltura.value);
        var idade = Number(campoIdade.value);
        [campoPeso, campoAltura, campoIdade].forEach(preencherControle);

        outPeso.textContent = peso + " kg";
        outAltura.textContent = altura + " cm";
        outIdade.textContent = idade + " anos";
        Array.prototype.forEach.call(botoesSexo, function (b) {
          b.setAttribute("aria-pressed", String(b.getAttribute("data-sexo") === sexo));
        });

        var tmb = NC.calcularTMB(sexo, peso, altura, idade);
        var tdee = NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE.leve);
        var macros = NC.calcularMacros(tdee, 1.0, peso, 1.8);
        var pcts = percentuaisInteiros([macros.percentualProteina, macros.percentualCarboidrato, macros.percentualGordura]);

        outTmb.textContent = UI.formatarNumero(Math.round(tmb));
        outTdee.textContent = UI.formatarNumero(Math.round(tdee));
        outPctP.textContent = pcts[0] + "%";
        outPctC.textContent = pcts[1] + "%";
        outPctG.textContent = pcts[2] + "%";
        outProtG.textContent = UI.formatarNumero(Math.round(macros.proteinaG));
        outCarbG.textContent = UI.formatarNumero(Math.round(macros.carboidratoG));
        outGordG.textContent = UI.formatarNumero(Math.round(macros.gorduraG));
        barraP.style.width = macros.percentualProteina.toFixed(1) + "%";
        barraC.style.width = macros.percentualCarboidrato.toFixed(1) + "%";
        barraG.style.width = macros.percentualGordura.toFixed(1) + "%";

        var imc = NC.calcularIMC(peso, altura);
        outImc.textContent = UI.formatarNumero(imc, 1);
        outImcSelo.textContent = NC.classificarIMC(imc).rotulo;

        var agua = NC.calcularHidratacao(peso);
        outAgua.textContent = UI.formatarNumero(Math.round(agua.ml)) + " ml";
        outCopos.textContent = "≈ " + UI.formatarNumero(agua.copos) + (agua.copos === 1 ? " copo" : " copos");
      }

      [campoPeso, campoAltura, campoIdade].forEach(function (campo) {
        campo.addEventListener("input", atualizar);
      });
      Array.prototype.forEach.call(botoesSexo, function (botao) {
        botao.addEventListener("click", function () {
          sexo = botao.getAttribute("data-sexo") === "feminino" ? "feminino" : "masculino";
          atualizar();
        });
      });

      /* Entrega os valores à calculadora de metabolismo (sessionStorage temporário, apagado ao ler) */
      var linkUsar = document.getElementById("sim-usar-valores");
      if (linkUsar) {
        linkUsar.addEventListener("click", function () {
          try {
            sessionStorage.setItem("sim_perfil", JSON.stringify({
              sexo: sexo,
              peso: Number(campoPeso.value),
              altura: Number(campoAltura.value),
              idade: Number(campoIdade.value)
            }));
          } catch (erro) {
            /* armazenamento indisponível: a calculadora abre vazia */
          }
        });
      }
      atualizar();
    });
  </script>`;

function paginaHome() {
  const cards = FERRAMENTAS.map(cartaoFerramenta).join("\n");

  const conteudo = `    <section class="hero">
      <div class="hero-fundo" aria-hidden="true"></div>
      ${bolhas()}${iconesAero()}${ondasAero()}
      <div class="container-page relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-20">
        <div>
          <p class="eyebrow">Calculadoras de nutrição</p>
          <h1 class="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight text-ink-strong sm:text-5xl lg:text-6xl">Ferramentas gratuitas para entender seu <span class="texto-gradiente">metabolismo</span></h1>
          <p class="lead mt-5 max-w-xl">Estime TMB, TDEE, macronutrientes, IMC, gordura corporal, hidratação e mais com fórmulas reconhecidas — direto no navegador, sem cadastro.</p>
          <div class="mt-8 flex flex-wrap items-center gap-4">
            <a href="#ferramentas" class="btn btn-primary">Ver ferramentas${icone("arrowRight", "icone-seta h-5 w-5")}</a>
            <span class="text-sm text-muted">${FERRAMENTAS.length} calculadoras · 100% gratuitas</span>
          </div>
          <ul class="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
            <li class="flex items-center gap-2">${icone("checkCircle", "h-4 w-4 shrink-0 text-brand-text")} Cálculo no seu navegador</li>
            <li class="flex items-center gap-2">${icone("checkCircle", "h-4 w-4 shrink-0 text-brand-text")} Sem cadastro</li>
            <li class="flex items-center gap-2">${icone("checkCircle", "h-4 w-4 shrink-0 text-brand-text")} Nada enviado a servidores</li>
          </ul>
        </div>

        <div class="hero-visual">
          <span class="hero-flutuante"><span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand-text">${icone("flame", "h-4 w-4")}</span> TMB · <span id="sim-tmb">1.618</span> kcal</span>
          <div class="hero-cartao" id="hero-simulador" role="group" aria-label="Simulador ilustrativo de metabolismo, macros, IMC e hidratação">
            <div class="flex items-center justify-between gap-3">
              <span class="hero-selo">${icone("sparkles", "h-3.5 w-3.5")} Simulador rápido</span>
              <span class="text-xs font-medium text-muted">Nutri Calc</span>
            </div>
            <p class="mt-5 resultado-rotulo">Gasto energético diário <span class="font-medium normal-case tracking-normal text-muted">· atividade leve</span></p>
            <p class="mt-2 flex items-baseline gap-2">
              <span class="text-4xl font-extrabold tracking-tight text-ink-strong tabular-nums sm:text-5xl" id="sim-tdee">2.224</span>
              <span class="text-sm font-semibold text-muted">kcal/dia</span>
            </p>
            <div class="mt-5">
              <div class="text-xs font-semibold text-ink-2">Macronutrientes estimados <span class="font-normal text-muted">· manutenção, proteína 1,8 g/kg</span></div>
              <div class="mt-2.5 space-y-2.5">
                <div>
                  <div class="flex items-baseline justify-between gap-2 text-xs font-medium text-ink-2"><span>Proteína</span><span class="tabular-nums"><span id="sim-proteina-g">126</span> g · <span id="sim-pct-proteina">23%</span></span></div>
                  <div class="hero-barra mt-1.5"><span id="sim-barra-proteina" style="width: 22.7%; background: var(--chart-1)"></span></div>
                </div>
                <div>
                  <div class="flex items-baseline justify-between gap-2 text-xs font-medium text-ink-2"><span>Carboidratos</span><span class="tabular-nums"><span id="sim-carbo-g">304</span> g · <span id="sim-pct-carbo">55%</span></span></div>
                  <div class="hero-barra mt-1.5"><span id="sim-barra-carbo" style="width: 54.7%; background: var(--chart-2)"></span></div>
                </div>
                <div>
                  <div class="flex items-baseline justify-between gap-2 text-xs font-medium text-ink-2"><span>Gordura</span><span class="tabular-nums"><span id="sim-gordura-g">56</span> g · <span id="sim-pct-gordura">22%</span></span></div>
                  <div class="hero-barra mt-1.5"><span id="sim-barra-gordura" style="width: 22.7%; background: var(--chart-3)"></span></div>
                </div>
              </div>
            </div>

            <div class="hero-sim">
              <div class="hero-sim-cabecalho">
                <span class="resultado-rotulo">Ajuste os valores</span>
                <div class="hero-sexo" role="group" aria-label="Sexo">
                  <button type="button" class="hero-sexo-btn" data-sexo="masculino" aria-pressed="true">Masculino</button>
                  <button type="button" class="hero-sexo-btn" data-sexo="feminino" aria-pressed="false">Feminino</button>
                </div>
              </div>
              <div class="hero-controle">
                <div class="hero-controle-topo"><label for="sim-peso">Peso</label><output id="sim-peso-valor" for="sim-peso">70 kg</output></div>
                <input class="hero-range" type="range" id="sim-peso" min="40" max="160" step="1" value="70" aria-label="Peso em quilogramas">
              </div>
              <div class="hero-controle">
                <div class="hero-controle-topo"><label for="sim-altura">Altura</label><output id="sim-altura-valor" for="sim-altura">170 cm</output></div>
                <input class="hero-range" type="range" id="sim-altura" min="140" max="215" step="1" value="170" aria-label="Altura em centímetros">
              </div>
              <div class="hero-controle">
                <div class="hero-controle-topo"><label for="sim-idade">Idade</label><output id="sim-idade-valor" for="sim-idade">30 anos</output></div>
                <input class="hero-range" type="range" id="sim-idade" min="14" max="90" step="1" value="30" aria-label="Idade em anos">
              </div>
            </div>

            <div class="mt-5 grid gap-3 min-[340px]:grid-cols-2">
              <div class="hero-mini">
                <p class="resultado-rotulo">IMC</p>
                <p class="mt-1.5 text-xl font-bold text-ink-strong tabular-nums" id="sim-imc">24,2</p>
                <p class="mt-0.5 text-xs text-muted" id="sim-imc-selo">Peso normal</p>
              </div>
              <div class="hero-mini">
                <p class="resultado-rotulo">Hidratação</p>
                <p class="mt-1.5 text-xl font-bold text-ink-strong tabular-nums" id="sim-agua">2.450 ml</p>
                <p class="mt-0.5 text-xs text-muted" id="sim-copos">≈ 10 copos</p>
              </div>
            </div>
            <p class="mt-3 text-xs leading-relaxed text-muted">Arraste os controles e veja o gasto diário, os macros, o IMC e a hidratação mudarem em tempo real.</p>
            <a id="sim-usar-valores" class="hero-sim-usar" href="calculadora-metabolismo.html">Usar estes valores na calculadora de metabolismo${icone("arrowRight", "h-4 w-4")}</a>
          </div>
        </div>
      </div>
    </section>

    <section id="ferramentas" class="container-page py-16 sm:py-20" aria-labelledby="ferramentas-titulo">
      <div class="max-w-2xl">
        <p class="eyebrow">Ferramentas</p>
        <h2 id="ferramentas-titulo" class="mt-3 text-3xl font-extrabold tracking-tight text-ink-strong sm:text-4xl">Calculadoras disponíveis</h2>
        <p class="mt-3 text-lg leading-relaxed text-ink-2">Escolha uma ferramenta para começar. Todas são gratuitas, funcionam sem cadastro e fazem o cálculo no seu dispositivo.</p>
      </div>

      <div class="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between" data-busca-ferramentas>
        <div class="busca-caixa w-full lg:max-w-sm">
          <label class="sr-only" for="busca-calculadora">Buscar calculadora</label>
          ${icone("search", "pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted")}
          <input type="search" id="busca-calculadora" name="busca-calculadora" placeholder="Buscar calculadora (ex.: IMC, fibras, água)" autocomplete="off" spellcheck="false">
        </div>
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
          <button type="button" class="chip-filtro" data-filtro="todas" aria-pressed="true">Todas</button>
          <button type="button" class="chip-filtro" data-filtro="energia" aria-pressed="false">Energia</button>
          <button type="button" class="chip-filtro" data-filtro="nutrientes" aria-pressed="false">Nutrientes</button>
          <button type="button" class="chip-filtro" data-filtro="composicao" aria-pressed="false">Composição</button>
          <button type="button" class="chip-filtro" data-filtro="hidratacao" aria-pressed="false">Hidratação</button>
          <button type="button" class="chip-filtro" data-filtro="exercicio" aria-pressed="false">Exercício</button>
        </div>
      </div>
      <p id="busca-status" class="mt-4 text-sm text-muted" role="status" aria-live="polite">Mostrando todas as ${FERRAMENTAS.length} calculadoras.</p>

      <div id="lista-ferramentas" class="mx-auto mt-6 flex max-w-6xl flex-wrap justify-center gap-6">
${cards}
      </div>
      <div id="busca-vazio" class="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-card p-6 text-center" hidden>
        <p class="text-lg font-bold text-ink-strong">Nenhuma calculadora encontrada</p>
        <p class="mt-2 text-sm leading-relaxed text-ink-2">Tente outro termo ou volte para todas as categorias.</p>
        <button type="button" id="busca-limpar" class="btn btn-secondary mt-5">Limpar filtros</button>
      </div>
    </section>

    <section class="secao-como relative overflow-hidden border-t border-line" aria-labelledby="como-funciona">
      <div class="hero-fundo" aria-hidden="true"></div>
      ${ondasAero()}
      <div class="container-page relative py-10 sm:py-12">
        <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p class="eyebrow">Sem complicação</p>
            <h2 id="como-funciona" class="mt-2 text-2xl font-extrabold tracking-tight text-ink-strong sm:text-3xl">Como funciona</h2>
          </div>
          <p class="max-w-md text-sm leading-relaxed text-muted">Três coisas para saber antes de usar qualquer calculadora.</p>
        </div>
        <div class="mt-6 grid gap-4 sm:grid-cols-3">
          <div class="flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm" data-reveal>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-line bg-brand-soft text-brand-text">
              ${icone("shield", "h-5 w-5")}
            </div>
            <div>
              <h3 class="text-base font-bold leading-snug text-ink-strong">Cálculos no seu navegador</h3>
              <p class="mt-1 text-sm leading-relaxed text-ink-2">Nenhum dado é enviado ou armazenado em servidores. O que você digita fica no seu dispositivo.</p>
            </div>
          </div>
          <div class="flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm" data-reveal>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-line bg-brand-soft text-brand-text">
              ${icone("user", "h-5 w-5")}
            </div>
            <div>
              <h3 class="text-base font-bold leading-snug text-ink-strong">Sem cadastro</h3>
              <p class="mt-1 text-sm leading-relaxed text-ink-2">Use quantas vezes quiser, sem criar conta e sem informar e-mail.</p>
            </div>
          </div>
          <div class="flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm" data-reveal>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-line bg-brand-soft text-brand-text">
              ${icone("flask", "h-5 w-5")}
            </div>
            <div>
              <h3 class="text-base font-bold leading-snug text-ink-strong">Baseado em fórmulas científicas</h3>
              <p class="mt-1 text-sm leading-relaxed text-ink-2">Cada calculadora mostra a equação, as referências e as limitações — sem promessas de resultado.</p>
            </div>
          </div>
        </div>
      </div>
    </section>`;

  return pagina({
    arquivo: "index.html",
    titulo: "Calculadoras de Nutrição e Metabolismo | Nutri Calc",
    descricao:
      "Calculadoras gratuitas de nutrição: TMB, TDEE, macronutrientes, IMC, gordura corporal, peso ideal e hidratação. Sem cadastro e com cálculo no navegador.",
    ativo: "home",
    ads: true,
    calculo: true,
    inline: SCRIPT_HOME,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Nutri Calc",
      url: ORIGEM + "/",
      description:
        "Calculadoras gratuitas de nutrição e metabolismo: TMB, TDEE, macronutrientes, IMC, gordura corporal, peso ideal, fibras, déficit calórico, hidratação e mais.",
      inLanguage: "pt-BR",
    },
    conteudo,
  });
}

/* ================================================================== */
/* Institucionais                                                     */
/* ================================================================== */

function paginaInstitucional({ arquivo, titulo, descricao, ativo = null, h1, atualizado = false, corpo, icone: nomeIcone = "sparkles" }) {
  const conteudo = `${topoPagina({ titulo: h1, atualizado, icone: nomeIcone })}
    <div class="container-narrow py-8 sm:py-10">
      <div class="conteudo">
${corpo}
      </div>
    </div>`;
  return pagina({ arquivo, titulo, descricao, ativo, conteudo });
}

function paginaSobre() {
  const corpo = `        <p>O Nutri Calc reúne calculadoras de nutrição e metabolismo para quem quer entender os números do próprio corpo antes de conversar com um nutricionista ou médico.</p>

        <h2>Por que o site existe</h2>
        <p>As contas de nutrição costumam estar espalhadas em sites cheios de anúncios, planilhas ou aplicativos que pedem cadastro. Aqui você encontra ${FERRAMENTAS.length} calculadoras em páginas leves, sem criar conta. Cada uma mostra a fórmula, a referência e as limitações do resultado.</p>

        <h2>O que você encontra aqui</h2>
        <p>As ferramentas cobrem energia e metas (metabolismo, macronutrientes, proteína, fibras, déficit calórico e tempo para meta de peso), composição corporal (IMC, peso ideal, gordura corporal e relações de cintura), hidratação e calorias queimadas por exercício. Todas fazem o cálculo no seu navegador.</p>

        <h2>O ponto de partida, não o veredito</h2>
        <p>As calculadoras trabalham com estimativas populacionais. Diagnóstico, prescrição de dieta e acompanhamento individual ficam com nutricionista ou médico. Quando um resultado pede atenção, como uma meta muito baixa ou medidas fora do esperado, a página avisa antes de mostrar o número. Veja o <a href="aviso-legal.html">aviso legal completo</a> e os <a href="termos-de-uso.html">termos de uso</a>.</p>

        <h2>O que você pode esperar do site</h2>
        <ul>
          <li><strong>Mostre a conta:</strong> toda calculadora traz a fórmula e a referência no bloco "Fórmula utilizada".</li>
          <li><strong>Seus dados ficam com você:</strong> o cálculo acontece no seu dispositivo. Se você salvar um resultado, ele fica no armazenamento local do navegador e pode ser apagado em <a href="painel.html">Meu painel</a>.</li>
          <li><strong>Diga onde o número falha:</strong> cada página lista limitações e avisa quando a estimativa não se aplica.</li>
          <li><strong>Sem exagero:</strong> tema claro e escuro, páginas leves e funcionamento offline depois do primeiro acesso.</li>
        </ul>

        <h2>Quem mantém</h2>
        <p>O Nutri Calc é mantido por <strong class="font-semibold text-ink-strong">Pedro Henrique Bastos</strong>, criador do site.</p>

        <h2>Encontrou um erro ou tem uma sugestão?</h2>
        <p>Envie uma mensagem pela <a href="contato.html">página de contato</a>. Correções de fórmulas, referências e textos são bem-vindas.</p>

        <p class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="index.html#ferramentas" class="btn btn-primary">Ver as ${FERRAMENTAS.length} calculadoras${icone("arrowRight", "icone-seta h-5 w-5")}</a>
          <a href="painel.html" class="btn btn-secondary">Abrir Meu painel</a>
        </p>`;

  return paginaInstitucional({
    arquivo: "sobre.html",
    titulo: "Sobre o Nutri Calc | Nutri Calc",
    descricao:
      "Conheça o propósito do Nutri Calc: calculadoras gratuitas de nutrição que mostram fórmula, referência e limitações, com cálculo no seu navegador.",
    ativo: "sobre",
    h1: "Sobre o Nutri Calc",
    icone: "user",
    corpo,
  });
}

function paginaPrivacidade() {
  const corpo = `        <p>Esta Política de Privacidade descreve como o Nutri Calc ("nós", "o site") trata informações dos visitantes, em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).</p>

        <h2>1. Dados de saúde são sensíveis</h2>
        <p>As calculadoras recebem informações como peso, altura, idade, sexo, nível de atividade física, objetivo, circunferências e medidas corporais. Reconhecemos que dados relacionados à saúde são classificados como dados pessoais sensíveis pela LGPD (art. 5º, II). Por isso, esses dados não são coletados, transmitidos nem armazenados em nossos servidores.</p>

        <h2>2. Cálculos feitos no seu navegador</h2>
        <p>Todo o processamento acontece no lado do cliente: os valores que você digita são usados pelo JavaScript do próprio site, no seu dispositivo, para gerar o resultado. O Nutri Calc não tem backend, banco de dados, cadastro ou login.</p>

        <h2>3. Armazenamento local (localStorage)</h2>
        <p>Alguns dados só são gravados no armazenamento local do seu navegador — e somente quando você clica em botões como "Usar estes valores na Calculadora de Macros" ou "Salvar metas neste navegador". Ficam guardados apenas neste dispositivo, mesmo depois de fechar a página:</p>
        <ul>
          <li><strong>Preferência de tema</strong> (<code>tema</code>: claro ou escuro);</li>
          <li><strong>TMB, TDEE e perfil</strong> (<code>tmb</code>, <code>tdee</code>, <code>perfil</code>: sexo, idade, peso, altura e nível de atividade), para preencher automaticamente esses campos nas calculadoras que os utilizam;</li>
          <li><strong>Metas de macronutrientes</strong> (<code>calorias_alvo</code>, <code>proteina_g</code>, <code>carbo_g</code>, <code>gordura_g</code>), para referência futura.</li>
        </ul>
        <p>Esses dados permanecem no seu dispositivo, não são acessíveis por nós e podem ser apagados a qualquer momento na página <a href="painel.html">Meu painel</a> ou limpando os dados do site nas configurações do navegador.</p>
        <p>Ao clicar em "Usar estes valores na calculadora de metabolismo" no simulador da página inicial, sexo, idade, peso e altura são passados para a calculadora de metabolismo por um armazenamento temporário da sessão do navegador (<code>sessionStorage</code>, chave <code>sim_perfil</code>), lido e apagado assim que a página da calculadora abre. Nada disso é mantido depois.</p>

        <h2>4. Cookies, cache offline e serviços de terceiros</h2>
        <p>Atualmente o Nutri Calc não exibe anúncios, não usa ferramentas de análise de audiência e não grava cookies próprios. O site registra um service worker que guarda em cache apenas os arquivos estáticos (páginas, estilos, scripts e ícones) para permitir o uso offline; esse cache não contém dados de saúde nem informações digitadas por você.</p>
        <p>Quando o Google AdSense e/ou o Google Analytics forem ativados, esses serviços de terceiros poderão usar cookies e identificadores (incluindo o identificador de publicidade do dispositivo) para exibir anúncios, limitar repetições e medir audiência, conforme as políticas do Google. Antes de ativar o Google Analytics, exibiremos um aviso de cookies: o script de medição só será carregado depois que você clicar em "Aceitar".</p>

        <h2>5. Compartilhamento de dados</h2>
        <p>Não vendemos, alugamos nem compartilhamos dados pessoais com terceiros. O provedor de hospedagem do site (por exemplo, GitHub Pages ou Cloudflare Pages) pode registrar dados técnicos de acesso — como endereço IP, tipo de navegador e data e hora — em logs próprios de servidor, para segurança e funcionamento, conforme as políticas desse provedor.</p>

        <h2>6. Seus direitos como titular (LGPD)</h2>
        <p>Nos termos do art. 18 da LGPD, você pode solicitar a confirmação de tratamento, o acesso, a correção, a anonimização, a portabilidade, a eliminação de dados, informações sobre compartilhamento e a revogação de consentimento. Como o Nutri Calc não mantém dados em servidores, os dados salvos localmente podem ser apagados diretamente por você nas configurações do navegador. Para qualquer solicitação, fale conosco pelo e-mail abaixo.</p>

        <h2>7. Segurança e menores</h2>
        <p>Adotamos medidas técnicas para manter o site seguro, mas nenhum ambiente é totalmente livre de riscos. O Nutri Calc não é direcionado a menores de 18 anos e não coletamos intencionalmente dados de crianças ou adolescentes.</p>

        <h2>8. Alterações nesta política</h2>
        <p>Esta política pode ser atualizada para refletir mudanças no site ou na legislação. A data da última atualização aparece no topo desta página. Recomendamos revisá-la periodicamente.</p>

        <h2>9. Contato</h2>
        <p>Para dúvidas ou solicitações sobre privacidade, escreva para <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;

  return paginaInstitucional({
    arquivo: "politica-de-privacidade.html",
    titulo: "Política de Privacidade | Nutri Calc",
    descricao:
      "Saiba como o Nutri Calc trata dados e privacidade: cálculos no navegador, sem coleta em servidores, localStorage e cookies de terceiros quando ativados.",
    atualizado: true,
    icone: "lock",
    h1: "Política de Privacidade",
    corpo,
  });
}

function paginaTermos() {
  const corpo = `        <p>Ao acessar e usar o Nutri Calc, você concorda com estes Termos de Uso e com a <a href="politica-de-privacidade.html">Política de Privacidade</a>. Se não concordar, não utilize o site.</p>

        <h2>1. Finalidade das ferramentas</h2>
        <p>As calculadoras e os conteúdos do Nutri Calc têm finalidade exclusivamente informativa e educativa. Não constituem consulta, diagnóstico, prescrição, tratamento ou aconselhamento nutricional ou médico.</p>

        <h2>2. Uso permitido</h2>
        <p>Você pode usar as ferramentas livremente, para fins pessoais e lícitos. Não é permitido tentar comprometer a segurança do site, sobrecarregar ou automatizar acessos de forma abusiva, nem reproduzir ou redistribuir os textos e o layout sem autorização, ressalvadas as citações legais.</p>

        <h2>3. Ausência de garantia</h2>
        <p>O site é fornecido "no estado em que se encontra". As fórmulas e referências são revisadas com cuidado, mas podem conter erros ou ficar desatualizadas, e os resultados são estimativas que podem não corresponder à sua situação real. Não garantimos disponibilidade ininterrupta nem ausência de falhas.</p>

        <h2>4. Responsabilidade do usuário</h2>
        <p>As decisões sobre alimentação, peso, hidratação e saúde são de sua responsabilidade e devem ser tomadas com orientação de profissional habilitado. Não use o site em situações de emergência: procure imediatamente um serviço de saúde.</p>

        <h2>5. Propriedade intelectual</h2>
        <p>O nome Nutri Calc, o layout, os textos e os elementos gráficos do site são protegidos pela legislação aplicável. O uso das ferramentas não transfere a você qualquer direito sobre esses elementos.</p>

        <h2>6. Links de terceiros</h2>
        <p>Quando o site incluir links para páginas externas, eles são oferecidos apenas como referência. Não controlamos nem nos responsabilizamos pelo conteúdo, pelas práticas de privacidade ou pela disponibilidade desses sites.</p>

        <h2>7. Alterações</h2>
        <p>Estes termos podem ser alterados a qualquer momento, sem aviso prévio. A versão vigente é sempre a publicada nesta página, com a data de atualização no topo.</p>

        <h2>8. Legislação aplicável</h2>
        <p>Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil.</p>

        <h2>9. Contato</h2>
        <p>Dúvidas sobre estes termos podem ser enviadas para <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;

  return paginaInstitucional({
    arquivo: "termos-de-uso.html",
    titulo: "Termos de Uso | Nutri Calc",
    descricao:
      "Leia os termos de uso do Nutri Calc: ferramentas educativas gratuitas, estimativas sem garantia de resultados e responsabilidades do usuário.",
    atualizado: true,
    icone: "fileText",
    h1: "Termos de Uso",
    corpo,
  });
}

function paginaAvisoLegal() {
  const corpo = `        <p>As ferramentas e os conteúdos do Nutri Calc têm finalidade educativa e informativa. Nenhum resultado deve ser interpretado como diagnóstico, prescrição de dieta, orientação de tratamento ou substituição da avaliação de um nutricionista, médico ou outro profissional de saúde habilitado.</p>

        <h2>Os resultados são estimativas</h2>
        <p>As calculadoras aplicam fórmulas reconhecidas — como a equação de Mifflin-St Jeor, as equações de circunferências da Marinha dos Estados Unidos, as classificações da Organização Mundial da Saúde e do NICE e os valores de MET do Compendium of Physical Activities. Ainda assim, produzem estimativas populacionais que podem não corresponder ao seu caso individual.</p>

        <h2>O que pode alterar suas necessidades</h2>
        <p>Composição corporal, genética, sono, estresse, rotina de trabalho, medicamentos, gestação, amamentação e condições de saúde como doenças renais, cardíacas, hepáticas, diabetes, distúrbios da tireoide e transtornos alimentares podem mudar de forma significativa as necessidades de energia, nutrientes e líquidos.</p>

        <h2>Recomendações</h2>
        <ul>
          <li>Não inicie dietas, suplementos, restrições de água ou programas de exercícios com base apenas nos resultados deste site.</li>
          <li>Consulte um nutricionista ou médico antes de fazer mudanças na alimentação, especialmente se você tem alguma condição de saúde, está gestante ou amamentando.</li>
          <li>Em caso de emergência, sintomas graves ou mal-estar intenso, procure imediatamente um serviço de saúde.</li>
        </ul>

        <h2>Precisão das informações</h2>
        <p>Os textos e fórmulas são revisados periodicamente, mas podem conter imprecisões ou ficar defasados diante de novas evidências. Se você encontrar um erro, ficaremos gratos se nos avisar pela <a href="contato.html">página de contato</a>.</p>

        <h2>Páginas relacionadas</h2>
        <ul>
          <li><a href="sobre.html">Sobre o Nutri Calc</a></li>
          <li><a href="termos-de-uso.html">Termos de Uso</a></li>
          <li><a href="politica-de-privacidade.html">Política de Privacidade</a></li>
        </ul>`;

  return paginaInstitucional({
    arquivo: "aviso-legal.html",
    titulo: "Aviso Legal | Nutri Calc",
    descricao:
      "Entenda as limitações do Nutri Calc: os resultados são estimativas educativas e não substituem a avaliação de nutricionista ou médico.",
    atualizado: true,
    icone: "shield",
    h1: "Aviso Legal",
    corpo,
  });
}

/* ================================================================== */
/* Contato                                                            */
/* ================================================================== */

const SCRIPT_CONTATO = String.raw`  <script>
    /* Contato — validação e abertura do cliente de e-mail (sem backend) */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var UI = window.NutriUI;
      var EMAIL_CONTATO = "${EMAIL}";

      var form = document.getElementById("form-contato");
      var campoNome = document.getElementById("nome");
      var campoEmail = document.getElementById("email");
      var campoMensagem = document.getElementById("mensagem");
      var status = document.getElementById("status-contato");
      var previa = document.getElementById("previa-email");
      var previaTitulo = document.getElementById("previa-titulo");
      var previaAssunto = document.getElementById("previa-assunto");
      var previaCorpo = document.getElementById("previa-corpo");
      var btnAbrir = document.getElementById("btn-abrir-email");
      var btnCopiarMensagem = document.getElementById("btn-copiar-mensagem");
      var btnCopiarEmail = document.getElementById("btn-copiar-email");
      var statusPrevia = document.getElementById("status-previa");
      var timerCopia = null;

      function avisarPrevia(mensagem) {
        statusPrevia.textContent = "";
        if (mensagem) {
          window.requestAnimationFrame(function () { statusPrevia.textContent = mensagem; });
        }
      }

      /* Valida um campo de texto obrigatório */
      function validarTexto(campo, idErro, nome) {
        if (campo.value.trim() === "") {
          campo.setAttribute("aria-invalid", "true");
          UI.mostrarErro(idErro, "Informe " + nome + ".");
          return false;
        }
        campo.removeAttribute("aria-invalid");
        UI.limparErro(idErro);
        return true;
      }

      /* Valida o formato do e-mail (verificação simples, sem consultar servidores) */
      function validarEmail(campo) {
        var valor = campo.value.trim();
        if (valor === "") {
          campo.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-email", "Informe seu e-mail.");
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) {
          campo.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-email", "Digite um e-mail válido, como nome@exemplo.com.");
          return false;
        }
        campo.removeAttribute("aria-invalid");
        UI.limparErro("erro-email");
        return true;
      }

      campoNome.addEventListener("input", function () { UI.limparCampo(campoNome, "erro-nome"); });
      campoEmail.addEventListener("input", function () { UI.limparCampo(campoEmail, "erro-email"); });
      campoMensagem.addEventListener("input", function () { UI.limparCampo(campoMensagem, "erro-mensagem"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        if (!validarTexto(campoNome, "erro-nome", "seu nome")) primeiroInvalido = primeiroInvalido || campoNome;
        if (!validarEmail(campoEmail)) primeiroInvalido = primeiroInvalido || campoEmail;
        if (!validarTexto(campoMensagem, "erro-mensagem", "a mensagem")) primeiroInvalido = primeiroInvalido || campoMensagem;

        if (primeiroInvalido) {
          primeiroInvalido.focus();
          status.textContent = "";
          return;
        }

        var assunto = "Contato pelo site Nutri Calc — " + campoNome.value.trim();
        var corpo = campoMensagem.value.trim() + "\n\n— " + campoNome.value.trim() + " (" + campoEmail.value.trim() + ")";

        /* Não abre o aplicativo de e-mail automaticamente: mostra a prévia e deixa a escolha com o visitante */
        status.textContent = "";
        previaAssunto.textContent = assunto;
        previaCorpo.textContent = corpo;
        btnAbrir.href = "mailto:" + EMAIL_CONTATO + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(corpo);
        previa.hidden = false;
        avisarPrevia("Mensagem pronta. Escolha abrir no aplicativo de e-mail ou copiar o texto.");
        if (previaTitulo) previaTitulo.focus({ preventScroll: true });
        var reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        previa.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
      });

      /* Copia a mensagem pronta (assunto + corpo) para a área de transferência */
      btnCopiarMensagem.addEventListener("click", function () {
        var texto = "Assunto: " + previaAssunto.textContent + "\n\n" + previaCorpo.textContent;
        UI.copiarTexto(texto).then(function (copiou) {
          avisarPrevia(copiou ? "Mensagem copiada para a área de transferência." : "Não foi possível copiar. Selecione o texto manualmente.");
          if (copiou) {
            btnCopiarMensagem.setAttribute("data-copiado", "true");
            window.clearTimeout(timerCopia);
            timerCopia = window.setTimeout(function () { btnCopiarMensagem.setAttribute("data-copiado", "false"); }, 2200);
          }
        });
      });

      /* Copia apenas o endereço de e-mail */
      btnCopiarEmail.addEventListener("click", function () {
        UI.copiarTexto(EMAIL_CONTATO).then(function (copiou) {
          avisarPrevia(copiou ? "E-mail copiado: " + EMAIL_CONTATO : "Não foi possível copiar o e-mail.");
        });
      });
    });
  </script>`;

function paginaContato() {
  const conteudo = `${topoPagina({
    icone: "mail",
    titulo: "Contato",
    lead: `Tem uma dúvida, sugestão ou encontrou algum erro nas calculadoras? Envie uma mensagem para <a href="mailto:${EMAIL}" class="link">${EMAIL}</a> ou use o formulário abaixo.`,
  })}
    <div class="container-narrow py-8 sm:py-10">
      <div class="flex gap-3 rounded-2xl border border-brand-line bg-brand-soft p-4 text-sm leading-relaxed text-ink-2">
        ${icone("info", "mt-0.5 h-5 w-5 shrink-0 text-brand-text")}
        <p>O formulário não envia dados para servidores: ele monta a mensagem e mostra uma prévia. O envio só acontece quando você clicar em "Abrir no aplicativo de e-mail" ou copiar o texto para enviar pelo seu e-mail. Não inclua informações sensíveis de saúde na mensagem.</p>
      </div>

      <form id="form-contato" class="card mt-6" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("mail", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Envie sua mensagem</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5">
          <div class="campo">
            <label class="form-label" for="nome">Nome</label>
            <input class="form-input" id="nome" name="nome" type="text" autocomplete="name" placeholder="Como podemos chamar você?" required aria-describedby="erro-nome">
            <p class="form-error" id="erro-nome" hidden></p>
          </div>
          <div class="campo">
            <label class="form-label" for="email">Seu e-mail</label>
            <input class="form-input" id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="nome@exemplo.com" required aria-describedby="email-dica erro-email">
            <p class="form-hint" id="email-dica">Vai apenas no corpo do e-mail, para que possamos responder.</p>
            <p class="form-error" id="erro-email" hidden></p>
          </div>
          <div class="campo">
            <label class="form-label" for="mensagem">Mensagem</label>
            <textarea class="form-input" id="mensagem" name="mensagem" rows="5" placeholder="Escreva sua dúvida, sugestão ou correção." required aria-describedby="erro-mensagem"></textarea>
            <p class="form-error" id="erro-mensagem" hidden></p>
          </div>
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Montar mensagem${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <p id="status-contato" class="status-vivo mt-3 min-h-6 text-sm font-semibold text-brand-text" role="status" aria-live="polite"></p>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript ou escreva diretamente para ${EMAIL}.</p>
        </noscript>
      </form>

      <section id="previa-email" class="card mt-6 scroll-mt-24" aria-labelledby="previa-titulo" hidden>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("mail", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong" id="previa-titulo" tabindex="-1">Mensagem pronta</h2>
            <p class="mt-0.5 text-sm text-muted">Confira o texto e escolha como enviar.</p>
          </div>
        </div>
        <dl class="mt-5 rounded-xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink-2">
          <dt class="painel-rotulo">Para</dt>
          <dd class="mt-1">${EMAIL}</dd>
          <dt class="painel-rotulo mt-4">Assunto</dt>
          <dd class="mt-1" id="previa-assunto"></dd>
          <dt class="painel-rotulo mt-4">Mensagem</dt>
          <dd class="mt-1 whitespace-pre-line" id="previa-corpo"></dd>
        </dl>
        <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a id="btn-abrir-email" class="btn btn-primary" href="mailto:${EMAIL}">Abrir no aplicativo de e-mail${icone("arrowRight", "icone-seta h-5 w-5")}</a>
          <button type="button" id="btn-copiar-mensagem" class="btn btn-secondary btn-copiar" data-copiado="false">
            <span class="icon-swap" aria-hidden="true">${icone("copy", "icone-copy h-4 w-4")}${icone("check", "icone-check h-4 w-4")}</span>
            Copiar mensagem
          </button>
          <button type="button" id="btn-copiar-email" class="btn btn-secondary">Copiar e-mail</button>
        </div>
        <p id="status-previa" class="status-vivo mt-3 min-h-6 text-sm font-semibold text-brand-text" role="status" aria-live="polite"></p>
        <p class="mt-1 text-sm leading-relaxed text-muted">O botão "Abrir no aplicativo de e-mail" entrega a mensagem ao app de e-mail configurado no seu dispositivo. Se nenhum estiver configurado, copie a mensagem e cole no seu e-mail.</p>
      </section>

      <div class="conteudo mt-10">
        <h2>Outros assuntos</h2>
        <p>Para entender como tratamos suas informações, consulte a <a href="politica-de-privacidade.html">Política de Privacidade</a>. Dúvidas sobre o uso das ferramentas estão nos <a href="termos-de-uso.html">Termos de Uso</a> e no <a href="aviso-legal.html">Aviso Legal</a>.</p>
      </div>
    </div>`;

  return pagina({
    arquivo: "contato.html",
    titulo: "Contato | Nutri Calc",
    descricao:
      "Fale com o Nutri Calc: envie dúvidas, sugestões ou correções pelo e-mail de contato. O formulário monta a mensagem e mostra uma prévia antes de enviar.",
    conteudo,
    inline: SCRIPT_CONTATO,
  });
}

/* ================================================================== */
/* Página 404 (servida automaticamente por GitHub Pages e Cloudflare) */
/* ================================================================== */

function paginaNaoEncontrada() {
  const cards = FERRAMENTAS.map(cartaoFerramenta).join("\n");
  const conteudo = `${topoPagina({
    eyebrow: "Erro 404",
    icone: "search",
    titulo: "Página não encontrada",
    lead: "O endereço que você abriu não existe ou foi movido. Volte para a página inicial ou use a busca abaixo para encontrar a calculadora que procura.",
  })}

    <div class="container-page py-8 sm:py-10">
      <div class="flex flex-wrap items-center gap-3">
        <a href="index.html" class="btn btn-primary">Voltar para a home${icone("arrowRight", "icone-seta h-5 w-5")}</a>
        <a href="painel.html" class="btn btn-secondary">Abrir Meu painel</a>
      </div>

      <section class="mt-10" aria-labelledby="ferramentas-titulo">
        <h2 id="ferramentas-titulo" class="text-xl font-extrabold tracking-tight text-ink-strong sm:text-2xl">Encontre sua calculadora</h2>
        <div class="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between" data-busca-ferramentas>
          <div class="busca-caixa w-full lg:max-w-sm">
            <label class="sr-only" for="busca-calculadora">Buscar calculadora</label>
            ${icone("search", "pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted")}
            <input type="search" id="busca-calculadora" name="busca-calculadora" placeholder="Buscar calculadora (ex.: IMC, fibras, água)" autocomplete="off" spellcheck="false">
          </div>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
            <button type="button" class="chip-filtro" data-filtro="todas" aria-pressed="true">Todas</button>
            <button type="button" class="chip-filtro" data-filtro="energia" aria-pressed="false">Energia</button>
            <button type="button" class="chip-filtro" data-filtro="nutrientes" aria-pressed="false">Nutrientes</button>
            <button type="button" class="chip-filtro" data-filtro="composicao" aria-pressed="false">Composição</button>
            <button type="button" class="chip-filtro" data-filtro="hidratacao" aria-pressed="false">Hidratação</button>
            <button type="button" class="chip-filtro" data-filtro="exercicio" aria-pressed="false">Exercício</button>
          </div>
        </div>
        <p id="busca-status" class="mt-4 text-sm text-muted" role="status" aria-live="polite">Mostrando todas as ${FERRAMENTAS.length} calculadoras.</p>
        <div id="lista-ferramentas" class="mx-auto mt-6 flex max-w-6xl flex-wrap justify-center gap-6">
${cards}
        </div>
        <div id="busca-vazio" class="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-card p-6 text-center" hidden>
          <p class="text-lg font-bold text-ink-strong">Nenhuma calculadora encontrada</p>
          <p class="mt-2 text-sm leading-relaxed text-ink-2">Tente outro termo ou volte para todas as categorias.</p>
          <button type="button" id="busca-limpar" class="btn btn-secondary mt-5">Limpar filtros</button>
        </div>
      </section>
    </div>`;

  return pacote(
    pagina({
      arquivo: "404.html",
      titulo: "Página não encontrada | Nutri Calc",
      descricao:
        "O endereço não existe ou foi movido. Volte para a home do Nutri Calc ou use a busca para encontrar a calculadora de nutrição que você procura.",
      noindex: true,
      conteudo,
    })
  );
}

export function paginasSite() {
  return [paginaHome(), paginaSobre(), paginaPrivacidade(), paginaTermos(), paginaAvisoLegal(), paginaContato()].map(pacote);
}

export { paginaNaoEncontrada };

export { DATA_EXTENSO };
