/* Calculadora de Relação Cintura-Altura (RCA) */

import {
  pagina,
  pacote,
  topoPagina,
  faqSecao,
  faqJsonLd,
  ferramentasRelacionadas,
  avisoLegal,
  formulaBloco,
  tabelaBloco,
  resultadoSecao,
  resultadoHeroi,
  resultadoGrade,
  resultadoLateral,
  resultadoTile,
  acoesResultado,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "O que é relação cintura-altura?",
    r: "É a medida da cintura dividida pela altura, nas mesmas unidades. Serve para estimar gordura abdominal em relação ao porte da pessoa e vale para homens e mulheres.",
  },
  {
    p: "Qual é o valor ideal?",
    r: "A recomendação é manter a RCA abaixo de 0,50 — ou seja, a cintura com menos da metade da altura. A faixa de 0,40 a 0,49 é considerada saudável pelo NICE; a partir de 0,50 há adiposidade central aumentada.",
  },
  {
    p: "Onde devo medir a cintura?",
    r: "No ponto médio entre a parte inferior das costelas e o topo do quadril, com fita firme e sem comprimir a pele, ao final de uma expiração natural.",
  },
  {
    p: "A calculadora vale para crianças, gestantes ou atletas?",
    r: "Ela foi pensada para adultos. Crianças e adolescentes usam curvas próprias, e gestantes precisam de acompanhamento específico. Atletas podem ter RCA baixa sem que isso indique desnutrição.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de RCA — validação, cálculo e classificação (NICE / Ashwell) */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var DESCRICOES = {
        "abaixo": "Fica abaixo da faixa de referência (0,40 a 0,49). O NICE não classifica valores menores que 0,40; eles podem refletir baixo peso ou constituição muito magra — avalie com um profissional.",
        "saudavel": "Sua cintura tem menos da metade da sua altura, dentro da faixa associada a menor risco cardiometabólico (0,40 a 0,49).",
        "aumentada": "A cintura tem metade ou mais da sua altura (0,50 a 0,59), o que indica adiposidade central aumentada. Vale conversar com um profissional de saúde.",
        "alta": "A cintura tem 60% ou mais da sua altura, faixa de adiposidade central alta. Procure orientação profissional para uma avaliação completa."
      };

      var form = document.getElementById("form-rca");
      var campoCintura = document.getElementById("cintura");
      var campoAltura = document.getElementById("altura");
      var resultado = document.getElementById("resultado");
      var saidaRca = document.getElementById("resultado-rca");
      var classificacao = document.getElementById("resultado-classificacao");
      var selo = document.getElementById("resultado-selo");
      var descricao = document.getElementById("resultado-descricao");
      var saidaCintura = document.getElementById("resultado-cintura");
      var saidaLimite = document.getElementById("resultado-limite");
      var resumo = document.getElementById("resumo-resultado");
      var linhasTabela = document.querySelectorAll(".faixa-rca");

      /* Reaproveita a altura do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ altura: campoAltura });

      campoCintura.addEventListener("input", function () { UI.limparCampo(campoCintura, "erro-cintura"); });
      campoAltura.addEventListener("input", function () { UI.limparCampo(campoAltura, "erro-altura"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var cintura = UI.validarCampoNumerico(campoCintura, "erro-cintura", {
          nome: "a cintura", maiorQue: 0, max: 300, unidade: "cm"
        });
        if (!cintura.ok) primeiroInvalido = primeiroInvalido || campoCintura;

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var rca = NC.calcularRelacaoCinturaAltura(cintura.valor, altura.valor);
        var classe = NC.classificarRCA(rca);

        saidaRca.textContent = UI.formatarNumero(rca, 2);
        classificacao.setAttribute("data-nivel", classe.nivel);
        selo.textContent = classe.rotulo;
        descricao.textContent = DESCRICOES[classe.chave];
        saidaCintura.textContent = UI.formatarNumero(cintura.valor, 1) + " cm";
        saidaLimite.textContent = "Abaixo de " + UI.formatarNumero(0.5 * altura.valor, 1) + " cm";
        resumo.textContent = "Nutri Calc — Relação cintura-altura (RCA)\nRCA: " + saidaRca.textContent + "\nClassificação: " +
          classe.rotulo + "\nCintura informada: " + saidaCintura.textContent + " · Recomendado: " + saidaLimite.textContent +
          "\nEstimativa educativa; não substitui avaliação profissional.";
        linhasTabela.forEach(function (linha) {
          if (linha.getAttribute("data-nivel") === classe.chave) {
            linha.classList.add("faixa-atual");
          } else {
            linha.classList.remove("faixa-atual");
          }
        });

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Cintura-altura", null]];

function paginaRca() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Composição corporal",
    icone: "ruler",
    titulo: "Calculadora de Relação Cintura-Altura (RCA)",
    lead: "A relação cintura-altura (RCA) compara a circunferência da cintura com a altura. A recomendação prática é manter a cintura com menos da metade da altura (RCA < 0,50), limite adotado pelo NICE para sinalizar adiposidade central em adultos.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Cintura 84 cm, altura 170 cm → RCA 0,49 (faixa saudável); limite recomendado: abaixo de 85,0 cm
        • Cintura 90 cm, altura 170 cm → RCA 0,53 (adiposidade central aumentada)
        • Cintura 105 cm, altura 170 cm → RCA 0,62 (adiposidade central alta)
      -->
      <form id="form-rca" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("ruler", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          ${campoNumerico({ id: "cintura", rotulo: "Cintura", unidade: "cm", nome: "a cintura", nomeAcessivel: "cintura", placeholder: "84", passo: "0.1", classe: "", conversao: "comprimento", slider: { min: 40, max: 200, step: 0.5 } })}
          ${campoNumerico({ id: "altura", rotulo: "Altura", unidade: "cm", nome: "a altura", nomeAcessivel: "altura", placeholder: "170", passo: "1", inputmode: "numeric", classe: "", conversao: "altura", slider: { min: 120, max: 230, step: 1 } })}
        </div>
        <p class="form-hint mt-5">Meça a cintura no ponto médio entre a parte inferior das costelas e o topo do quadril, ao final de uma expiração natural, com fita firme e sem comprimir a pele.</p>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular RCA${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Sua RCA",
          valor: `<span class="resultado-numero" id="resultado-rca">0</span>`,
          unidade: "",
          lateral: resultadoLateral({
            id: "resultado-classificacao",
            rotulo: "Classificação",
            attrs: 'data-nivel=""',
            conteudo: `<p class="mt-2"><span id="resultado-selo" class="nivel-selo"></span></p>
            <p id="resultado-descricao" class="resultado-lateral-descricao"></p>`,
          }),
        })}\n        ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "Cintura informada", valor: "—", valorAttrs: 'id="resultado-cintura" data-numero' }),
            resultadoTile({ rotulo: "Cintura recomendada · menos de 0,50 × altura", valor: "—", valorAttrs: 'id="resultado-limite" data-numero' }),
          ],
        })}`,
        nota: "O resultado é adimensional e vale para homens e mulheres. Cintura e altura na mesma unidade.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Relação cintura-altura (RCA)",
            linhas: [
              { rotulo: "RCA", expressao: "RCA = cintura (cm) ÷ altura (cm)" },
              { rotulo: "Limite", expressao: "Cintura recomendada < 0,50 × altura" },
            ],
            legenda: "O resultado é adimensional e vale para homens e mulheres. Cintura e altura na mesma unidade.",
            referencias:
              "National Institute for Health and Care Excellence. <em>Overweight and obesity management</em>. NICE guideline NG246 (2025; atualizada em 2026), recomendações 1.9.14–1.9.15. Ashwell M, Gunn P, Gibson S. Obes Rev. 2012;13(3):275–286. Ashwell M, Gibson S. BMC Med. 2014;12:207.",
          })}
          <p>Classificação da relação cintura-altura em adultos:</p>
          ${tabelaBloco({
            rotulo: "Classificação da relação cintura-altura em adultos",
            cabecalhos: ["RCA", "Leitura"],
            linhas: [
              { celulas: ["Menor que 0,40", "Abaixo da faixa de referência (Ashwell; não classificada pelo NICE)"], attrs: 'class="faixa-rca" data-nivel="abaixo"' },
              { celulas: ["0,40 a 0,49", "Adiposidade central saudável (NICE)"], attrs: 'class="faixa-rca" data-nivel="saudavel"' },
              { celulas: ["0,50 a 0,59", "Adiposidade central aumentada (NICE)"], attrs: 'class="faixa-rca" data-nivel="aumentada"' },
              { celulas: ["0,60 ou mais", "Adiposidade central alta (NICE)"], attrs: 'class="faixa-rca" data-nivel="alta"' },
            ],
          })}
          <p class="referencias">O NICE aplica essa classificação a adultos com IMC abaixo de 35 kg/m². A faixa abaixo de 0,40 vem do gráfico de Ashwell e não é uma categoria do NICE.</p>
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>O NICE recomenda o RCA para adultos com IMC abaixo de 35 kg/m²; acima disso, quase todos terão RCA elevado e a medida agrega pouco.</li>
            <li>O limite de 0,50 tem mais evidência que os limites 0,40 e 0,60. Valores abaixo de 0,40 não são classificados pelo NICE.</li>
            <li>Não substitui avaliação clínica, composição corporal ou exames. A medida depende de posicionar a fita corretamente.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-relacao-cintura-altura.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-relacao-cintura-altura.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Relação Cintura-Altura (RCA) | Nutri Calc",
      descricao:
        "Calcule a relação cintura-altura e veja se sua cintura está abaixo de metade da altura, conforme o NICE. Gratuito, sem cadastro e direto no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaRca };
