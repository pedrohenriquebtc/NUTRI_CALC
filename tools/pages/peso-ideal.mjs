/* Calculadora de Peso Ideal */

import {
  pagina,
  pacote,
  topoPagina,
  faqSecao,
  faqJsonLd,
  ferramentasRelacionadas,
  avisoLegal,
  formulaBloco,
  resultadoSecao,
  resultadoHeroi,
  resultadoLateral,
  resultadoGrade,
  resultadoTile,
  resultadoAlerta,
  campoSexo,
  campoAltura,
  campoSelect,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "O que é peso ideal?",
    r: "É uma estimativa de peso de referência para uma altura, usada em contextos clínicos. Não é uma meta única nem garante saúde: composição corporal, idade e contexto individual também importam.",
  },
  {
    p: "Por que os resultados das fórmulas são diferentes?",
    r: "Cada fórmula foi ajustada com populações e finalidades diferentes. Devine, Robinson e Miller nasceram para cálculo de dose de medicamentos, e Hamwi para estimativa clínica rápida. Por isso mostramos a média das quatro e a faixa de peso saudável pelo IMC.",
  },
  {
    p: "Qual resultado devo usar?",
    r: "Nenhum isoladamente. A faixa de peso saudável pelo IMC (18,5 a 24,9 kg/m²) costuma ser mais útil para objetivos de saúde. Leve os números para uma conversa com nutricionista ou médico.",
  },
  {
    p: "Posso usar para crianças, gestantes ou atletas?",
    r: "Não. Esses grupos precisam de curvas, avaliação de composição corporal ou acompanhamento específico. As fórmulas foram pensadas para adultos em contexto clínico.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Peso Ideal — validação e cálculo */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-peso-ideal");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoAltura = document.getElementById("altura");
      var campoFormula = document.getElementById("formula");
      var resultado = document.getElementById("resultado");
      var blocoFormulas = document.getElementById("resultado-formulas");
      var blocoBaixo = document.getElementById("resultado-baixo");
      var rotuloFormula = document.getElementById("resultado-formula-rotulo");
      var saidaMedia = document.getElementById("resultado-media");
      var saidaDevine = document.getElementById("resultado-devine");
      var saidaRobinson = document.getElementById("resultado-robinson");
      var saidaMiller = document.getElementById("resultado-miller");
      var saidaHamwi = document.getElementById("resultado-hamwi");
      var saidaFaixa = document.getElementById("resultado-faixa");
      var resumo = document.getElementById("resumo-resultado");
      var ROTULOS_FORMULA = {
        media: "Média das quatro fórmulas",
        devine: "Devine (1974)",
        robinson: "Robinson (1983)",
        miller: "Miller (1983)",
        hamwi: "Hamwi (1964)",
      };

      /* Reaproveita sexo e altura do perfil salvo neste navegador, se existirem */
      UI.restaurarPerfil({ sexo: form, altura: campoAltura });

      function sexoSelecionado() {
        var marcado = form.querySelector('input[name="sexo"]:checked');
        return marcado ? marcado.value : "";
      }

      Array.prototype.forEach.call(radiosSexo, function (radio) {
        radio.addEventListener("change", function () {
          UI.definirInvalidos(radiosSexo, false);
          UI.limparErro("erro-sexo");
        });
      });
      campoAltura.addEventListener("input", function () { UI.limparCampo(campoAltura, "erro-altura"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var sexo = sexoSelecionado();
        if (!sexo) {
          UI.definirInvalidos(radiosSexo, true);
          UI.mostrarErro("erro-sexo", "Selecione o sexo.");
          primeiroInvalido = primeiroInvalido || radiosSexo[0];
        } else {
          UI.definirInvalidos(radiosSexo, false);
          UI.limparErro("erro-sexo");
        }

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        /* Faixa de peso saudável pelo IMC (sempre exibida) */
        var faixa = NC.faixaPesoIMC(altura.valor);
        saidaFaixa.textContent =
          UI.formatarNumero(faixa.minimoKg, 1) + " kg a " + UI.formatarNumero(faixa.maximoKg, 1) + " kg";

        var ideal = NC.calcularPesoIdeal(sexo, altura.valor);
        if (ideal === null) {
          /* Abaixo de 152,4 cm as fórmulas não são aplicadas */
          blocoFormulas.hidden = true;
          blocoBaixo.hidden = false;
          resumo.textContent = "Nutri Calc — Peso ideal\nAltura abaixo de 152,4 cm: fórmulas clássicas não aplicadas\nFaixa de peso saudável (IMC 18,5 a 24,9): " +
            saidaFaixa.textContent + "\nEstimativa educativa; não substitui avaliação profissional.";
        } else {
          blocoBaixo.hidden = true;
          blocoFormulas.hidden = false;
          var escolha = campoFormula && ROTULOS_FORMULA[campoFormula.value] ? campoFormula.value : "media";
          rotuloFormula.textContent = ROTULOS_FORMULA[escolha];
          saidaMedia.textContent = UI.formatarNumero(ideal[escolha], 1);
          saidaDevine.textContent = UI.formatarNumero(ideal.devine, 1);
          saidaRobinson.textContent = UI.formatarNumero(ideal.robinson, 1);
          saidaMiller.textContent = UI.formatarNumero(ideal.miller, 1);
          saidaHamwi.textContent = UI.formatarNumero(ideal.hamwi, 1);
          resumo.textContent = "Nutri Calc — Peso ideal\n" + ROTULOS_FORMULA[escolha] + ": " + saidaMedia.textContent + " kg\nDevine: " +
            saidaDevine.textContent + " kg · Robinson: " + saidaRobinson.textContent + " kg · Miller: " + saidaMiller.textContent +
            " kg · Hamwi: " + saidaHamwi.textContent + " kg\nFaixa saudável (IMC 18,5 a 24,9): " + saidaFaixa.textContent +
            "\nEstimativa educativa; não substitui avaliação profissional.";
        }

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Peso ideal", null]];

function paginaPesoIdeal() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Composição corporal",
    icone: "target",
    titulo: "Calculadora de Peso Ideal",
    lead: "Esta calculadora compara quatro fórmulas clássicas de peso ideal — Devine, Robinson, Miller e Hamwi — com a faixa de peso saudável para sua altura segundo a Organização Mundial da Saúde (IMC de 18,5 a 24,9). Os valores são estimativas populacionais, não uma meta individual.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Homem, 175 cm → Devine 70,5 kg · Robinson 68,9 kg · Miller 68,7 kg · Hamwi 72,3 kg · média 70,1 kg
        • Mulher, 165 cm → Devine 56,9 kg · Robinson 57,4 kg · Miller 59,8 kg · Hamwi 56,6 kg · média 57,7 kg
        • Faixa saudável pelo IMC para 1,75 m: 56,7 kg a 76,3 kg
      -->
      <form id="form-peso-ideal" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("target", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoAltura("sm:col-span-3")}
          ${campoSelect({
            id: "formula",
            rotulo: "Fórmula",
            classe: "sm:col-span-3",
            placeholder: null,
            opcoes: [
              ["media", "Média das quatro (recomendada)"],
              ["devine", "Devine (1974)"],
              ["robinson", "Robinson (1983)"],
              ["miller", "Miller (1983)"],
              ["hamwi", "Hamwi (1964)"],
            ],
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular peso ideal${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `<div id="resultado-formulas">
          ${resultadoHeroi({
            rotulo: `<span id="resultado-formula-rotulo">Média das quatro fórmulas</span>`,
            valor: `<span class="resultado-numero" id="resultado-media">0</span>`,
            unidade: "kg",
            lateral: resultadoLateral({
              rotulo: "Faixa de peso saudável · IMC 18,5 a 24,9",
              classe: "resultado-heroi-lateral",
              conteudo: `<p class="resultado-lateral-valor" id="resultado-faixa">—</p>`,
            }),
          })}
          ${resultadoGrade({
            colunas: 4,
            itens: [
              resultadoTile({ rotulo: "Devine (1974)", valor: "0", valorAttrs: 'id="resultado-devine" data-numero', unidade: "kg" }),
              resultadoTile({ rotulo: "Robinson (1983)", valor: "0", valorAttrs: 'id="resultado-robinson" data-numero', unidade: "kg" }),
              resultadoTile({ rotulo: "Miller (1983)", valor: "0", valorAttrs: 'id="resultado-miller" data-numero', unidade: "kg" }),
              resultadoTile({ rotulo: "Hamwi (1964)", valor: "0", valorAttrs: 'id="resultado-hamwi" data-numero', unidade: "kg" }),
            ],
          })}
        </div>
        ${resultadoAlerta({
          id: "resultado-baixo",
          tipo: "info",
          texto: "As fórmulas de Devine, Robinson, Miller e Hamwi foram definidas para alturas a partir de 152,4 cm (5 pés) e não são aplicadas abaixo disso. Use a faixa de peso saudável pelo IMC ao lado e converse com um profissional de saúde.",
          classe: "mt-6",
        })}`,
        nota: "As fórmulas clássicas geram um valor único para contextos clínicos; a faixa pelo IMC costuma ser mais adequada como referência de saúde.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Fórmulas clássicas de peso ideal",
            linhas: [
              { rotulo: "Devine", expressao: "H: 50 + 2,3x · M: 45,5 + 2,3x" },
              { rotulo: "Robinson", expressao: "H: 52 + 1,9x · M: 49 + 1,7x" },
              { rotulo: "Miller", expressao: "H: 56,2 + 1,41x · M: 53,1 + 1,36x" },
              { rotulo: "Hamwi", expressao: "H: 48,08 + 2,72x · M: 45,36 + 2,27x" },
              { rotulo: "Faixa (IMC)", expressao: "Peso = IMC (18,5 a 24,9) × [altura (m)]²" },
            ],
            legenda: "H = homens · M = mulheres · resultados em kg · x = polegadas acima de 152,4 cm: (altura em cm − 152,4) ÷ 2,54. Para altura abaixo de 152,4 cm as fórmulas não são aplicadas.",
            referencias:
              "Peterson CM, Thomas DM, Blackburn GL, Heymsfield SB. Universal equation for estimating ideal body weight and body weight at any BMI. Am J Clin Nutr. 2016;103(5):1197–1203 (tabela comparativa: Devine 1974, Robinson 1983, Miller 1983, Hamwi 1964).",
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>As fórmulas foram criadas para cálculo de dose de medicamentos e estimativas clínicas rápidas, não como meta estética ou de saúde.</li>
            <li>Não consideram estrutura óssea, massa muscular, idade ou composição corporal. Para uma meta pessoal, prefira a faixa de IMC e avaliação profissional.</li>
            <li>Só valem para altura a partir de 152,4 cm (5 pés). Abaixo disso, use a faixa de peso saudável pelo IMC.</li>
            <li>Há pequenas variações de constantes entre publicações (Robinson e Miller). Esta calculadora usa as versões da tabela de Peterson et al. (2016).</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-peso-ideal.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-peso-ideal.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Peso Ideal | Nutri Calc",
      descricao:
        "Calcule o peso ideal estimado pelas fórmulas de Devine, Robinson, Miller e Hamwi e compare com a faixa de peso saudável pelo IMC. Sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaPesoIdeal };
