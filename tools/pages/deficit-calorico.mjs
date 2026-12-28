/* Calculadora de Déficit Calórico (calorias para emagrecer) */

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
  campoSexo,
  campoAtividade,
  campoPeso,
  campoAltura,
  campoIdade,
  campoSelect,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Como escolher o déficit calórico?",
    r: "Déficits de 250 a 500 kcal por dia costumam ser um ponto de partida sustentável. Valores de 750 a 1.000 kcal são mais agressivos e pedem acompanhamento profissional, porque aumentam o risco de fome intensa, perda de massa muscular e dificuldade de manter o plano.",
  },
  {
    p: "Qual é a diferença entre déficit e TDEE?",
    r: "O TDEE é uma estimativa das calorias que você gasta por dia, incluindo o metabolismo em repouso e a atividade física. O déficit é quanto você come abaixo desse valor. A calculadora subtrai o déficit do TDEE para chegar às calorias-alvo.",
  },
  {
    p: "Por que a perda semanal é só uma estimativa?",
    r: "Usamos a regra prática de 7.700 kcal por quilo, que ignora a adaptação metabólica e as mudanças de composição corporal. Com o tempo, o corpo gasta menos energia e a perda real tende a desacelerar.",
  },
  {
    p: "Comer menos de 1.200 kcal por dia faz mal?",
    r: "Dietas muito baixas em calorias podem ser inseguras sem supervisão e dificilmente se sustentam. Se o resultado ficar abaixo de 1.200 kcal, a calculadora avisa: considere um déficit menor ou procure orientação profissional.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Déficit Calórico — validação, cálculo e resumo */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      var form = document.getElementById("form-deficit");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoIdade = document.getElementById("idade");
      var campoPeso = document.getElementById("peso");
      var campoAltura = document.getElementById("altura");
      var campoAtividade = document.getElementById("atividade");
      var campoDeficit = document.getElementById("deficit");

      var resultado = document.getElementById("resultado");
      var conteudoResultado = document.getElementById("resultado-conteudo");
      var alerta = document.getElementById("resultado-alerta");
      var avisoBaixo = document.getElementById("aviso-baixo");
      var saidaCalorias = document.getElementById("resultado-calorias");
      var saidaTdee = document.getElementById("resultado-tdee");
      var saidaDeficit = document.getElementById("resultado-deficit");
      var saidaPerda = document.getElementById("resultado-perda");
      var saidaPercentual = document.getElementById("resultado-percentual");
      var resumo = document.getElementById("resumo-resultado");

      function temChave(objeto, chave) {
        return Object.prototype.hasOwnProperty.call(objeto, chave);
      }

      /* Reaproveita o perfil salvo na calculadora de metabolismo, se existir */
      UI.restaurarPerfil({
        sexo: form,
        idade: campoIdade,
        peso: campoPeso,
        altura: campoAltura,
        atividade: campoAtividade
      });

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
      campoPeso.addEventListener("input", function () { UI.limparCampo(campoPeso, "erro-peso"); });
      campoAltura.addEventListener("input", function () { UI.limparCampo(campoAltura, "erro-altura"); });
      campoAtividade.addEventListener("change", function () { UI.limparCampo(campoAtividade, "erro-atividade"); });
      campoDeficit.addEventListener("change", function () { UI.limparCampo(campoDeficit, "erro-deficit"); });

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

        var peso = UI.validarCampoNumerico(campoPeso, "erro-peso", {
          nome: "o peso", maiorQue: 0, max: 400, unidade: "kg"
        });
        if (!peso.ok) primeiroInvalido = primeiroInvalido || campoPeso;

        var altura = UI.validarCampoNumerico(campoAltura, "erro-altura", {
          nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true
        });
        if (!altura.ok) primeiroInvalido = primeiroInvalido || campoAltura;

        if (campoAtividade.value === "" || !temChave(NC.FATORES_ATIVIDADE, campoAtividade.value)) {
          campoAtividade.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-atividade", "Selecione o nível de atividade.");
          primeiroInvalido = primeiroInvalido || campoAtividade;
        } else {
          campoAtividade.removeAttribute("aria-invalid");
          UI.limparErro("erro-atividade");
        }

        var deficit = UI.lerNumero(campoDeficit.value);
        if (campoDeficit.value === "" || !isFinite(deficit) || deficit <= 0) {
          campoDeficit.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-deficit", "Selecione o déficit diário.");
          primeiroInvalido = primeiroInvalido || campoDeficit;
        } else {
          campoDeficit.removeAttribute("aria-invalid");
          UI.limparErro("erro-deficit");
        }

        if (primeiroInvalido) {
          if (!UI.emTempoReal()) primeiroInvalido.focus();
          return;
        }

        var tmb = NC.calcularTMB(sexo, peso.valor, altura.valor, idade.valor);
        var tdee = NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE[campoAtividade.value]);
        var r = NC.calcularDeficitCalorico(tdee, deficit);

        saidaTdee.textContent = "TDEE estimado: " + UI.formatarNumero(Math.round(tdee)) + " kcal/dia · TMB: " + UI.formatarNumero(Math.round(tmb)) + " kcal/dia";

        /* Déficit maior que o gasto diário: não há calorias-alvo possível */
        if (r.caloriasAlvo <= 0) {
          conteudoResultado.hidden = true;
          alerta.hidden = false;
          resumo.textContent = "Nutri Calc — Déficit calórico\nO déficit escolhido supera o gasto diário estimado.\nEstimativa educativa; não substitui avaliação profissional.";
          UI.revelarResultado(resultado);
          return;
        }

        alerta.hidden = true;
        conteudoResultado.hidden = false;
        avisoBaixo.hidden = !(r.caloriasAlvo < 1200);

        saidaCalorias.textContent = UI.formatarNumero(Math.round(r.caloriasAlvo));
        saidaDeficit.textContent = "− " + UI.formatarNumero(deficit) + " kcal";
        saidaPerda.textContent = "≈ " + UI.formatarNumero(r.perdaSemanalKg, 2).replace(",00", "") + " kg";
        saidaPercentual.textContent = UI.formatarNumero(r.percentualDoGasto, 0) + "% do gasto";

        resumo.textContent = [
          "Nutri Calc — Déficit calórico",
          saidaTdee.textContent,
          "Calorias por dia: " + saidaCalorias.textContent + " kcal/dia",
          "Déficit diário: " + saidaDeficit.textContent,
          "Perda de peso semanal estimada: " + saidaPerda.textContent,
          "Déficit sobre o gasto diário: " + saidaPercentual.textContent,
          r.caloriasAlvo < 1200 ? "Atenção: meta abaixo de 1.200 kcal/dia; procure orientação profissional." : "",
          "Estimativa educativa; não substitui avaliação profissional."
        ].filter(Boolean).join("\n");

        UI.revelarResultado(resultado);
      });
    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Déficit calórico", null]];

function paginaDeficitCalorico() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Energia",
    icone: "trendingDown",
    titulo: "Calculadora de Déficit Calórico",
    lead: "Esta calculadora estima suas calorias diárias para emagrecer a partir do seu TDEE (Gasto Energético Diário Total) e do déficit escolhido, e mostra a perda de peso semanal aproximada. O cálculo usa Mifflin-St Jeor e a regra prática de 7.700 kcal por quilo.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida:
        • Homem, 30 anos, 80 kg, 175 cm, sedentário → TMB 1.748,75 e TDEE 2.098,5 kcal/dia
        • TDEE 2.098,5 com déficit de 500 kcal → 1.599 kcal/dia (≈ 0,45 kg/semana; 24% do gasto)
        • TDEE 2.500 com déficit de 500 kcal → 2.000 kcal/dia (0,45 kg/semana; 20% do gasto)
        • Criança de 5 anos, 15 kg, 90 cm, sedentária, déficit 1.000 → déficit supera o gasto (alerta)
      -->
      <form id="form-deficit" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("trendingDown", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios. Se você já usou a calculadora de metabolismo, o perfil salvo aparece preenchido.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoIdade("sm:col-span-2")}
          ${campoPeso("sm:col-span-2")}
          ${campoAltura("sm:col-span-2")}
          ${campoAtividade()}
          ${campoSelect({
            id: "deficit",
            rotulo: "Déficit diário",
            classe: "sm:col-span-6 sm:max-w-md",
            placeholder: "Selecione o déficit",
            opcoes: [
              ["250", "Leve · 250 kcal por dia"],
              ["500", "Moderado · 500 kcal por dia"],
              ["750", "Intenso · 750 kcal por dia"],
              ["1000", "Muito intenso · 1.000 kcal por dia"],
            ],
            dica: "Déficits de 250 a 500 kcal por dia costumam ser mais fáceis de manter. Valores maiores pedem acompanhamento profissional.",
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular calorias com déficit${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        titulo: "Suas calorias com déficit",
        alertas: resultadoAlerta({
          id: "resultado-alerta",
          tipo: "erro",
          titulo: "O déficit escolhido supera o seu gasto diário estimado.",
          texto: "Não é possível montar uma meta de calorias com esses valores. Escolha um déficit menor ou revise o perfil e o nível de atividade.",
          classe: "mt-5",
        }),
        conteudo: `${resultadoHeroi({
          rotulo: "Calorias por dia",
          valor: `<span class="resultado-numero" id="resultado-calorias">0</span>`,
          unidade: "kcal/dia",
          descricao: `<span id="resultado-tdee"></span>`,
        })}
          ${resultadoAlerta({
            id: "aviso-baixo",
            tipo: "atencao",
            texto: "A meta ficou abaixo de 1.200 kcal por dia, valor considerado muito baixo sem acompanhamento. Considere um déficit menor ou procure um nutricionista ou médico.",
          })}
          ${resultadoGrade({
            itens: [
              resultadoTile({ rotulo: "Déficit diário", valor: "—", valorAttrs: 'id="resultado-deficit" data-numero' }),
              resultadoTile({ rotulo: "Perda semanal estimada", valor: "—", valorAttrs: 'id="resultado-perda" data-numero' }),
              resultadoTile({ rotulo: "Déficit sobre o gasto", valor: "—", valorAttrs: 'id="resultado-percentual" data-numero' }),
            ],
          })}`,
        nota: "A perda semanal usa a regra de 7.700 kcal/kg e tende a ser mais lenta na vida real por causa da adaptação metabólica. Reavalie o plano a cada 2 a 4 semanas com um profissional.",
      })}

      <div class="conteudo mt-12">
        <section aria-labelledby="formula-utilizada">
          <h2 id="formula-utilizada">Fórmula utilizada</h2>
          ${formulaBloco({
            nome: "Déficit calórico diário",
            linhas: [
              { rotulo: "TDEE", expressao: "TDEE = TMB (Mifflin-St Jeor) × fator de atividade" },
              { rotulo: "Calorias-alvo", expressao: "Calorias (kcal/dia) = TDEE − déficit diário" },
              { rotulo: "Perda semanal", expressao: "Perda (kg/semana) ≈ déficit diário × 7 ÷ 7.700" },
              { rotulo: "Sobre o gasto", expressao: "Déficit (%) = déficit diário ÷ TDEE × 100" },
            ],
            legenda: "A perda semanal é uma estimativa baseada na regra prática de 7.700 kcal por quilo de peso corporal.",
            referencias:
              "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. Am J Clin Nutr. 1990. Wishnofsky M. Caloric equivalents of gained or lost weight. Am J Clin Nutr. 1958;6(5):542–546. Hall KD. Int J Obes. 2008;32(3):573–576. Hall KD, et al. Lancet. 2011;378(9793):826–837.",
          })}
          <p>Perda de peso semanal aproximada conforme o déficit escolhido:</p>
          ${tabelaBloco({
            rotulo: "Perda de peso semanal conforme o déficit escolhido",
            cabecalhos: ["Déficit diário", "Perda semanal aproximada", "Ajuste semanal"],
            linhas: [
              { celulas: ["250 kcal", "0,23 kg", "≈ 1.750 kcal"] },
              { celulas: ["500 kcal", "0,45 kg", "≈ 3.500 kcal"] },
              { celulas: ["750 kcal", "0,68 kg", "≈ 5.250 kcal"] },
              { celulas: ["1.000 kcal", "0,91 kg", "≈ 7.000 kcal"] },
            ],
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>O TDEE é uma estimativa populacional; o gasto real varia com composição corporal, sono, hormônios e rotina.</li>
            <li>A perda de peso não é linear: o corpo se adapta ao déficit e a perda tende a desacelerar. A regra de 7.700 kcal/kg é uma aproximação.</li>
            <li>Déficits agressivos ou dietas abaixo de 1.200 kcal/dia podem ser inseguros sem acompanhamento. Gestantes, lactantes, crianças, adolescentes e pessoas com transtornos alimentares não devem usar esta calculadora para definir a alimentação.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-deficit-calorico.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-deficit-calorico.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Déficit Calórico | Nutri Calc",
      descricao:
        "Calcule suas calorias diárias com déficit calórico a partir do seu TDEE e veja a perda de peso semanal estimada. Gratuito, sem cadastro e no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaDeficitCalorico };
