/* Calculadora de Fibras Diárias */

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
  resultadoTile,
  resultadoAlerta,
  acoesResultado,
  campoSexo,
  campoIdade,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Quantas gramas de fibra devo comer por dia?",
    r: "Para adultos, a referência do Institute of Medicine varia de 21 a 38 g por dia conforme sexo e idade, e equivale a cerca de 14 g de fibra a cada 1.000 kcal consumidas. A calculadora mostra a maior entre as duas estimativas.",
  },
  {
    p: "De onde vem a regra de 14 g por 1.000 kcal?",
    r: "É a base das recomendações de fibra das Dietary Reference Intakes (Institute of Medicine, 2005): para cada 1.000 kcal consumidas, 14 g de fibra. Por isso a necessidade acompanha o total de calorias do dia.",
  },
  {
    p: "Preciso aumentar a fibra de uma vez?",
    r: "Não. Aumente aos poucos, ao longo de algumas semanas, e beba água suficiente. Mudanças bruscas podem causar gases, inchaço e desconforto abdominal.",
  },
  {
    p: "Quem tem intestino irritável ou doença intestinal deve usar?",
    r: "Pessoas com síndrome do intestino irritável, doença inflamatória intestinal, obstrução intestinal ou orientação médica de dieta com pouca fibra devem seguir a orientação da sua equipe de saúde, e não a meta geral desta calculadora.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Fibras — validação, cálculo e resumo */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-fibras");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoIdade = document.getElementById("idade");
      var campoCalorias = document.getElementById("calorias");
      var resultado = document.getElementById("resultado");
      var saidaMeta = document.getElementById("resultado-meta");
      var saidaPorCalorias = document.getElementById("resultado-por-calorias");
      var saidaPorIdade = document.getElementById("resultado-por-idade");
      var saidaReferencia = document.getElementById("resultado-referencia");
      var notaMenor = document.getElementById("nota-menor");
      var resumo = document.getElementById("resumo-resultado");
      var linhasTabela = document.querySelectorAll(".faixa-fibra");

      /* Reaproveita sexo e idade do perfil salvo neste navegador, se existirem */
      UI.restaurarPerfil({ sexo: form, idade: campoIdade });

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
      campoIdade.addEventListener("input", function () { UI.limparCampo(campoIdade, "erro-idade"); });
      campoCalorias.addEventListener("input", function () { UI.limparCampo(campoCalorias, "erro-calorias"); });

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

        var idade = UI.validarCampoNumerico(campoIdade, "erro-idade", {
          nome: "a idade", min: 0, max: 120, unidade: "anos", inteiro: true
        });
        if (!idade.ok) primeiroInvalido = primeiroInvalido || campoIdade;

        var calorias = UI.validarCampoNumerico(campoCalorias, "erro-calorias", {
          nome: "o consumo de calorias", maiorQue: 0, max: 15000, unidade: "kcal/dia", inteiro: true
        });
        if (!calorias.ok) primeiroInvalido = primeiroInvalido || campoCalorias;

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var r = NC.calcularFibras(sexo, idade.valor, calorias.valor);
        var adulto = r.porIdadeSexo !== null;

        saidaMeta.textContent = UI.formatarNumero(Math.round(r.meta));
        saidaPorCalorias.textContent = UI.formatarNumero(Math.round(r.porCalorias)) + " g";
        saidaPorIdade.textContent = adulto ? UI.formatarNumero(r.porIdadeSexo) + " g" : "—";
        saidaReferencia.textContent = adulto
          ? "Meta = maior valor entre a referência por sexo e idade e a estimativa por calorias."
          : "Estimativa por calorias (14 g a cada 1.000 kcal).";
        notaMenor.hidden = adulto;

        /* Destaca a linha adulta correspondente na tabela do IOM */
        var chaveLinha = adulto
          ? (sexo === "masculino" ? "homem" : "mulher") + (idade.valor <= 50 ? "-jovem" : "-idoso")
          : "";
        Array.prototype.forEach.call(linhasTabela, function (linha) {
          if (chaveLinha && linha.getAttribute("data-faixa") === chaveLinha) {
            linha.classList.add("faixa-atual");
          } else {
            linha.classList.remove("faixa-atual");
          }
        });

        resumo.textContent = [
          "Nutri Calc — Fibras diárias",
          "Meta diária de fibras: " + saidaMeta.textContent + " g",
          "Por calorias (14 g/1.000 kcal): " + saidaPorCalorias.textContent,
          "Por sexo e idade (IOM): " + saidaPorIdade.textContent,
          "Aumente a fibra aos poucos e beba água suficiente.",
          "Estimativa educativa; não substitui avaliação profissional."
        ].join("\n");

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Fibras", null]];

function paginaFibras() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Nutrientes",
    icone: "leaf",
    titulo: "Calculadora de Fibras Diárias",
    lead: "Esta calculadora estima sua meta diária de fibras a partir do sexo, da idade e das calorias diárias. Usamos a referência de 14 g de fibra por 1.000 kcal e a recomendação do Institute of Medicine para adultos (de 21 a 38 g por dia), adotando o maior valor entre as duas.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Mulher, 30 anos, 2.000 kcal/dia → 28 g por calorias, 25 g por sexo/idade → meta 28 g
        • Homem, 55 anos, 2.000 kcal/dia → 28 g por calorias, 30 g por sexo/idade → meta 30 g
        • Adolescente, 15 anos, 1.800 kcal/dia → 25,2 g por calorias (25 g); sem referência adulta por idade
      -->
      <form id="form-fibras" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("leaf", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoIdade("sm:col-span-2")}
          ${campoNumerico({
            id: "calorias",
            rotulo: "Calorias diárias",
            unidade: "kcal/dia",
            nome: "o consumo de calorias",
            nomeAcessivel: "calorias diárias",
            placeholder: "2000",
            passo: "100",
            inputmode: "numeric",
            classe: "sm:col-span-4",
            slider: { min: 800, max: 5000, step: 50 },
            dica: "Se não souber sua necessidade de calorias, estime primeiro na Calculadora de Metabolismo (TDEE).",
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular fibras diárias${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        titulo: "Sua meta de fibras",
        conteudo: `${resultadoHeroi({
          rotulo: "Meta diária",
          valor: `<span class="resultado-numero" id="resultado-meta">0</span>`,
          unidade: "g/dia",
          descricao: `<span id="resultado-referencia"></span>`,
        })}\n        ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "Por calorias · 14 g/1.000 kcal", valor: "—", valorAttrs: 'id="resultado-por-calorias" data-numero', unidade: "g" }),
            resultadoTile({ rotulo: "Por sexo e idade · IOM", valor: "—", valorAttrs: 'id="resultado-por-idade" data-numero', unidade: "g" }),
          ],
        })}\n        ${resultadoAlerta({
          id: "nota-menor",
          tipo: "atencao",
          texto: "Para menores de 19 anos, o Institute of Medicine não define uma recomendação adulta por sexo e idade; mostramos apenas a estimativa por calorias. Crianças e adolescentes devem ser avaliados individualmente.",
        })}`,
        nota: "Aumente a ingestão de fibras aos poucos e beba água suficiente. Frutas, verduras, leguminosas e cereais integrais são boas fontes.",
        acoes: acoesResultado(),
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Recomendação diária de fibras",
            linhas: [
              { rotulo: "Por calorias", expressao: "Fibras (g) ≈ 14 × calorias (kcal) ÷ 1.000" },
              { rotulo: "Por sexo e idade", expressao: "IOM (adultos): H 19–50 = 38 g · H 51+ = 30 g · M 19–50 = 25 g · M 51+ = 21 g" },
              { rotulo: "Meta", expressao: "Maior valor entre as duas estimativas (adultos)" },
            ],
            legenda: "Para menores de 19 anos, aplica-se apenas a estimativa por calorias (14 g/1.000 kcal).",
            referencias:
              "Institute of Medicine. <em>Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids</em>. Washington: National Academies Press, 2005.",
          })}
          <p>Ingestão adequada de fibras para adultos segundo o Institute of Medicine:</p>
          ${tabelaBloco({
            rotulo: "Ingestão adequada de fibras para adultos (Institute of Medicine)",
            cabecalhos: ["Sexo", "Idade", "Fibras por dia"],
            linhas: [
              { celulas: ["Homens", "19 a 50 anos", "38 g"], attrs: 'class="faixa-fibra" data-faixa="homem-jovem"' },
              { celulas: ["Homens", "51 anos ou mais", "30 g"], attrs: 'class="faixa-fibra" data-faixa="homem-idoso"' },
              { celulas: ["Mulheres", "19 a 50 anos", "25 g"], attrs: 'class="faixa-fibra" data-faixa="mulher-jovem"' },
              { celulas: ["Mulheres", "51 anos ou mais", "21 g"], attrs: 'class="faixa-fibra" data-faixa="mulher-idoso"' },
            ],
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>É uma meta geral para adultos saudáveis; não considera sintomas digestivos, preferências alimentares nem condições de saúde.</li>
            <li>Aumentar a fibra de uma vez e sem beber água pode piorar gases e inchaço. Faça a transição aos poucos.</li>
            <li>Pessoas com síndrome do intestino irritável, doença inflamatória intestinal, obstrução ou orientação médica específica devem seguir a orientação da sua equipe de saúde.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-fibras.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-fibras.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Fibras Diárias | Nutri Calc",
      descricao:
        "Calcule sua meta diária de fibras por sexo, idade e calorias, com base nas referências do Institute of Medicine (14 g por 1.000 kcal). Sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaFibras };
