/* Calculadora de Metabolismo (TMB e TDEE) */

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
  acoesResultado,
  resultadoSecao,
  resultadoHeroi,
  resultadoGrade,
  resultadoTile,
  campoSexo,
  campoSelect,
  campoAtividade,
  campoPeso,
  campoAltura,
  campoIdade,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "O que é TMB?",
    r: "TMB é a Taxa Metabólica Basal: a energia que o corpo gasta em repouso para manter funções vitais como respiração, circulação, controle da temperatura e funcionamento dos órgãos. É o maior componente do gasto energético diário da maioria das pessoas.",
  },
  {
    p: "Qual é a diferença entre TMB e TDEE?",
    r: "A TMB considera apenas o gasto em repouso. O TDEE (Gasto Energético Diário Total) multiplica a TMB pelo nível de atividade física e representa uma estimativa das calorias gastas ao longo de um dia inteiro, incluindo trabalho, deslocamentos e exercícios.",
  },
  {
    p: "Qual fórmula a calculadora usa?",
    r: "Você pode escolher entre a equação de Mifflin-St Jeor (recomendada) e a Harris-Benedict revisada para estimar a TMB; o TDEE multiplica a TMB pelos fatores de atividade de 1,2 a 1,9. Todos os cálculos são feitos no seu navegador, sem enviar dados a servidores.",
  },
  {
    p: "O resultado é exato?",
    r: "Não. Trata-se de uma estimativa baseada em médias da população. O gasto real varia com composição corporal, genética, sono, hormônios e rotina. Use o valor como referência inicial e não como prescrição.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Metabolismo — validação, cálculo e persistência */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-metabolismo");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoIdade = document.getElementById("idade");
      var campoPeso = document.getElementById("peso");
      var campoAltura = document.getElementById("altura");
      var campoAtividade = document.getElementById("atividade");
      var campoFormula = document.getElementById("formula");
      var NOMES_FORMULA = { mifflin: "Mifflin-St Jeor (1990)", harris: "Harris-Benedict revisada (1984)" };
      var resultado = document.getElementById("resultado");
      var saidaTmb = document.getElementById("resultado-tmb");
      var saidaTdee = document.getElementById("resultado-tdee");
      var btnUsar = document.getElementById("btn-usar-macros");
      var resumo = document.getElementById("resumo-resultado");
      var ultimoCalculo = null;

      /* Reaproveita os valores do simulador do hero (sessionStorage temporário, lido e apagado) */
      var veioDoSimulador = (function restaurarSimulador() {
        var texto = null;
        try {
          texto = sessionStorage.getItem("sim_perfil");
          sessionStorage.removeItem("sim_perfil");
        } catch (erro) {
          return false;
        }
        if (!texto) return false;
        var dados;
        try { dados = JSON.parse(texto); } catch (erro) { return false; }
        if (!dados || typeof dados !== "object") return false;
        if (dados.sexo === "masculino" || dados.sexo === "feminino") {
          var radio = form.querySelector('input[name="sexo"][value="' + dados.sexo + '"]');
          if (radio) radio.checked = true;
        }
        var idade = Number(dados.idade);
        if (isFinite(idade) && Math.floor(idade) === idade && idade >= 0 && idade <= 120) campoIdade.value = String(idade);
        var peso = Number(dados.peso);
        if (isFinite(peso) && peso > 0 && peso <= 400) campoPeso.value = String(peso);
        var altura = Number(dados.altura);
        if (isFinite(altura) && Math.floor(altura) === altura && altura > 0 && altura <= 250) campoAltura.value = String(altura);
        /* O simulador usa o fator de atividade leve */
        campoAtividade.value = "leve";
        return true;
      })();

      /* Sem valores do simulador, reaproveita o último perfil salvo neste navegador */
      if (!veioDoSimulador) {
        UI.restaurarPerfil({
          sexo: form,
          idade: campoIdade,
          peso: campoPeso,
          altura: campoAltura,
          atividade: campoAtividade
        });
      }

      /* Devolve "masculino", "feminino" ou "" quando nada foi marcado */
      function sexoSelecionado() {
        var marcado = form.querySelector('input[name="sexo"]:checked');
        return marcado ? marcado.value : "";
      }

      /* Valida todos os campos e foca o primeiro inválido; retorna null se houver erro */
      function validarFormulario() {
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

        /* Sem mínimo: qualquer idade inteira entre 0 e 120 anos é aceita */
        var idade = UI.validarCampoNumerico(campoIdade, "erro-idade", {
          nome: "a idade", min: 0, max: 120, unidade: "anos", inteiro: true
        });
        if (!idade.ok) primeiroInvalido = primeiroInvalido || campoIdade;

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        if (campoAtividade.value === "") {
          campoAtividade.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-atividade", "Selecione o nível de atividade.");
          primeiroInvalido = primeiroInvalido || campoAtividade;
        } else {
          campoAtividade.removeAttribute("aria-invalid");
          UI.limparErro("erro-atividade");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return null;
        }

        return {
          sexo: sexo,
          idade: idade.valor,
          peso: peso.valor,
          altura: altura.valor,
          atividade: campoAtividade.value,
          formula: campoFormula && NOMES_FORMULA[campoFormula.value] ? campoFormula.value : "mifflin"
        };
      }

      /* Limpa o erro do campo assim que a pessoa começa a corrigi-lo */
      Array.prototype.forEach.call(radiosSexo, function (radio) {
        radio.addEventListener("change", function () {
          UI.definirInvalidos(radiosSexo, false);
          UI.limparErro("erro-sexo");
        });
      });
      campoIdade.addEventListener("input", function () { UI.limparCampo(campoIdade, "erro-idade"); });
      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoAltura.addEventListener("input", function () { UI.limparCampo(campoAltura, "erro-altura"); });
      campoAtividade.addEventListener("change", function () { UI.limparCampo(campoAtividade, "erro-atividade"); });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var dados = validarFormulario();
        if (!dados) return;

        var tmb = dados.formula === "harris"
          ? NC.calcularTMBHarrisBenedict(dados.sexo, dados.peso, dados.altura, dados.idade)
          : NC.calcularTMB(dados.sexo, dados.peso, dados.altura, dados.idade);
        var tdee = NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE[dados.atividade]);

        saidaTmb.textContent = UI.formatarNumero(Math.round(tmb));
        saidaTdee.textContent = UI.formatarNumero(Math.round(tdee));
        resumo.textContent = "Nutri Calc — Metabolismo\nFórmula: " + NOMES_FORMULA[dados.formula] + "\nTMB: " + saidaTmb.textContent +
          " kcal/dia\nTDEE: " + saidaTdee.textContent + " kcal/dia (" + campoAtividade.options[campoAtividade.selectedIndex].text +
          ")\nEstimativa educativa; não substitui avaliação profissional.";

        /* Guarda os valores já arredondados (inteiros) para a próxima página */
        ultimoCalculo = {
          sexo: dados.sexo,
          idade: dados.idade,
          peso: dados.peso,
          altura: dados.altura,
          atividade: dados.atividade,
          tmb: Math.round(tmb),
          tdee: Math.round(tdee)
        };

        UI.revelarResultado(resultado);
      });

      /* Salva TMB, TDEE e o perfil (localStorage) e abre a calculadora de macros */
      btnUsar.addEventListener("click", function () {
        if (!ultimoCalculo) return;
        UI.salvar("tmb", ultimoCalculo.tmb);
        UI.salvar("tdee", ultimoCalculo.tdee);
        UI.salvarJSON("perfil", {
          sexo: ultimoCalculo.sexo,
          idade: ultimoCalculo.idade,
          peso: ultimoCalculo.peso,
          altura: ultimoCalculo.altura,
          atividade: ultimoCalculo.atividade
        });
        window.location.href = "calculadora-macros.html";
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Metabolismo", null]];

function paginaMetabolismo() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Energia",
    icone: "flame",
    titulo: "Calculadora de Metabolismo (TMB e TDEE)",
    lead: "Esta calculadora estima sua Taxa Metabólica Basal (TMB) e seu Gasto Energético Diário Total (TDEE) a partir de sexo, idade, peso, altura e nível de atividade física. Escolha a fórmula de TMB (Mifflin-St Jeor ou Harris-Benedict revisada) e o cálculo é feito inteiramente no seu navegador.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida (seção 11 do briefing):
        • Homem, 30 anos, 80 kg, 175 cm → TMB ≈ 1.749 kcal/dia
        • Mulher, 30 anos, 60 kg, 165 cm → TMB ≈ 1.320 kcal/dia (Mifflin-St Jeor: 1.320,25)
        • TDEE = TMB × fator de atividade (ex.: sedentário 1,2 → 1.749 × 1,2 ≈ 2.099 kcal/dia)
      -->
      <form id="form-metabolismo" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("flame", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoIdade("sm:col-span-2")}
          ${campoPeso("sm:col-span-2")}
          ${campoAltura("sm:col-span-2")}
          ${campoSelect({
            id: "formula",
            rotulo: "Fórmula da TMB",
            classe: "sm:col-span-6 sm:max-w-sm",
            placeholder: null,
            opcoes: [
              ["mifflin", "Mifflin-St Jeor (recomendada)"],
              ["harris", "Harris-Benedict revisada (1984)"],
            ],
          })}
          ${campoAtividade()}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular TMB e TDEE${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        conteudo: `${resultadoHeroi({
          rotulo: "TMB · Taxa Metabólica Basal",
          valor: `<span class="resultado-numero" id="resultado-tmb">0</span>`,
          unidade: "kcal/dia",
        })}
          ${resultadoGrade({
            itens: resultadoTile({
              rotulo: "TDEE · Gasto Energético Diário Total",
              valor: "0",
              valorAttrs: 'id="resultado-tdee" data-numero',
              unidade: "kcal/dia",
            }),
          })}`,
        nota: "A TMB é a energia que seu corpo consome em repouso para manter funções vitais como respiração, circulação e temperatura. O TDEE é a TMB multiplicada pelo seu nível de atividade — na prática, uma estimativa das calorias que você gasta por dia.",
        acoes: acoesResultado({
          extras: `<button type="button" id="btn-usar-macros" class="btn btn-primary">Usar estes valores na Calculadora de Macros${icone("arrowRight", "icone-seta h-5 w-5")}</button>`,
        }),
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Equações de TMB (escolha a fórmula no formulário)",
            linhas: [
              { rotulo: "Mifflin-St Jeor · homens", expressao: "TMB = (10 × peso) + (6,25 × altura) − (5 × idade) + 5" },
              { rotulo: "Mifflin-St Jeor · mulheres", expressao: "TMB = (10 × peso) + (6,25 × altura) − (5 × idade) − 161" },
              { rotulo: "Harris-Benedict revisada · homens", expressao: "TMB = 88,362 + (13,397 × peso) + (4,799 × altura) − (5,677 × idade)" },
              { rotulo: "Harris-Benedict revisada · mulheres", expressao: "TMB = 447,593 + (9,247 × peso) + (3,098 × altura) − (4,330 × idade)" },
              { rotulo: "TDEE", expressao: "TDEE = TMB × fator de atividade" },
            ],
            legenda: "Peso em kg · altura em cm · idade em anos. Mifflin-St Jeor é a recomendada para adultos; Harris-Benedict revisada é a alternativa clássica.",
            referencias:
              "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. <em>A new predictive equation for resting energy expenditure in healthy individuals</em>. Am J Clin Nutr, 1990. Roza AM, Shizgal HM. The Harris Benedict equation reevaluated. Am J Clin Nutr, 1984;40(1):168–182. Equação recomendada para adultos pela Academia de Nutrição e Dietética (Academy of Nutrition and Dietetics).",
          })}
          <p>Os fatores de atividade aplicados ao TDEE são:</p>
          ${tabelaBloco({
            rotulo: "Fatores de atividade aplicados ao TDEE",
            cabecalhos: ["Nível de atividade", "Fator"],
            linhas: [
              { celulas: ["Sedentário (pouco ou nenhum exercício)", "1,2"] },
              { celulas: ["Levemente ativo (1-3 dias/semana)", "1,375"] },
              { celulas: ["Moderadamente ativo (3-5 dias/semana)", "1,55"] },
              { celulas: ["Muito ativo (6-7 dias/semana)", "1,725"] },
              { celulas: ["Extremamente ativo (trabalho físico + treino)", "1,9"] },
            ],
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>Não considera a composição corporal: duas pessoas com o mesmo peso, altura, idade e sexo podem ter metabolismos diferentes conforme a proporção de massa magra e gordura.</li>
            <li>Foi desenvolvida para adultos saudáveis. Gestantes, lactantes, crianças, adolescentes, idosos acamados e pessoas com doenças que alteram o metabolismo podem precisar de equações específicas.</li>
            <li>O nível de atividade é uma estimativa e costuma superestimar o gasto real. Ajuste os valores com base na sua experiência e em orientação profissional.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-metabolismo.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-metabolismo.html",
      ativo: "ferramentas",
      titulo: "Calculadora de TMB e TDEE (Metabolismo) | Nutri Calc",
      descricao:
        "Calcule sua TMB e seu TDEE gratuitamente com a fórmula de Mifflin-St Jeor. Estimativa de calorias diárias sem cadastro e direto no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaMetabolismo };
