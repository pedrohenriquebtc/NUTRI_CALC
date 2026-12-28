/* Calculadora de Meta de Peso (tempo estimado e ajuste calórico) */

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
  resultadoGrade,
  resultadoTile,
  resultadoAlerta,
  acoesResultado,
  campoSelect,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Como o tempo é calculado?",
    r: "Dividimos a diferença entre o peso atual e a meta pelo ritmo semanal escolhido. Exemplo: 8 kg de diferença a 0,5 kg por semana = 16 semanas. O ajuste calórico diário aproximado é o ritmo × 7.700 ÷ 7.",
  },
  {
    p: "Qual ritmo semanal devo escolher?",
    r: "Para perda de peso, 0,25 a 0,5 kg por semana costuma ser sustentável; até 1,0 kg por semana é considerado limite superior para adultos com sobrepeso, com acompanhamento. Para ganho, ritmos de 0,25 a 0,5 kg por semana são mais conservadores.",
  },
  {
    p: "A data prevista é garantida?",
    r: "Não. Ela assume que o déficit ou superávit será mantido exatamente igual e ignora a adaptação metabólica. Use como referência inicial e reavalie a cada 2 a 4 semanas.",
  },
  {
    p: "Por que a perda desacelera com o tempo?",
    r: "Ao perder peso, o corpo gasta menos energia em repouso e nos exercícios, e o apetite pode aumentar. Modelos dinâmicos mostram que a perda real costuma ser mais lenta do que a regra estática de 7.700 kcal/kg prevê.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Meta de Peso — validação, cálculo e data prevista */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-meta");
      var campoAtual = document.getElementById("peso-atual");
      var campoMeta = document.getElementById("peso-meta");
      var campoRitmo = document.getElementById("ritmo");

      var resultado = document.getElementById("resultado");
      var conteudo = document.getElementById("resultado-conteudo");
      var iguais = document.getElementById("resultado-igual");
      var avisoGanho = document.getElementById("aviso-ganho");
      var saidaTempo = document.getElementById("resultado-tempo");
      var saidaPrevisao = document.getElementById("resultado-previsao");
      var saidaDiferenca = document.getElementById("resultado-diferenca");
      var saidaAjuste = document.getElementById("resultado-ajuste");
      var saidaRitmo = document.getElementById("resultado-ritmo");
      var resumo = document.getElementById("resumo-resultado");

      /* Reaproveita o peso atual do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ peso: campoAtual });

      campoAtual.addEventListener("input", function () { UI.limparCampo(campoAtual, "erro-peso-atual"); });
      campoMeta.addEventListener("input", function () { UI.limparCampo(campoMeta, "erro-peso-meta"); });
      campoRitmo.addEventListener("change", function () { UI.limparCampo(campoRitmo, "erro-ritmo"); });

      /* "14 semanas e 3 dias" a partir do total de dias */
      function formatarTempo(dias) {
        var semanas = Math.floor(dias / 7);
        var resto = dias % 7;
        if (semanas === 0) return dias + (dias === 1 ? " dia" : " dias");
        var texto = semanas + (semanas === 1 ? " semana" : " semanas");
        if (resto > 0) texto += " e " + resto + (resto === 1 ? " dia" : " dias");
        return texto;
      }

      /* Número com até 2 casas, sem zeros à direita (0,5 / 0,25 / 1) */
      var formatoRitmo = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var atual = UI.validarCampoNumerico(campoAtual, "erro-peso-atual", {
          nome: "o peso atual", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!atual.ok) primeiroInvalido = primeiroInvalido || campoAtual;

        var meta = UI.validarCampoNumerico(campoMeta, "erro-peso-meta", {
          nome: "o peso desejado", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!meta.ok) primeiroInvalido = primeiroInvalido || campoMeta;

        var ritmo = UI.lerNumero(campoRitmo.value);
        if (campoRitmo.value === "" || !isFinite(ritmo) || ritmo <= 0) {
          campoRitmo.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-ritmo", "Selecione o ritmo semanal.");
          primeiroInvalido = primeiroInvalido || campoRitmo;
        } else {
          campoRitmo.removeAttribute("aria-invalid");
          UI.limparErro("erro-ritmo");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var r = NC.calcularTempoMetaPeso(atual.valor, meta.valor, ritmo);

        /* Meta igual ao peso atual: mostra apenas o aviso, sem números */
        if (r.direcao === "manter") {
          conteudo.hidden = true;
          iguais.hidden = false;
          resumo.textContent = "Nutri Calc — Meta de peso\nVocê já está no peso desejado.\nEstimativa educativa; não substitui avaliação profissional.";
          UI.revelarResultado(resultado);
          return;
        }

        iguais.hidden = true;
        conteudo.hidden = false;

        saidaTempo.textContent = "≈ " + formatarTempo(r.dias);
        var data = new Date();
        data.setHours(12, 0, 0, 0);
        data.setDate(data.getDate() + r.dias);
        var dataTexto = data.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
        saidaPrevisao.textContent = "Previsão: " + dataTexto + " (estimativa).";
        saidaDiferenca.textContent = UI.formatarNumero(r.diferencaKg, 1) + " kg";
        saidaAjuste.textContent =
          (r.direcao === "perder" ? "− " : "+ ") + UI.formatarNumero(Math.round(r.ajusteCaloricoDiario)) + " kcal/dia";
        saidaRitmo.textContent = formatoRitmo.format(ritmo) + " kg/semana";
        avisoGanho.hidden = !(r.direcao === "ganhar" && ritmo > 0.5);
        resumo.textContent = [
          "Nutri Calc — Meta de peso",
          "Tempo estimado: " + saidaTempo.textContent,
          saidaPrevisao.textContent,
          "Diferença de peso: " + saidaDiferenca.textContent,
          "Ajuste calórico diário: " + saidaAjuste.textContent,
          "Ritmo escolhido: " + saidaRitmo.textContent,
          "Estimativa educativa; não substitui avaliação profissional."
        ].join("\n");

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Meta de peso", null]];

function paginaMetaDePeso() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Energia",
    icone: "hourglass",
    titulo: "Calculadora de Meta de Peso",
    lead: "Esta calculadora estima o tempo necessário para perder ou ganhar peso a partir de um ritmo semanal escolhido, usando a regra prática de 7.700 kcal por quilo. O resultado é uma estimativa inicial — o organismo se adapta ao longo do tempo e o ritmo real pode variar.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Peso atual 90 kg → meta 82 kg, ritmo 0,5 kg/semana → 16 semanas (112 dias); ajuste ≈ − 550 kcal/dia
        • Peso atual 60 kg → meta 64 kg, ritmo 0,25 kg/semana → 16 semanas (112 dias); ajuste ≈ + 275 kcal/dia
        • Peso atual = meta → aviso "Você já está no peso desejado"
      -->
      <form id="form-meta" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("hourglass", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoNumerico({ id: "peso-atual", rotulo: "Peso atual", unidade: "kg", nome: "o peso atual", nomeAcessivel: "peso atual", placeholder: "90", passo: "0.1", classe: "sm:col-span-3", conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } })}
          ${campoNumerico({ id: "peso-meta", rotulo: "Peso desejado", unidade: "kg", nome: "o peso desejado", nomeAcessivel: "peso desejado", placeholder: "82", passo: "0.1", classe: "sm:col-span-3", conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } })}
          ${campoSelect({
            id: "ritmo",
            rotulo: "Ritmo semanal",
            classe: "sm:col-span-6",
            placeholder: "Selecione o ritmo",
            opcoes: [
              ["0.25", "0,25 kg por semana (conservador)"],
              ["0.5", "0,5 kg por semana (moderado)"],
              ["0.75", "0,75 kg por semana"],
              ["1", "1,0 kg por semana (limite superior)"],
            ],
            dica: "Para perda de peso, 0,25 a 0,5 kg por semana costuma ser sustentável; até 1,0 kg por semana é considerado limite superior para adultos com sobrepeso, com acompanhamento. Para ganho, prefira até 0,5 kg por semana.",
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Estimar tempo${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        titulo: "Meta de peso",
        alertas: resultadoAlerta({
          id: "resultado-igual",
          tipo: "info",
          texto: "Você já está no peso desejado. Informe uma meta diferente para estimar o tempo e o ajuste calórico.",
          classe: "mt-5",
        }),
        conteudo: `${resultadoHeroi({
          rotulo: "Tempo estimado",
          valor: `<span class="resultado-numero" id="resultado-tempo">—</span>`,
          unidade: "",
          descricao: `<span id="resultado-previsao"></span>`,
        })}\n          ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "Diferença de peso", valor: "—", valorAttrs: 'id="resultado-diferenca" data-numero', unidade: "kg" }),
            resultadoTile({ rotulo: "Ajuste calórico diário", valor: "—", valorAttrs: 'id="resultado-ajuste" data-numero', unidade: "kcal/dia" }),
            resultadoTile({ rotulo: "Ritmo escolhido", valor: "—", valorAttrs: 'id="resultado-ritmo" data-numero', unidade: "kg/semana" }),
          ],
        })}\n          ${resultadoAlerta({
          id: "aviso-ganho",
          tipo: "atencao",
          texto: "Para ganhar peso, ritmos acima de 0,5 kg por semana tendem a aumentar a proporção de gordura. Considere um ritmo mais lento e acompanhamento profissional.",
        })}`,
        acoes: acoesResultado({
          extras: `<button type="button" id="btn-usar-macros" class="btn btn-primary">Usar estes valores na Calculadora de Macros${icone("arrowRight", "icone-seta h-5 w-5")}</button>`,
        }),
        notaApos: "A regra de 7.700 kcal/kg é uma aproximação: no início pode haver perda de água e, com o tempo, o gasto energético se adapta e a perda desacelera. Reavalie o plano a cada 2 a 4 semanas com um profissional.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Regra prática de 7.700 kcal por quilo",
            linhas: [
              { rotulo: "Tempo", expressao: "semanas = |peso meta − peso atual| ÷ ritmo semanal" },
              { rotulo: "Ajuste diário", expressao: "kcal/dia ≈ ritmo semanal × 7.700 ÷ 7" },
              { rotulo: "Data prevista", expressao: "hoje + (semanas × 7) dias" },
            ],
            legenda: "Ritmo em kg por semana. O ajuste é um déficit (para perder) ou superávit (para ganhar) calórico diário aproximado.",
            referencias:
              "Wishnofsky M. Caloric equivalents of gained or lost weight. Am J Clin Nutr. 1958;6(5):542–546. Hall KD. What is the required energy deficit per unit weight loss? Int J Obes. 2008;32(3):573–576. Hall KD, et al. Quantification of the effect of energy imbalance on bodyweight. Lancet. 2011;378(9793):826–837.",
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>A regra de 7.700 kcal/kg é uma aproximação estática: o gasto energético diminui com a perda de peso e o ritmo tende a desacelerar, formando platôs.</li>
            <li>Parte da perda inicial pode ser água e glicogênio, e a proporção de massa magra varia. Por isso o prazo real costuma ser diferente do estimado.</li>
            <li>Não é indicação de dieta nem substitui acompanhamento profissional. Déficits muito altos podem ser inseguros.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-meta-de-peso.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-meta-de-peso.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Meta de Peso e Prazo | Nutri Calc",
      descricao:
        "Estime em quanto tempo você atinge sua meta de peso e qual ajuste calórico diário aproximado é necessário. Gratuito, sem cadastro e no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaMetaDePeso };
