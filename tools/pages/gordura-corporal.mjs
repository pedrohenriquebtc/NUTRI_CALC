/* Calculadora de Gordura Corporal (método da Marinha dos EUA) */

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
  resultadoLateral,
  resultadoGrade,
  resultadoTile,
  campoSexo,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Como medir as circunferências?",
    r: "Use fita métrica flexível, firme mas sem comprimir a pele, ao final de uma expiração normal. Pescoço: logo abaixo da laringe. Cintura: nos homens, na altura do umbigo; nas mulheres, na menor circunferência do tronco. Quadril: na maior circunferência dos glúteos. Altura: sem sapatos.",
  },
  {
    p: "Qual é a precisão do método da Marinha?",
    r: "É uma estimativa com erro de alguns pontos percentuais em relação a métodos de referência. Serve para acompanhar tendências e comparar medidas ao longo do tempo, não para diagnóstico.",
  },
  {
    p: "O que é gordura essencial?",
    r: "É a quantidade mínima de gordura necessária para funções como proteção de órgãos, absorção de vitaminas e produção de hormônios. Ficar abaixo dessa faixa pode ser prejudicial à saúde e não é uma meta recomendada.",
  },
  {
    p: "A calculadora serve para atletas e gestantes?",
    r: "Atletas muito musculosos podem ter o percentual superestimado ou subestimado, e gestantes não devem usar as categorias padrão. Nesses casos, procure avaliação profissional específica.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Gordura Corporal — validação, cálculo e classificação (ACE) */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var DESCRICOES = {
        "muito-baixo": "Abaixo da faixa essencial. Valores muito baixos podem prejudicar funções hormonais e a saúde; procure orientação profissional.",
        "essencial": "Faixa de gordura essencial: necessária para funções fisiológicas. Não é uma meta para a maioria das pessoas.",
        "atleta": "Faixa atlética, observada em atletas competitivos. Compare com sua realidade e contexto de saúde.",
        "boa-forma": "Faixa de boa forma, associada a bons níveis de aptidão física em adultos.",
        "media": "Faixa média para adultos. Converse com um profissional se quiser avaliar seus hábitos.",
        "obesidade": "Faixa de obesidade. Procure um profissional de saúde para uma avaliação completa."
      };

      var form = document.getElementById("form-gordura");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoPeso = document.getElementById("peso");
      var campoAltura = document.getElementById("altura");
      var campoPescoco = document.getElementById("pescoco");
      var campoCintura = document.getElementById("cintura");
      var campoQuadril = document.getElementById("quadril");
      var blocoQuadril = document.getElementById("campo-quadril");

      var resultado = document.getElementById("resultado");
      var saidaPercentual = document.getElementById("resultado-percentual");
      var classificacao = document.getElementById("resultado-classificacao");
      var selo = document.getElementById("resultado-selo");
      var descricao = document.getElementById("resultado-descricao");
      var saidaGordura = document.getElementById("resultado-gordura-kg");
      var saidaMagra = document.getElementById("resultado-magra-kg");
      var resumo = document.getElementById("resumo-resultado");
      var linhasTabela = document.querySelectorAll(".faixa-gordura");

      /* Reaproveita sexo, peso e altura do perfil salvo neste navegador, se existirem */
      UI.restaurarPerfil({ sexo: form, peso: campoPeso, altura: campoAltura });

      function sexoSelecionado() {
        var marcado = form.querySelector('input[name="sexo"]:checked');
        return marcado ? marcado.value : "";
      }

      /* O quadril só é necessário para o cálculo em mulheres */
      function atualizarQuadril() {
        var feminino = sexoSelecionado() === "feminino";
        blocoQuadril.hidden = !feminino;
        if (!feminino) {
          UI.limparCampo(campoQuadril, "erro-quadril");
        }
      }
      atualizarQuadril();

      Array.prototype.forEach.call(radiosSexo, function (radio) {
        radio.addEventListener("change", function () {
          UI.definirInvalidos(radiosSexo, false);
          UI.limparErro("erro-sexo");
          atualizarQuadril();
        });
      });
      [
        [campoPeso, "erro-peso"],
        [campoAltura, "erro-altura"],
        [campoPescoco, "erro-pescoco"],
        [campoCintura, "erro-cintura"],
        [campoQuadril, "erro-quadril"]
      ].forEach(function (par) {
        par[0].addEventListener("input", function () { UI.limparCampo(par[0], par[1]); });
      });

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

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        var pescoco = UI.validarCampoNumerico(campoPescoco, "erro-pescoco", {
          nome: "o pescoço", maiorQue: 0, max: 300, unidade: "cm"
        });
        if (!pescoco.ok) primeiroInvalido = primeiroInvalido || campoPescoco;

        var cintura = UI.validarCampoNumerico(campoCintura, "erro-cintura", {
          nome: "a cintura", maiorQue: 0, max: 300, unidade: "cm"
        });
        if (!cintura.ok) primeiroInvalido = primeiroInvalido || campoCintura;

        var quadrilOk = { ok: true, valor: 0 };
        if (sexo === "feminino") {
          quadrilOk = UI.validarCampoNumerico(campoQuadril, "erro-quadril", {
            nome: "o quadril", maiorQue: 0, max: 300, unidade: "cm"
          });
          if (!quadrilOk.ok) primeiroInvalido = primeiroInvalido || campoQuadril;
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        /* Coerência das medidas para o logaritmo da fórmula */
        if (sexo === "masculino" && cintura.valor <= pescoco.valor) {
          campoCintura.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-cintura", "A cintura deve ser maior que a circunferência do pescoço.");
          if (!UI.emTempoReal()) campoCintura.focus();
          return;
        }
        if (sexo === "feminino" && cintura.valor + quadrilOk.valor <= pescoco.valor) {
          campoPescoco.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-pescoco", "O pescoço deve ser menor que a soma da cintura e do quadril.");
          if (!UI.emTempoReal()) campoPescoco.focus();
          return;
        }

        var percentual = NC.estimarGorduraCorporal(sexo, altura.valor, pescoco.valor, cintura.valor, quadrilOk.valor);
        if (!isFinite(percentual) || percentual <= 0 || percentual >= 100) {
          campoCintura.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-cintura", "Confira as medidas: os valores resultam em uma estimativa fora da faixa possível.");
          if (!UI.emTempoReal()) campoCintura.focus();
          return;
        }

        var classe = NC.classificarGorduraCorporal(sexo, percentual);
        var composicao = NC.composicaoCorporal(peso.valor, percentual);

        saidaPercentual.textContent = UI.formatarNumero(percentual, 1);
        classificacao.setAttribute("data-nivel", classe.nivel);
        selo.textContent = classe.rotulo;
        descricao.textContent = DESCRICOES[classe.chave];
        saidaGordura.textContent = UI.formatarNumero(composicao.massaGordaKg, 1);
        saidaMagra.textContent = UI.formatarNumero(composicao.massaMagraKg, 1);
        resumo.textContent = "Nutri Calc — Gordura corporal\nGordura corporal: " + saidaPercentual.textContent + "%\nCategoria (ACE): " +
          classe.rotulo + "\nMassa gorda: " + saidaGordura.textContent + " kg · Massa magra: " + saidaMagra.textContent +
          " kg\nEstimativa educativa; não substitui avaliação profissional.";

        /* Destaca a faixa correspondente na tabela da ACE (abaixo do essencial não destaca nenhuma) */
        Array.prototype.forEach.call(linhasTabela, function (linha) {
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
const TRILHA = [["Home", "index.html"], ["Gordura corporal", null]];

function paginaGorduraCorporal() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Composição corporal",
    icone: "percent",
    titulo: "Calculadora de Gordura Corporal",
    lead: "Esta calculadora estima o percentual de gordura corporal pelo método de circunferências da Marinha dos Estados Unidos (Hodgdon &amp; Beckett, 1984). Informe sexo, peso, altura e as circunferências de pescoço, cintura e — no caso de mulheres — quadril.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Homem, 175 cm, pescoço 38 cm, cintura 90 cm, peso 80 kg → ~20,7% de gordura (faixa média)
        • Mulher, 165 cm, pescoço 32 cm, cintura 74 cm, quadril 98 cm, peso 60 kg → ~28,4% de gordura (faixa média)
      -->
      <form id="form-gordura" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("percent", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos exibidos são obrigatórios. Os dados ficam somente no seu navegador.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoNumerico({ id: "peso", rotulo: "Peso", unidade: "kg", nome: "o peso", nomeAcessivel: "peso", placeholder: "80", passo: "0.1", classe: "sm:col-span-3", conversao: "peso", slider: { min: 30, max: 250, step: 0.5 } })}
          ${campoNumerico({ id: "altura", rotulo: "Altura", unidade: "cm", nome: "a altura", nomeAcessivel: "altura", placeholder: "175", passo: "1", inputmode: "numeric", classe: "sm:col-span-3", conversao: "altura", slider: { min: 120, max: 230, step: 1 } })}
          ${campoNumerico({ id: "pescoco", rotulo: "Pescoço", unidade: "cm", nome: "o pescoço", nomeAcessivel: "pescoço", placeholder: "38", passo: "0.1", classe: "sm:col-span-2", conversao: "comprimento", slider: { min: 25, max: 70, step: 0.5 } })}
          ${campoNumerico({ id: "cintura", rotulo: "Cintura", unidade: "cm", nome: "a cintura", nomeAcessivel: "cintura", placeholder: "90", passo: "0.1", classe: "sm:col-span-2", conversao: "comprimento", slider: { min: 40, max: 200, step: 0.5 } })}
          <div id="campo-quadril" class="sm:col-span-2" hidden>
            ${campoNumerico({ id: "quadril", rotulo: "Quadril", unidade: "cm", nome: "o quadril", nomeAcessivel: "quadril", placeholder: "100", passo: "0.1", classe: "", conversao: "comprimento", slider: { min: 50, max: 220, step: 0.5 } })}
          </div>
        </div>
        <p class="form-hint mt-5">Meça com fita métrica firme, sem comprimir a pele, ao final de uma expiração normal. Pescoço: logo abaixo da laringe. Cintura: na altura do umbigo (homens) ou na menor circunferência do tronco (mulheres). Quadril: na maior circunferência dos glúteos.</p>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular gordura corporal${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Gordura corporal",
          valor: `<span class="resultado-numero" id="resultado-percentual">0</span>`,
          unidade: "%",
          lateral: resultadoLateral({
            id: "resultado-classificacao",
            rotulo: "Categoria (ACE)",
            attrs: 'data-nivel=""',
            conteudo: `<p class="mt-2"><span id="resultado-selo" class="nivel-selo"></span></p>
            <p id="resultado-descricao" class="resultado-lateral-descricao"></p>`,
          }),
        })}
          ${resultadoGrade({
            itens: [
              resultadoTile({ rotulo: "Massa gorda", valor: "0", valorAttrs: 'id="resultado-gordura-kg" data-numero', unidade: "kg" }),
              resultadoTile({ rotulo: "Massa magra", valor: "0", valorAttrs: 'id="resultado-magra-kg" data-numero', unidade: "kg" }),
            ],
          })}`,
        nota: "Estimativa pelo método de circunferências, com erro de alguns pontos percentuais. Não é diagnóstico nem substitui avaliação de composição corporal.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Método de circunferências da Marinha dos EUA",
            linhas: [
              { rotulo: "Homens", expressao: "D = 1,0324 − 0,19077·log10(cintura − pescoço) + 0,15456·log10(altura)" },
              { rotulo: "Mulheres", expressao: "D = 1,29579 − 0,35004·log10(cintura + quadril − pescoço) + 0,22100·log10(altura)" },
              { rotulo: "Percentual", expressao: "%GC = 495 ÷ D − 450" },
            ],
            legenda: "D = densidade corporal estimada · %GC = percentual de gordura corporal · circunferências e altura em cm · log10 = logaritmo na base 10.",
            referencias:
              "Hodgdon JA, Beckett MB. Prediction of Percent Body Fat for U.S. Navy Men/Women from Body Circumferences and Height. Naval Health Research Center, 1984. Categorias: American Council on Exercise (ACE Personal Trainer Manual, 5. ed., 2014).",
          })}
          <p>Categorias de referência da ACE:</p>
          ${tabelaBloco({
            rotulo: "Categorias de gordura corporal da ACE",
            cabecalhos: ["Categoria", "Homens", "Mulheres"],
            linhas: [
              { celulas: ["Gordura essencial", "2% a 5%", "10% a 13%"], attrs: 'class="faixa-gordura" data-nivel="essencial"' },
              { celulas: ["Atletas", "6% a 13%", "14% a 20%"], attrs: 'class="faixa-gordura" data-nivel="atleta"' },
              { celulas: ["Boa forma (fitness)", "14% a 17%", "21% a 24%"], attrs: 'class="faixa-gordura" data-nivel="boa-forma"' },
              { celulas: ["Média (average)", "18% a 24%", "25% a 31%"], attrs: 'class="faixa-gordura" data-nivel="media"' },
              { celulas: ["Obesidade", "25% ou mais", "32% ou mais"], attrs: 'class="faixa-gordura" data-nivel="obesidade"' },
            ],
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>O método foi desenvolvido para militares adultos e tem erro de alguns pontos percentuais. Medidas mal feitas alteram bastante o resultado.</li>
            <li>Não diferencia distribuição regional de gordura e pode ser menos preciso em pessoas muito musculosas, muito magras ou com obesidade importante.</li>
            <li>As categorias da ACE são referências populacionais, não metas de saúde individual. Atletas e gestantes precisam de avaliação específica.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-gordura-corporal.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-gordura-corporal.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Gordura Corporal | Nutri Calc",
      descricao:
        "Estime seu percentual de gordura corporal pelo método de circunferências da Marinha dos EUA e veja a categoria da ACE. Gratuito e sem cadastro.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaGorduraCorporal };
