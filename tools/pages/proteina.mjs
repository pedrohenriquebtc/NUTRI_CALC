/* Calculadora de Proteína Diária */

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
  resultadoSecao,
  resultadoHeroi,
  resultadoGrade,
  resultadoTile,
  resultadoAlerta,
  tabelaBloco,
  acoesResultado,
  campoSelect,
  campoNumerico,
  icone,
} from "../lib.mjs";

const OPCOES_PERFIL = Object.entries(NC.PERFIS_PROTEINA).map(([chave, p]) => [chave, p.rotulo]);

const FAQ = [
  {
    p: "Quantas gramas de proteína devo comer por dia?",
    r: "Depende do peso e do contexto. O RDA para adultos saudáveis é 0,8 g/kg/dia; adultos fisicamente ativos costumam precisar de 1,4 a 2,0 g/kg, e quem busca ganho de massa pode se beneficiar de cerca de 1,6 g/kg ou mais.",
  },
  {
    p: "A faixa de 1,6–2,4 g/kg para emagrecimento é uma recomendação oficial?",
    r: "Não é literal de uma única diretriz. É uma síntese prática que combina o ponto de platô de cerca de 1,6 g/kg para ganho de massa (Morton et al., 2018) com estudos em déficit calórico (Longland et al., 2016). Individualize com um nutricionista.",
  },
  {
    p: "Mais proteína significa mais músculo?",
    r: "Não sozinha. O ganho de massa depende principalmente do treino de força e das calorias totais. Acima de cerca de 1,6 g/kg/dia, os ganhos adicionais tendem a ser pequenos para a maioria dos adultos.",
  },
  {
    p: "Quem tem doença renal pode usar a calculadora?",
    r: "Pessoas com doença renal crônica podem precisar de restrição ou ajuste de proteína conforme o estágio e o tratamento. Não use esta calculadora para definir a ingestão nesses casos: siga a orientação da sua equipe de saúde.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Proteína Diária — validação e cálculo por perfil */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-proteina");
      var campoPeso = document.getElementById("peso");
      var campoPerfil = document.getElementById("perfil");

      var resultado = document.getElementById("resultado");
      var saidaMin = document.getElementById("resultado-proteina-min");
      var saidaMax = document.getElementById("resultado-proteina-max");
      var separador = document.getElementById("resultado-separador");
      var saidaPorKg = document.getElementById("resultado-por-kg");
      var saidaRefeicao = document.getElementById("resultado-por-refeicao");
      var saidaPerfil = document.getElementById("resultado-perfil");
      var resumo = document.getElementById("resumo-resultado");
      var linhasTabela = document.querySelectorAll(".faixa-proteina");

      /* Reaproveita o peso do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ peso: campoPeso });

      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoPerfil.addEventListener("change", function () { UI.limparCampo(campoPerfil, "erro-perfil"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var primeiroInvalido = null;

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var perfil = campoPerfil.value;
        if (perfil === "" || !Object.prototype.hasOwnProperty.call(NC.PERFIS_PROTEINA, perfil)) {
          campoPerfil.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-perfil", "Selecione o perfil.");
          primeiroInvalido = primeiroInvalido || campoPerfil;
        } else {
          campoPerfil.removeAttribute("aria-invalid");
          UI.limparErro("erro-perfil");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var faixa = NC.calcularProteinaDiaria(peso.valor, perfil);
        var infoPerfil = NC.PERFIS_PROTEINA[perfil];
        var unico = faixa.minimoPorKg === faixa.maximoPorKg;

        if (unico) {
          saidaMin.textContent = UI.formatarNumero(Math.round(faixa.minimoG));
          saidaMax.textContent = "";
          saidaMax.hidden = true;
          separador.hidden = true;
          saidaPorKg.textContent = UI.formatarNumero(faixa.minimoPorKg, 1) + " g/kg";
          saidaRefeicao.textContent = "≈ " + UI.formatarNumero(Math.round(faixa.porRefeicaoMinG)) + " g";
        } else {
          saidaMin.textContent = UI.formatarNumero(Math.round(faixa.minimoG));
          saidaMax.textContent = UI.formatarNumero(Math.round(faixa.maximoG));
          saidaMax.hidden = false;
          separador.hidden = false;
          saidaPorKg.textContent =
            UI.formatarNumero(faixa.minimoPorKg, 1) + " a " + UI.formatarNumero(faixa.maximoPorKg, 1) + " g/kg";
          saidaRefeicao.textContent =
            "≈ " + UI.formatarNumero(Math.round(faixa.porRefeicaoMinG)) + " a " + UI.formatarNumero(Math.round(faixa.porRefeicaoMaxG)) + " g";
        }

        saidaPerfil.textContent = "Perfil: " + infoPerfil.rotulo + " · " +
          (unico
            ? UI.formatarNumero(faixa.minimoPorKg, 1) + " g/kg"
            : UI.formatarNumero(faixa.minimoPorKg, 1) + " a " + UI.formatarNumero(faixa.maximoPorKg, 1) + " g/kg") +
          " de peso por dia";
        resumo.textContent = [
          "Nutri Calc — Proteína diária",
          "Faixa diária: " + (unico ? saidaMin.textContent : saidaMin.textContent + " a " + saidaMax.textContent) + " g/dia",
          saidaPerfil.textContent,
          "Por refeição (3 refeições): " + saidaRefeicao.textContent,
          "Estimativa educativa; não substitui avaliação profissional."
        ].join("\n");

        Array.prototype.forEach.call(linhasTabela, function (linha) {
          if (linha.getAttribute("data-perfil") === perfil) {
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
const TRILHA = [["Home", "index.html"], ["Proteína", null]];

function paginaProteina() {
  const linhasPerfis = Object.entries(NC.PERFIS_PROTEINA).map(([chave, p]) => ({
    celulas: [
      p.rotulo,
      p.minimoPorKg === p.maximoPorKg
        ? p.minimoPorKg.toFixed(1).replace(".", ",")
        : p.minimoPorKg.toFixed(1).replace(".", ",") + " a " + p.maximoPorKg.toFixed(1).replace(".", ","),
      {
        saudavel: "RDA — Institute of Medicine (2005)",
        idoso: "PROT-AGE (Bauer et al., 2013)",
        ativo: "ISSN Position Stand (Jäger et al., 2017)",
        hipertrofia: "Morton et al. (2018)",
        emagrecimento: "Síntese prática — Morton (2018) e Longland (2016)",
      }[chave],
    ],
    attrs: `class="faixa-proteina" data-perfil="${chave}"`,
  }));

  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Nutrientes",
    icone: "egg",
    titulo: "Calculadora de Proteína Diária",
    lead: "Esta calculadora estima uma faixa de proteína por dia, em gramas, a partir do seu peso e do seu perfil — do adulto saudável ao atleta em ganho de massa. As faixas vêm de referências como a RDA, a ISSN e o PROT-AGE e servem como orientação inicial.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • 70 kg, adulto saudável (RDA 0,8 g/kg) → 56 g/dia
        • 70 kg, adulto fisicamente ativo (1,4 a 2,0 g/kg) → 98 a 140 g/dia; por refeição (3x) ≈ 33 a 47 g
        • 80 kg, ganho de massa (1,6 a 2,2 g/kg) → 128 a 176 g/dia
      -->
      <form id="form-proteina" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("egg", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoNumerico({ id: "peso", rotulo: "Peso", unidade: "kg", nome: "o peso", nomeAcessivel: "peso", placeholder: "70", passo: "0.1", classe: "sm:col-span-2", conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } })}
          ${campoSelect({ id: "perfil", rotulo: "Perfil", classe: "sm:col-span-4", placeholder: "Selecione o perfil", opcoes: OPCOES_PERFIL, dica: "Escolha o perfil que mais se aproxima da sua rotina e do seu objetivo." })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular proteína diária${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        titulo: "Proteína por dia",
        conteudo: `${resultadoHeroi({
          rotulo: "Faixa diária",
          valor: [
            `<span class="resultado-numero" id="resultado-proteina-min">0</span>`,
            `<span id="resultado-separador" class="text-2xl font-bold text-muted" hidden>a</span>`,
            `<span class="resultado-numero" id="resultado-proteina-max" hidden>0</span>`,
          ].join("\\n              "),
          unidade: "g/dia",
          descricao: `<span id="resultado-perfil"></span>`,
        })}\n        ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "Por quilo de peso", valor: "—", valorAttrs: 'id="resultado-por-kg" data-numero', unidade: "g" }),
            resultadoTile({ rotulo: "Por refeição · 3 refeições", valor: "—", valorAttrs: 'id="resultado-por-refeicao" data-numero', unidade: "g" }),
          ],
        })}`,
        nota: "A divisão em 3 refeições é apenas uma referência; distribua a proteína ao longo do dia conforme a sua rotina e o seu paladar.",
        acoes: acoesResultado({
          extras: `<button type="button" id="btn-salvar-metas" class="btn btn-primary">Salvar metas neste navegador</button>`,
          statusId: "status-metas",
        }),
        notaApos: '"Salvar metas" guarda os valores no armazenamento local deste navegador, mesmo depois de fechar a página. Nada é enviado a servidores.',
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Faixa diária de proteína",
            linhas: [
              { rotulo: "Proteína", expressao: "Proteína (g/dia) = peso (kg) × g/kg do perfil" },
              { rotulo: "Por refeição", expressao: "Por refeição ≈ proteína diária ÷ 3" },
            ],
            legenda: "A faixa em g/kg varia conforme o perfil; a divisão em 3 refeições é uma referência prática de distribuição.",
            referencias:
              "Institute of Medicine. Dietary Reference Intakes (2005) — RDA de 0,8 g/kg. Jäger R, et al. ISSN Position Stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20. Morton RW, et al. Br J Sports Med. 2018;52(6):376–384. Longland TM, et al. Am J Clin Nutr. 2016;103(3):738–746. Bauer J, et al. PROT-AGE. J Am Med Dir Assoc. 2013;14(8):542–559.",
          })}
          <p>Faixas por perfil e referências principais:</p>
          ${tabelaBloco({
            rotulo: "Faixas de proteína por perfil e referências",
            cabecalhos: ["Perfil", "g/kg/dia", "Referência"],
            linhas: linhasPerfis,
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>As faixas são referências populacionais. A faixa de emagrecimento (1,6 a 2,4 g/kg) é uma síntese prática de estudos, não uma diretriz oficial.</li>
            <li>A proteína total precisa caber nas calorias e no padrão alimentar; em excesso, pode deslocar outros nutrientes.</li>
            <li>Pessoas com doença renal crônica, gestantes, lactantes e atletas de alto rendimento precisam de orientação individualizada.</li>
            <li>Acima de cerca de 1,6 g/kg/dia, os ganhos adicionais de massa muscular tendem a ser pequenos para a maioria dos adultos; o treino de força e as calorias totais são determinantes.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-proteina.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-proteina.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Proteína Diária | Nutri Calc",
      descricao:
        "Calcule sua faixa diária de proteína em gramas conforme o peso e o perfil de atividade, com referências como RDA, ISSN e PROT-AGE. Sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaProteina };
