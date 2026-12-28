/* Calculadora de Relação Cintura-Quadril (RCQ) */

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
  campoSexo,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Como calcular a RCQ?",
    r: "Divida a medida da cintura pela medida do quadril, nas mesmas unidades. Exemplo: cintura de 81 cm e quadril de 96 cm → 81 ÷ 96 = 0,84.",
  },
  {
    p: "Qual é o ponto de corte da OMS?",
    r: "A OMS (2008) considera risco substancialmente aumentado de complicações metabólicas a partir de RCQ ≥ 0,90 em homens e ≥ 0,85 em mulheres. Abaixo disso, a OMS não define uma categoria de risco.",
  },
  {
    p: "Onde medir a cintura e o quadril?",
    r: "Cintura: ponto médio entre a borda inferior das costelas e o topo do osso do quadril. Quadril: maior circunferência dos glúteos. Use fita firme, sem comprimir a pele, ao final de uma expiração natural.",
  },
  {
    p: "RCQ acima do corte significa que tenho uma doença?",
    r: "Não. É um indicador de distribuição de gordura e de risco, não um diagnóstico. Procure um profissional de saúde para interpretar o resultado junto com IMC, circunferência da cintura, pressão arterial e exames.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de RCQ — validação, cálculo e ponto de corte da OMS */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var DESCRICOES = {
        "abaixo": "Seu valor fica abaixo do ponto de corte da OMS (0,90 para homens e 0,85 para mulheres). A OMS não classifica essa faixa como baixo risco; interprete junto com IMC, cintura e outros indicadores de saúde.",
        "acima": "Valor igual ou acima do ponto de corte da OMS (0,90 para homens e 0,85 para mulheres), associado a risco substancialmente aumentado de complicações metabólicas. Procure orientação profissional para uma avaliação completa."
      };

      var form = document.getElementById("form-rcq");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoCintura = document.getElementById("cintura");
      var campoQuadril = document.getElementById("quadril");
      var resultado = document.getElementById("resultado");
      var saidaRcq = document.getElementById("resultado-rcq");
      var classificacao = document.getElementById("resultado-classificacao");
      var selo = document.getElementById("resultado-selo");
      var descricao = document.getElementById("resultado-descricao");
      var saidaCintura = document.getElementById("resultado-cintura");
      var saidaQuadril = document.getElementById("resultado-quadril");
      var saidaCorte = document.getElementById("resultado-corte");
      var resumo = document.getElementById("resumo-resultado");

      /* Reaproveita o sexo do perfil salvo neste navegador, se existir */
      UI.restaurarPerfil({ sexo: form });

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
      campoCintura.addEventListener("input", function () { UI.limparCampo(campoCintura, "erro-cintura"); });
      campoQuadril.addEventListener("input", function () { UI.limparCampo(campoQuadril, "erro-quadril"); });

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

        var cintura = UI.validarCampoNumerico(campoCintura, "erro-cintura", {
          nome: "a cintura", maiorQue: 0, max: 300, unidade: "cm"
        });
        if (!cintura.ok) primeiroInvalido = primeiroInvalido || campoCintura;

        var quadril = UI.validarCampoNumerico(campoQuadril, "erro-quadril", {
          nome: "o quadril", maiorQue: 0, max: 300, unidade: "cm"
        });
        if (!quadril.ok) primeiroInvalido = primeiroInvalido || campoQuadril;

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var rcq = NC.calcularRelacaoCinturaQuadril(cintura.valor, quadril.valor);
        var classe = NC.classificarRCQ(sexo, rcq);

        saidaRcq.textContent = UI.formatarNumero(rcq, 2);
        classificacao.setAttribute("data-nivel", classe.nivel);
        selo.textContent = classe.rotulo;
        descricao.textContent = DESCRICOES[classe.chave];
        saidaCintura.textContent = UI.formatarNumero(cintura.valor, 1) + " cm";
        saidaQuadril.textContent = UI.formatarNumero(quadril.valor, 1) + " cm";
        saidaCorte.textContent = sexo === "masculino" ? "0,90" : "0,85";
        resumo.textContent = "Nutri Calc — Relação cintura-quadril (RCQ)\nRCQ: " + saidaRcq.textContent + "\nPonto de corte da OMS para o sexo: " +
          saidaCorte.textContent + "\nResultado: " + classe.rotulo + "\nCintura: " + saidaCintura.textContent + " · Quadril: " +
          saidaQuadril.textContent + "\nEstimativa educativa; não substitui avaliação profissional.";

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Cintura-quadril", null]];

function paginaRcq() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Composição corporal",
    icone: "personStanding",
    titulo: "Calculadora de Relação Cintura-Quadril (RCQ)",
    lead: "A relação cintura-quadril (RCQ) divide a circunferência da cintura pela do quadril e ajuda a avaliar como a gordura está distribuída. A Organização Mundial da Saúde (OMS) usa um ponto de corte por sexo para sinalizar risco substancialmente aumentado de complicações metabólicas.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Homem, cintura 81 cm, quadril 96 cm → RCQ 0,84 (abaixo do corte 0,90)
        • Mulher, cintura 82 cm, quadril 94 cm → RCQ 0,87 (acima do corte 0,85)
      -->
      <form id="form-rcq" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("personStanding", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoNumerico({ id: "cintura", rotulo: "Cintura", unidade: "cm", nome: "a cintura", nomeAcessivel: "cintura", placeholder: "81", passo: "0.1", classe: "sm:col-span-3", conversao: "comprimento", slider: { min: 40, max: 200, step: 0.5 } })}
          ${campoNumerico({ id: "quadril", rotulo: "Quadril", unidade: "cm", nome: "o quadril", nomeAcessivel: "quadril", placeholder: "96", passo: "0.1", classe: "sm:col-span-3", conversao: "comprimento", slider: { min: 50, max: 220, step: 0.5 } })}
        </div>
        <p class="form-hint mt-5">Meça a cintura no ponto médio entre a última costela e o topo do osso do quadril; o quadril, na maior circunferência dos glúteos. Use fita firme, sem comprimir a pele.</p>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular RCQ${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Sua RCQ",
          valor: `<span class="resultado-numero" id="resultado-rcq">0</span>`,
          unidade: "",
          lateral: resultadoLateral({
            id: "resultado-classificacao",
            rotulo: "Ponto de corte da OMS",
            attrs: 'data-nivel=""',
            conteudo: `<p class="mt-2"><span id="resultado-selo" class="nivel-selo"></span></p>
            <p id="resultado-descricao" class="resultado-lateral-descricao"></p>`,
          }),
        })}\n        ${resultadoGrade({
          itens: [
            resultadoTile({ rotulo: "Cintura", valor: "—", valorAttrs: 'id="resultado-cintura" data-numero' }),
            resultadoTile({ rotulo: "Quadril", valor: "—", valorAttrs: 'id="resultado-quadril" data-numero' }),
            resultadoTile({ rotulo: "Ponto de corte (OMS)", valor: "—", valorAttrs: 'id="resultado-corte" data-numero' }),
          ],
        })}`,
        nota: "Estimativa educativa; não substitui avaliação profissional.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Relação cintura-quadril (RCQ)",
            linhas: [{ rotulo: "RCQ", expressao: "RCQ = cintura (cm) ÷ quadril (cm)" }],
            legenda: "As duas circunferências devem estar na mesma unidade. O resultado é adimensional.",
            referencias:
              "World Health Organization. <em>Waist Circumference and Waist–Hip Ratio: Report of a WHO Expert Consultation</em> (Genebra, 2008; publicado em 2011), Tabela A1, p. 27.",
          })}
          <p>Pontos de corte da OMS para adultos:</p>
          ${tabelaBloco({
            rotulo: "Pontos de corte da OMS para adultos",
            cabecalhos: ["Sexo", "Abaixo do corte", "Corte ou acima"],
            linhas: [
              { celulas: ["Homens", "Menor que 0,90", "0,90 ou mais · risco substancialmente aumentado"] },
              { celulas: ["Mulheres", "Menor que 0,85", "0,85 ou mais · risco substancialmente aumentado"] },
            ],
          })}
          <p class="referencias">A OMS define um único limiar por sexo. Valores abaixo do corte não recebem classificação de risco; faixas de "baixo, moderado e alto" para RCQ são adaptações de calculadoras, não categorias oficiais da OMS.</p>
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>A OMS define apenas um ponto de corte por sexo; não existem faixas oficiais de baixo, moderado e alto risco para RCQ.</li>
            <li>Depende de medidas corretas e não distingue gordura visceral de subcutânea nem massa muscular.</li>
            <li>Deve ser interpretada junto com IMC, circunferência da cintura, pressão arterial e exames laboratoriais.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-relacao-cintura-quadril.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-relacao-cintura-quadril.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Relação Cintura-Quadril (RCQ) | Nutri Calc",
      descricao:
        "Calcule a relação cintura-quadril e veja o ponto de corte da OMS para risco metabólico em homens e mulheres. Gratuito, sem cadastro e no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaRcq };
