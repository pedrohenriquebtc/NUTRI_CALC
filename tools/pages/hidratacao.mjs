/* Calculadora de Hidratação (com ajustes opcionais de exercício e clima) */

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
  campoPeso,
  campoSelect,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Quanta água devo beber por dia?",
    r: "A referência base é 35 ml por quilo de peso: para uma pessoa de 70 kg, cerca de 2.450 ml (aproximadamente 10 copos de 250 ml). A necessidade total varia com clima, atividade física, alimentação e estado de saúde.",
  },
  {
    p: "A calculadora considera exercício e clima?",
    r: "Sim, de forma opcional. Cada hora de exercício moderado adiciona 500 ml e o clima quente adiciona 500 ml por dia. São ajustes práticos e conservadores; a perda real de líquidos varia com a intensidade, a duração e a transpiração de cada pessoa.",
  },
  {
    p: "Café, chá e sucos contam como água?",
    r: "Contribuem para a ingestão de líquidos, mas não substituem a água como fonte principal. Bebidas açucaradas e alcoólicas não são boas escolhas para a hidratação diária.",
  },
  {
    p: "Beber água demais faz mal?",
    r: "Sim, em excesso pode ser perigoso. Em raros casos, consumir muito líquido em pouco tempo dilui o sódio do sangue (hiponatremia). Siga a sede e as orientações de saúde para o seu caso.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Hidratação — validação, cálculo e resumo */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-hidratacao");
      var campoPeso = document.getElementById("peso");
      var campoExercicio = document.getElementById("exercicio");
      var campoClima = document.getElementById("clima");
      var resultado = document.getElementById("resultado");
      var saidaMl = document.getElementById("resultado-ml");
      var saidaLitros = document.getElementById("resultado-litros");
      var saidaCopos = document.getElementById("resultado-copos");
      var textoCopos = document.getElementById("resultado-copos-texto");
      var saidaBase = document.getElementById("resultado-base");
      var saidaExercicio = document.getElementById("resultado-exercicio");
      var saidaClima = document.getElementById("resultado-clima");
      var resumo = document.getElementById("resumo-resultado");

      /* Reaproveita o peso do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ peso: campoPeso });

      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoExercicio.addEventListener("input", function () { UI.limparCampo(campoExercicio, "erro-exercicio"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        /* Exercício é opcional: vazio = 0 minutos */
        var minutos = 0;
        if (campoExercicio.value.trim() !== "") {
          var exercicio = UI.validarCampoNumerico(campoExercicio, "erro-exercicio", {
            nome: "o exercício", min: 0, max: 1440, unidade: "minutos", inteiro: true
          });
          if (!exercicio.ok) primeiroInvalido = primeiroInvalido || campoExercicio;
          else minutos = exercicio.valor;
        } else {
          campoExercicio.removeAttribute("aria-invalid");
          UI.limparErro("erro-exercicio");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var climaQuente = campoClima.value === "quente";
        var agua = NC.calcularHidratacao(peso.valor, { minutosExercicio: minutos, climaQuente: climaQuente });

        saidaMl.textContent = UI.formatarNumero(Math.round(agua.ml));
        saidaLitros.textContent = "≈ " + UI.formatarNumero(NC.mlParaLitros(agua.ml), 2) + " L";
        saidaCopos.textContent = UI.formatarNumero(agua.copos);
        textoCopos.textContent = agua.copos === 1 ? "copo de 250 ml" : "copos de 250 ml";
        saidaBase.textContent = UI.formatarNumero(Math.round(agua.mlBase)) + " ml";
        saidaExercicio.textContent = agua.mlExercicio > 0 ? "+ " + UI.formatarNumero(Math.round(agua.mlExercicio)) + " ml" : "0 ml";
        saidaClima.textContent = agua.mlClima > 0 ? "+ " + UI.formatarNumero(Math.round(agua.mlClima)) + " ml" : "0 ml";

        resumo.textContent = [
          "Nutri Calc — Hidratação diária",
          "Água por dia: " + saidaMl.textContent + " ml (" + saidaLitros.textContent.replace("≈ ", "") + ")",
          "Em copos de 250 ml: " + saidaCopos.textContent,
          "Base pelo peso: " + saidaBase.textContent,
          "Exercício: " + saidaExercicio.textContent,
          "Clima quente: " + saidaClima.textContent,
          "Em dias quentes ou com exercício intenso, a necessidade pode aumentar.",
          "Estimativa educativa; não substitui avaliação profissional."
        ].join("\n");

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Hidratação", null]];

function paginaHidratacao() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Hidratação",
    icone: "droplet",
    titulo: "Calculadora de Hidratação",
    lead: "Esta calculadora estima sua necessidade diária de água a partir do peso corporal (35 ml por quilo) e permite ajustes opcionais para exercício e clima quente. O resultado aparece em mililitros, litros e copos de 250 ml e serve como orientação geral para pessoas saudáveis.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida (seção 11 do briefing):
        • 70 kg, sem extras → 2.450 ml/dia (70 × 35) ≈ 10 copos de 250 ml
        • 70 kg + 60 min de exercício → 2.950 ml/dia; + clima quente → 3.450 ml/dia
      -->
      <form id="form-hidratacao" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("droplet", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">O peso é obrigatório; exercício e clima são opcionais.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          ${campoPeso()}
          ${campoNumerico({
            id: "exercicio",
            rotulo: "Exercício por dia",
            unidade: "minutos · opcional",
            nome: "o exercício",
            nomeAcessivel: "minutos de exercício",
            placeholder: "60",
            passo: "15",
            inputmode: "numeric",
            slider: { min: 0, max: 180, step: 5 },
            dica: "Atividade física moderada. Cada hora adiciona 500 ml.",
          })}
          ${campoSelect({
            id: "clima",
            rotulo: "Clima",
            classe: "sm:col-span-2 sm:max-w-sm",
            placeholder: null,
            opcoes: [
              ["temperado", "Temperado / normal"],
              ["quente", "Quente (acima de 30 °C) · + 500 ml"],
            ],
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular hidratação${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Água por dia",
          valor: `<span class="resultado-numero" id="resultado-ml">0</span>`,
          unidade: "ml",
          descricao: `<span id="resultado-litros">≈ 0,00 L</span>`,
        })}
          ${resultadoGrade({
            itens: [
              resultadoTile({
                rotulo: "Em copos",
                valor: "0",
                valorAttrs: 'id="resultado-copos" data-numero',
                unidade: '<span id="resultado-copos-texto">copos de 250 ml</span>',
              }),
              resultadoTile({ rotulo: "Base pelo peso", valor: "—", valorAttrs: 'id="resultado-base" data-numero' }),
              resultadoTile({ rotulo: "Exercício", valor: "—", valorAttrs: 'id="resultado-exercicio" data-numero' }),
              resultadoTile({ rotulo: "Clima quente", valor: "—", valorAttrs: 'id="resultado-clima" data-numero' }),
            ],
          })}`,
        nota: "Em dias quentes ou com exercício intenso, a necessidade pode aumentar. Distribua o consumo ao longo do dia e beba água sempre que sentir sede.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Estimativa de hidratação diária",
            linhas: [
              { rotulo: "Base", expressao: "Água base (ml) = peso (kg) × 35" },
              { rotulo: "Exercício", expressao: "Acréscimo = 500 ml × (minutos de exercício ÷ 60)" },
              { rotulo: "Clima quente", expressao: "Acréscimo = + 500 ml/dia" },
              { rotulo: "Total", expressao: "Água (ml) = base + exercício + clima · Copos = total ÷ 250" },
            ],
            legenda: "Referência prática para adultos saudáveis. O acréscimo de exercício segue a ordem de grandeza da reposição recomendada durante a atividade (0,5 a 0,7 L por hora); o acréscimo de clima quente é uma referência prática conservadora.",
            referencias:
              "Estimativa de 35 ml/kg citada em protocolos de hidratação e nutrição clínica. Institute of Medicine. Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate (2004). American College of Sports Medicine. Exercise and Fluid Replacement — Position Stand (2007).",
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>É uma estimativa para adultos saudáveis; os ajustes de exercício e clima são aproximações e não medem a sua transpiração real.</li>
            <li>Não considera febre, vômitos, diarreia, gestação, amamentação ou doenças que alteram o equilíbrio de líquidos. Nesses casos, siga orientação médica.</li>
            <li>Beber mais água do que o corpo elimina pode ser perigoso, embora seja raro em pessoas saudáveis. Distribua o consumo ao longo do dia.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-hidratacao.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-hidratacao.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Hidratação Diária (Água) | Nutri Calc",
      descricao:
        "Calcule quanta água beber por dia pelo peso, com ajustes opcionais para exercício e clima quente. Resultado em ml, litros e copos. Sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaHidratacao };
