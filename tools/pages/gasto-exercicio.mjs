/* Calculadora de Calorias Queimadas por Exercício (MET) */

import NC from "../../js/calculo.js";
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
  acoesResultado,
  campoSelect,
  campoNumerico,
  icone,
} from "../lib.mjs";

const CODIGOS = {
  caminhada_leve: "17170",
  caminhada_rapida: "17200",
  corrida_8: "12030",
  corrida_10: "12050",
  ciclismo_moderado: "01016",
  natacao_moderada: "18292",
  musculacao_moderada: "02054",
  musculacao_intensa: "02050",
  yoga: "02150",
  pilates: "02105",
  danca_aerobica: "02000",
  pular_corda: "15551",
  futebol: "15610",
  basquete: "15055",
  limpeza_domestica: "05030",
};

const metTexto = (met) => met.toFixed(1).replace(".", ",") + " METs";

const OPCOES_ATIVIDADE = Object.entries(NC.ATIVIDADES_MET).map(([chave, a]) => [
  chave,
  `${a.rotulo} · ${metTexto(a.met)}`,
]);

const FAQ = [
  {
    p: "O que é MET?",
    r: "MET é o equivalente metabólico: 1 MET corresponde ao gasto de energia em repouso (cerca de 3,5 mL de oxigênio por kg por minuto). Uma atividade de 7 METs gasta cerca de sete vezes mais energia do que ficar parado.",
  },
  {
    p: "Como as calorias são calculadas?",
    r: "Multiplicamos o MET da atividade por 3,5, pelo peso em kg, dividimos por 200 e multiplicamos pelos minutos. Exemplo: 70 kg, caminhada rápida (4,8 METs) por 30 min ≈ 176 kcal.",
  },
  {
    p: "Por que o valor pode ser diferente do relógio ou da esteira?",
    r: "Relógios e esteiras usam fórmulas e sensores próprios; frequência cardíaca, velocidade real, inclinação e massa muscular alteram o gasto. Use o resultado como referência comparativa entre atividades.",
  },
  {
    p: "Qual é a diferença entre gasto bruto e líquido?",
    r: "O gasto bruto inclui as calorias que você gastaria em repouso no mesmo período; o líquido desconta esse valor. Esta calculadora mostra o gasto bruto, que é o usado na maioria das diretrizes de atividade física.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Calorias Queimadas — validação e cálculo com METs */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-exercicio");
      var campoPeso = document.getElementById("peso");
      var campoDuracao = document.getElementById("duracao");
      var campoAtividade = document.getElementById("atividade");

      var resultado = document.getElementById("resultado");
      var saidaKcal = document.getElementById("resultado-kcal");
      var saidaMet = document.getElementById("resultado-met");
      var saidaDuracao = document.getElementById("resultado-duracao");
      var saidaPeso = document.getElementById("resultado-peso");
      var saidaDescricao = document.getElementById("resultado-descricao");
      var resumo = document.getElementById("resumo-resultado");

      /* Reaproveita o peso do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ peso: campoPeso });

      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoDuracao.addEventListener("input", function () { UI.limparCampo(campoDuracao, "erro-duracao"); });
      campoAtividade.addEventListener("change", function () { UI.limparCampo(campoAtividade, "erro-atividade"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var duracao = UI.validarCampoNumerico(campoDuracao, "erro-duracao", {
          nome: "a duração", maiorQue: 0, max: 1440, unidade: "minutos", inteiro: true
        });
        if (!duracao.ok) primeiroInvalido = primeiroInvalido || campoDuracao;

        var chave = campoAtividade.value;
        if (chave === "" || !Object.prototype.hasOwnProperty.call(NC.ATIVIDADES_MET, chave)) {
          campoAtividade.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-atividade", "Selecione a atividade.");
          primeiroInvalido = primeiroInvalido || campoAtividade;
        } else {
          campoAtividade.removeAttribute("aria-invalid");
          UI.limparErro("erro-atividade");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var atividade = NC.ATIVIDADES_MET[chave];
        var kcal = NC.calcularGastoExercicio(peso.valor, atividade.met, duracao.valor);

        saidaKcal.textContent = UI.formatarNumero(Math.round(kcal));
        saidaMet.textContent = UI.formatarNumero(atividade.met, 1) + " METs";
        saidaDuracao.textContent = UI.formatarNumero(duracao.valor) + " min";
        saidaPeso.textContent = UI.formatarNumero(peso.valor, 1).replace(",0", "") + " kg";
        saidaDescricao.textContent = atividade.rotulo + " · " + UI.formatarNumero(duracao.valor) + " minutos · peso de " + UI.formatarNumero(peso.valor, 1).replace(",0", "") + " kg";
        resumo.textContent = "Nutri Calc — Calorias queimadas por exercício\n" + atividade.rotulo + "\nCalorias queimadas: " +
          saidaKcal.textContent + " kcal\nDuração: " + saidaDuracao.textContent + " · MET: " + saidaMet.textContent + " · Peso: " +
          saidaPeso.textContent + "\nGasto bruto estimado; pode variar com intensidade e condicionamento físico.";

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Calorias queimadas", null]];

function paginaGastoExercicio() {
  const linhasMet = Object.entries(NC.ATIVIDADES_MET).map(([chave, a]) => ({
    celulas: [a.rotulo, UImet(a.met), CODIGOS[chave]],
  }));

  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Exercício",
    icone: "activity",
    titulo: "Calculadora de Calorias Queimadas por Exercício",
    lead: "Esta calculadora estima o gasto calórico de uma atividade física a partir do peso corporal, da duração e do valor de MET (equivalente metabólico) de cada exercício. Os METs vêm do 2024 Adult Compendium of Physical Activities.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • 70 kg, caminhada rápida (4,8 METs), 30 min → 4,8 × 3,5 × 70 ÷ 200 × 30 = 176,4 kcal ≈ 176 kcal
        • 70 kg, corrida 8 km/h (8,5 METs), 45 min → 468,6 kcal ≈ 469 kcal
      -->
      <form id="form-exercicio" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("activity", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoNumerico({ id: "peso", rotulo: "Peso", unidade: "kg", nome: "o peso", nomeAcessivel: "peso", placeholder: "70", passo: "0.1", classe: "sm:col-span-3", conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } })}
          ${campoNumerico({ id: "duracao", rotulo: "Duração", unidade: "minutos", nome: "a duração", nomeAcessivel: "duração", placeholder: "45", passo: "5", inputmode: "numeric", classe: "sm:col-span-3", slider: { min: 5, max: 180, step: 5 } })}
          ${campoSelect({ id: "atividade", rotulo: "Atividade", classe: "sm:col-span-6", placeholder: "Selecione a atividade", opcoes: OPCOES_ATIVIDADE })}
        </div>
        <p class="form-hint mt-5">Escolha a atividade mais parecida com a sua rotina. A intensidade real varia de pessoa para pessoa e o resultado é uma estimativa média.</p>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular calorias queimadas${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Calorias queimadas · estimativa",
          valor: `<span class="resultado-numero" id="resultado-kcal">0</span>`,
          unidade: "kcal",
          descricao: `<span id="resultado-descricao"></span>`,
        })}\n        ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "MET da atividade", valor: "—", valorAttrs: 'id="resultado-met" data-numero', unidade: "METs" }),
            resultadoTile({ rotulo: "Duração", valor: "—", valorAttrs: 'id="resultado-duracao" data-numero', unidade: "min" }),
            resultadoTile({ rotulo: "Peso usado", valor: "—", valorAttrs: 'id="resultado-peso" data-numero', unidade: "kg" }),
          ],
        })}`,
        nota: "Gasto bruto estimado (inclui o metabolismo de repouso). Pode variar com intensidade, condicionamento físico, idade e composição corporal.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Equação dos equivalentes metabólicos (MET)",
            linhas: [{ rotulo: "Calorias", expressao: "kcal ≈ MET × 3,5 × peso (kg) ÷ 200 × minutos" }],
            legenda: "1 MET = 3,5 mL de oxigênio por kg por minuto ≈ 1 kcal/kg/h. O resultado é o gasto bruto, que inclui o gasto em repouso.",
            referencias:
              "Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of Physical Activities: a third update of the energy costs of human activities. J Sport Health Sci. 2024;13(1):6–12. Valores de MET para adultos de 19 a 59 anos.",
          })}
          <p>Atividades e valores de MET usados nesta calculadora (2024 Adult Compendium):</p>
          ${tabelaBloco({
            rotulo: "Atividades e valores de MET (2024 Adult Compendium)",
            cabecalhos: ["Atividade", "MET", "Código"],
            linhas: linhasMet,
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>O gasto real varia com intensidade, técnica, condicionamento, idade e composição corporal; o MET é um valor médio da atividade.</li>
            <li>Os valores do Compendium 2024 para adultos (19–59 anos) não são específicos para crianças, gestantes ou idosos, que têm tabelas próprias.</li>
            <li>A estimativa inclui o gasto em repouso e não deve ser usada para "compensar" calorias com comida ou justificar excessos.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-gasto-calorico-exercicio.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-gasto-calorico-exercicio.html",
      ativo: "ferramentas",
      titulo: "Calorias Queimadas por Exercício (MET) | Nutri Calc",
      descricao:
        "Estime quantas calorias você queima em caminhada, corrida, musculação e outras atividades com os valores de MET do Compendium 2024. Sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

function UImet(met) {
  return met.toFixed(1).replace(".", ",");
}

export { paginaGastoExercicio };
