/* Calculadora de IMC */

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
  campoPeso,
  campoAltura,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "O que é IMC?",
    r: "É o Índice de Massa Corporal, uma relação entre peso e altura (peso dividido pela altura ao quadrado) usada pela Organização Mundial da Saúde como triagem para classificar adultos em baixo peso, peso normal, sobrepeso e obesidade.",
  },
  {
    p: "Qual é o IMC ideal?",
    r: "Para adultos, a OMS considera peso normal a faixa de 18,5 a 24,9 kg/m². Não existe um valor único ideal: o contexto clínico, a composição corporal e outros indicadores também importam.",
  },
  {
    p: "O IMC serve para atletas e idosos?",
    r: "A interpretação muda. Atletas com muita massa muscular podem ter IMC alto sem excesso de gordura, e idosos podem ter IMC normal com baixa massa muscular. Nesses casos, outras avaliações são necessárias.",
  },
  {
    p: "Crianças e adolescentes podem usar esta calculadora?",
    r: "Não. Crianças e adolescentes são avaliados por curvas de IMC para a idade, com pontos de corte próprios. Esta calculadora foi feita para adultos.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de IMC — validação, cálculo e classificação da OMS */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      /* Frase curta exibida junto da classificação */
      var DESCRICOES = {
        "baixo-peso": "Abaixo da faixa considerada saudável pela OMS para adultos. Vale procurar orientação profissional para avaliar a causa.",
        "normal": "Dentro da faixa considerada saudável pela OMS para adultos.",
        "sobrepeso": "Acima da faixa saudável. Vale avaliar hábitos, circunferência da cintura e outros fatores de saúde.",
        "obesidade-1": "Obesidade grau I. Procure um profissional de saúde para uma avaliação completa.",
        "obesidade-2": "Obesidade grau II. Procure um profissional de saúde para uma avaliação completa.",
        "obesidade-3": "Obesidade grau III. Procure um profissional de saúde para uma avaliação completa."
      };

      /* Cores visuais (tokens CSS) de cada classificação */
      var NIVEIS = {
        "baixo-peso": "info",
        "normal": "bom",
        "sobrepeso": "atencao",
        "obesidade-1": "moderado",
        "obesidade-2": "alto",
        "obesidade-3": "critico"
      };

      var form = document.getElementById("form-imc");
      var campoPeso = document.getElementById("peso");
      var campoAltura = document.getElementById("altura");
      var resultado = document.getElementById("resultado");
      var saidaImc = document.getElementById("resultado-imc");
      var classificacao = document.getElementById("resultado-classificacao");
      var selo = document.getElementById("resultado-selo");
      var descricao = document.getElementById("resultado-descricao");
      var faixa = document.getElementById("resultado-faixa");
      var resumo = document.getElementById("resumo-resultado");
      var linhasTabela = document.querySelectorAll(".faixa-imc");

      /* Reaproveita peso e altura do perfil salvo neste navegador, se existirem */
      UI.restaurarPerfil({ peso: campoPeso, altura: campoAltura });

      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoAltura.addEventListener("input", function () { UI.limparCampo(campoAltura, "erro-altura"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();

        var primeiroInvalido = null;
        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var imc = NC.calcularIMC(peso.valor, altura.valor);
        var classe = NC.classificarIMC(imc);
        var faixaPeso = NC.faixaPesoIMC(altura.valor);

        saidaImc.textContent = UI.formatarNumero(imc, 1);
        classificacao.setAttribute("data-nivel", NIVEIS[classe.chave]);
        selo.textContent = classe.rotulo;
        descricao.textContent = DESCRICOES[classe.chave];
        faixa.textContent =
          UI.formatarNumero(faixaPeso.minimoKg, 1) + " kg e " + UI.formatarNumero(faixaPeso.maximoKg, 1) + " kg";
        resumo.textContent = "Nutri Calc — IMC\nIMC: " + saidaImc.textContent + " kg/m²\nClassificação: " + classe.rotulo +
          "\nFaixa de peso saudável para a altura: " + faixa.textContent +
          "\nEstimativa educativa; não substitui avaliação profissional.";

        /* Destaca na tabela de classificação a linha correspondente ao resultado */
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
const TRILHA = [["Home", "index.html"], ["IMC", null]];

function paginaImc() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Composição corporal",
    icone: "gauge",
    titulo: "Calculadora de IMC",
    lead: "Esta calculadora de IMC (Índice de Massa Corporal) relaciona seu peso e sua altura para indicar em qual faixa da classificação da Organização Mundial da Saúde (OMS) você se encontra. O resultado é uma triagem inicial e não substitui uma avaliação de saúde.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida (seção 11 do briefing):
        • 70 kg e 170 cm → IMC ≈ 24,2 kg/m² (peso normal)
        • Faixa de peso saudável para 1,70 m (IMC 18,5 a 24,9): 53,5 kg a 72,0 kg
      -->
      <form id="form-imc" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("gauge", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          ${campoPeso()}
          ${campoAltura()}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular IMC${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "Seu IMC",
          valor: `<span class="resultado-numero" id="resultado-imc">0</span>`,
          unidade: "kg/m²",
          lateral: resultadoLateral({
            id: "resultado-classificacao",
            rotulo: "Classificação (OMS)",
            attrs: 'data-nivel=""',
            conteudo: `<p class="mt-2"><span id="resultado-selo" class="nivel-selo"></span></p>
            <p id="resultado-descricao" class="resultado-lateral-descricao"></p>`,
          }),
        })}
          ${resultadoGrade({
            itens: resultadoTile({
              rotulo: "Faixa de peso saudável · IMC 18,5 a 24,9",
              valor: `<span id="resultado-faixa">—</span>`,
              valorAttrs: "data-numero",
            }),
          })}`,
        nota: "O IMC é uma triagem inicial: não mede gordura corporal nem substitui uma avaliação de saúde.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="tabela-imc">
          <h2 id="tabela-imc">Tabela de interpretação do IMC</h2>
          <p>Classificação da Organização Mundial da Saúde (OMS) para adultos. A linha correspondente ao seu resultado fica destacada:</p>
          ${tabelaBloco({
            rotulo: "Tabela de interpretação do IMC para adultos (OMS)",
            cabecalhos: ["IMC (kg/m²)", "Interpretação"],
            linhas: [
              { celulas: ["Menor que 18,5", "Baixo peso"], attrs: 'class="faixa-imc" data-nivel="baixo-peso"' },
              { celulas: ["18,5 a 24,9", "Peso normal"], attrs: 'class="faixa-imc" data-nivel="normal"' },
              { celulas: ["25,0 a 29,9", "Sobrepeso"], attrs: 'class="faixa-imc" data-nivel="sobrepeso"' },
              { celulas: ["30,0 a 34,9", "Obesidade grau I"], attrs: 'class="faixa-imc" data-nivel="obesidade-1"' },
              { celulas: ["35,0 a 39,9", "Obesidade grau II"], attrs: 'class="faixa-imc" data-nivel="obesidade-2"' },
              { celulas: ["40,0 ou mais", "Obesidade grau III"], attrs: 'class="faixa-imc" data-nivel="obesidade-3"' },
            ],
          })}
        </section>

        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Índice de Massa Corporal (OMS)",
            linhas: [
              { rotulo: "IMC", expressao: "IMC = peso (kg) ÷ [altura (m)]²" },
              { rotulo: "Peso saudável", expressao: "Peso = IMC (18,5 a 24,9) × [altura (m)]²" },
            ],
            legenda: "Altura convertida de centímetros para metros (÷ 100).",
            referencias:
              "Organização Mundial da Saúde (OMS). <em>Obesity: preventing and managing the global epidemic</em> (2000) e classificação de IMC para adultos.",
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>Não diferencia massa magra de gordura: atletas e pessoas muito musculosas podem ter IMC elevado sem excesso de gordura.</li>
            <li>Pode subestimar o risco em idosos, que perdem massa muscular com a idade, e não reflete a gordura abdominal.</li>
            <li>Não é indicado para crianças, adolescentes, gestantes ou lactantes, que precisam de curvas e critérios próprios.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-imc.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-imc.html",
      ativo: "ferramentas",
      titulo: "Calculadora de IMC: Índice de Massa Corporal | Nutri Calc",
      descricao:
        "Calcule seu IMC gratuitamente, veja a classificação da OMS e a faixa de peso saudável para sua altura. Sem cadastro, cálculo feito no seu navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaImc };
