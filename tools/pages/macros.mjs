/* Calculadora de Macronutrientes */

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
  resultadoAlerta,
  campoSexo,
  campoAtividade,
  campoPeso,
  campoAltura,
  campoIdade,
  campoSelect,
  campoNumerico,
  icone,
} from "../lib.mjs";

const FAQ = [
  {
    p: "Como a calculadora define minhas metas?",
    r: "Primeiro ela estima seu TDEE pela fórmula de Mifflin-St Jeor. Depois aplica o fator do objetivo às calorias, calcula a proteína por quilo de peso, fixa a gordura em 0,8 g/kg e destina as calorias restantes aos carboidratos.",
  },
  {
    p: "Por que a gordura tem um mínimo?",
    r: "A gordura é necessária para funções como produção de hormônios, absorção de vitaminas e saúde celular. O valor de 0,8 g/kg é uma referência prática; se as calorias não forem suficientes, a calculadora reduz para 0,5 g/kg e avisa.",
  },
  {
    p: "O que acontece se as calorias forem insuficientes?",
    r: "Quando os carboidratos ficariam negativos, a gordura é reduzida para o mínimo de 0,5 g/kg e o cálculo é refeito. Se ainda assim não houver calorias suficientes, a calculadora exibe um alerta pedindo para revisar o objetivo ou a proteína por kg.",
  },
  {
    p: "Posso usar estas metas sem acompanhamento profissional?",
    r: "As metas são estimativas educativas. Antes de mudar sua alimentação, especialmente se você tem alguma condição de saúde, está gestante ou usa medicamentos, procure um nutricionista ou médico.",
  },
];

const SCRIPT = String.raw`  <script>
    /* Calculadora de Macronutrientes — validação, cálculo e persistência */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var NC = window.NutriCalc;
      var UI = window.NutriUI;

      /* Sugestão de proteína (g/kg) para cada objetivo; a pessoa pode ajustar */
      var PROTEINA_SUGERIDA = {
        emagrecimento_agressivo: 2.0,
        emagrecimento_moderado: 2.0,
        manutencao: 1.8,
        ganho_limpo: 2.0,
        ganho_agressivo: 2.0
      };

      var form = document.getElementById("form-macros");
      var radiosSexo = form.querySelectorAll('input[name="sexo"]');
      var campoIdade = document.getElementById("idade");
      var campoPeso = document.getElementById("peso");
      var campoAltura = document.getElementById("altura");
      var campoAtividade = document.getElementById("atividade");
      var campoObjetivo = document.getElementById("objetivo");
      var campoProteina = document.getElementById("proteina");

      var resumo = document.getElementById("resumo-salvo");
      var resumoPerfil = document.getElementById("resumo-perfil");
      var resumoTmb = document.getElementById("resumo-tmb");
      var resumoTdee = document.getElementById("resumo-tdee");
      var resumoMetas = document.getElementById("resumo-metas");
      var resumoMetasTexto = document.getElementById("resumo-metas-texto");

      var resultado = document.getElementById("resultado");
      var conteudoResultado = document.getElementById("resultado-conteudo");
      var alerta = document.getElementById("resultado-alerta");
      var avisoGordura = document.getElementById("aviso-gordura");

      var saidaCalorias = document.getElementById("resultado-calorias");
      var saidaProteina = document.getElementById("resultado-proteina");
      var saidaCarbo = document.getElementById("resultado-carbo");
      var saidaGordura = document.getElementById("resultado-gordura");
      var kcalProteina = document.getElementById("kcal-proteina");
      var kcalCarbo = document.getElementById("kcal-carbo");
      var kcalGordura = document.getElementById("kcal-gordura");
      var barraProteina = document.getElementById("barra-proteina");
      var barraCarbo = document.getElementById("barra-carbo");
      var barraGordura = document.getElementById("barra-gordura");
      var pctProteina = document.getElementById("pct-proteina");
      var pctCarbo = document.getElementById("pct-carbo");
      var pctGordura = document.getElementById("pct-gordura");

      var btnSalvar = document.getElementById("btn-salvar-metas");
      var status = document.getElementById("status-metas");
      var resumoResultado = document.getElementById("resumo-resultado");
      var ultimoResultado = null;

      function temChave(objeto, chave) {
        return Object.prototype.hasOwnProperty.call(objeto, chave);
      }

      function mostrarStatus(mensagem) {
        status.textContent = "";
        if (mensagem) {
          /* Pequeno atraso para a animação de entrada repetir quando o texto se repete */
          window.requestAnimationFrame(function () {
            status.textContent = mensagem;
          });
        }
      }

      /* Arredonda percentuais para inteiros que somam exatamente 100 (método do maior resto) */
      function percentuaisInteiros(valores) {
        var bases = valores.map(function (v) { return Math.floor(v); });
        var soma = bases.reduce(function (a, b) { return a + b; }, 0);
        var ordem = valores.map(function (v, i) { return { i: i, resto: v - Math.floor(v) }; });
        ordem.sort(function (a, b) { return (b.resto - a.resto) || (a.i - b.i); });
        var k = 0;
        while (soma < 100 && ordem.length) {
          bases[ordem[k % ordem.length].i] += 1;
          soma += 1;
          k += 1;
        }
        return bases;
      }

      /* Mostra o resumo do último metabolismo salvo, as metas salvas e reaproveita o perfil nos campos */
      function restaurarDadosSalvos() {
        var temResumo = false;
        var tmb = parseFloat(UI.carregar("tmb"));
        var tdee = parseFloat(UI.carregar("tdee"));
        if (isFinite(tmb) && isFinite(tdee)) {
          resumoTmb.textContent = UI.formatarNumero(Math.round(tmb));
          resumoTdee.textContent = UI.formatarNumero(Math.round(tdee));
          resumoPerfil.hidden = false;
          temResumo = true;
        } else {
          resumoPerfil.hidden = true;
        }

        var metasSalvas = [
          parseFloat(UI.carregar("calorias_alvo")),
          parseFloat(UI.carregar("proteina_g")),
          parseFloat(UI.carregar("carbo_g")),
          parseFloat(UI.carregar("gordura_g"))
        ];
        if (metasSalvas.every(function (v) { return isFinite(v); })) {
          resumoMetasTexto.textContent =
            UI.formatarNumero(Math.round(metasSalvas[0])) + " kcal · P " +
            UI.formatarNumero(Math.round(metasSalvas[1])) + " g · C " +
            UI.formatarNumero(Math.round(metasSalvas[2])) + " g · G " +
            UI.formatarNumero(Math.round(metasSalvas[3])) + " g";
          resumoMetas.hidden = false;
          temResumo = true;
        } else {
          resumoMetas.hidden = true;
        }
        resumo.hidden = !temResumo;

        UI.restaurarPerfil({
          sexo: form,
          idade: campoIdade,
          peso: campoPeso,
          altura: campoAltura,
          atividade: campoAtividade
        });
      }
      restaurarDadosSalvos();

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

        var objetivoOk = campoObjetivo.value !== "" && temChave(NC.FATORES_OBJETIVO, campoObjetivo.value);
        if (!objetivoOk) {
          campoObjetivo.setAttribute("aria-invalid", "true");
          UI.mostrarErro("erro-objetivo", "Selecione o objetivo.");
          primeiroInvalido = primeiroInvalido || campoObjetivo;
        } else {
          campoObjetivo.removeAttribute("aria-invalid");
          UI.limparErro("erro-objetivo");
        }

        var proteina = UI.validarCampoNumerico(campoProteina, "erro-proteina", {
          nome: "a proteína por kg", min: 1.2, max: 2.5, unidade: "g/kg"
        });
        if (!proteina.ok) primeiroInvalido = primeiroInvalido || campoProteina;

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
          objetivo: campoObjetivo.value,
          proteina: proteina.valor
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
      campoProteina.addEventListener("input", function () { UI.limparCampo(campoProteina, "erro-proteina"); });

      /* Ao escolher o objetivo, sugere a proteína em g/kg (o valor continua editável) */
      campoObjetivo.addEventListener("change", function () {
        UI.limparCampo(campoObjetivo, "erro-objetivo");
        if (temChave(PROTEINA_SUGERIDA, campoObjetivo.value)) {
          campoProteina.value = PROTEINA_SUGERIDA[campoObjetivo.value].toFixed(1);
          UI.limparCampo(campoProteina, "erro-proteina");
        }
      });

      form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var dados = validarFormulario();
        if (!dados) return;

        var tmb = NC.calcularTMB(dados.sexo, dados.peso, dados.altura, dados.idade);
        var tdee = NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE[dados.atividade]);
        var macros = NC.calcularMacros(tdee, NC.FATORES_OBJETIVO[dados.objetivo], dados.peso, dados.proteina);

        ultimoResultado = macros;
        mostrarStatus("");

        /* Sem calorias suficientes nem com a gordura mínima: exibe apenas o alerta */
        if (!macros.viavel) {
          conteudoResultado.hidden = true;
          alerta.hidden = false;
          UI.revelarResultado(resultado);
          return;
        }

        alerta.hidden = true;
        conteudoResultado.hidden = false;
        avisoGordura.hidden = !macros.gorduraAjustada;

        saidaCalorias.textContent = UI.formatarNumero(Math.round(macros.caloriasAlvo));
        saidaProteina.textContent = UI.formatarNumero(Math.round(macros.proteinaG));
        saidaCarbo.textContent = UI.formatarNumero(Math.round(macros.carboidratoG));
        saidaGordura.textContent = UI.formatarNumero(Math.round(macros.gorduraG));

        kcalProteina.textContent = UI.formatarNumero(Math.round(macros.caloriasProteina)) + " kcal";
        kcalCarbo.textContent = UI.formatarNumero(Math.round(macros.caloriasCarboidrato)) + " kcal";
        kcalGordura.textContent = UI.formatarNumero(Math.round(macros.caloriasGordura)) + " kcal";

        var pcts = percentuaisInteiros([macros.percentualProteina, macros.percentualCarboidrato, macros.percentualGordura]);
        pctProteina.textContent = pcts[0] + "%";
        pctCarbo.textContent = pcts[1] + "%";
        pctGordura.textContent = pcts[2] + "%";

        barraProteina.style.width = macros.percentualProteina.toFixed(1) + "%";
        barraCarbo.style.width = macros.percentualCarboidrato.toFixed(1) + "%";
        barraGordura.style.width = macros.percentualGordura.toFixed(1) + "%";

        resumoResultado.textContent = [
          "Nutri Calc — Metas diárias de macronutrientes",
          "Calorias-alvo: " + saidaCalorias.textContent + " kcal/dia",
          "Proteína: " + saidaProteina.textContent + " g",
          "Carboidratos: " + saidaCarbo.textContent + " g",
          "Gordura: " + saidaGordura.textContent + " g",
          "Estimativa educativa; não substitui avaliação profissional."
        ].join("\n");

        UI.revelarResultado(resultado);
      });

      /* Salva as metas calculadas no localStorage */
      btnSalvar.addEventListener("click", function () {
        if (!ultimoResultado || !ultimoResultado.viavel) return;
        var ok = UI.salvar("calorias_alvo", Math.round(ultimoResultado.caloriasAlvo));
        ok = UI.salvar("proteina_g", Math.round(ultimoResultado.proteinaG)) && ok;
        ok = UI.salvar("carbo_g", Math.round(ultimoResultado.carboidratoG)) && ok;
        ok = UI.salvar("gordura_g", Math.round(ultimoResultado.gorduraG)) && ok;
        mostrarStatus(ok ? "Metas salvas neste navegador." : "Não foi possível salvar neste navegador.");
      });

    });
  </script>`;

/* Trilha de navegação: aparece no topo e no JSON-LD (BreadcrumbList) */
const TRILHA = [["Home", "index.html"], ["Macros", null]];

function paginaMacros() {
  const conteudo = `${topoPagina({
    trilhaItens: TRILHA,
    eyebrow: "Energia",
    icone: "pie",
    titulo: "Calculadora de Macronutrientes",
    lead: "Esta calculadora estima suas metas diárias de calorias, proteínas, carboidratos e gorduras a partir do seu perfil, do seu objetivo e do seu TDEE (Gasto Energético Diário Total). A proteína é definida por quilo de peso, a gordura tem um valor mínimo e o restante das calorias fica com os carboidratos.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <!--
        Valores de referência para conferência rápida (seção 11 do briefing):
        • Homem, 30 anos, 80 kg, 175 cm, sedentário → TMB ≈ 1.749 kcal/dia; TDEE ≈ 2.099 kcal/dia
        • Mulher, 30 anos, 60 kg, 165 cm → TMB ≈ 1.320 kcal/dia (Mifflin-St Jeor: 1.320,25)
        • Exemplo (TDEE 2.000, manutenção, 80 kg, 1,8 g/kg): proteína 144 g, gordura 64 g, carboidratos 212 g
      -->
      <div id="resumo-salvo" class="mb-6 rounded-2xl border border-brand-line bg-brand-soft p-4 text-sm leading-relaxed text-ink-2 sm:px-5" hidden>
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p id="resumo-perfil" class="flex items-start gap-2">${icone("checkCircle", "mt-0.5 h-4 w-4 shrink-0 text-brand-text")} <span>Último cálculo salvo: TMB <strong class="text-ink-strong" id="resumo-tmb">0</strong> kcal/dia · TDEE <strong class="text-ink-strong" id="resumo-tdee">0</strong> kcal/dia.</span></p>
          <span class="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1">
            <a href="calculadora-metabolismo.html" class="link">Recalcular metabolismo</a>
            <a href="painel.html" class="link">Ver meu painel</a>
          </span>
        </div>
        <p id="resumo-metas" class="mt-2 flex items-start gap-2 border-t border-brand-line pt-2" hidden>${icone("checkCircle", "mt-0.5 h-4 w-4 shrink-0 text-brand-text")} <span>Metas salvas neste navegador: <strong class="text-ink-strong" id="resumo-metas-texto"></strong></span></p>
      </div>

      <form id="form-macros" class="card" novalidate>
        <div class="form-cabecalho">
          <span class="form-icone">${icone("pie", "h-5 w-5")}</span>
          <div>
            <h2 class="text-lg font-bold text-ink-strong">Seus dados</h2>
            <p class="mt-0.5 text-sm text-muted">Todos os campos são obrigatórios. Os dados ficam somente no seu navegador.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-5 sm:grid-cols-6">
          ${campoSexo()}
          ${campoIdade("sm:col-span-2")}
          ${campoPeso("sm:col-span-2")}
          ${campoAltura("sm:col-span-2")}
          ${campoAtividade()}
          ${campoSelect({
            id: "objetivo",
            rotulo: "Objetivo",
            classe: "sm:col-span-6",
            placeholder: "Selecione seu objetivo",
            opcoes: [
              ["emagrecimento_agressivo", "Emagrecimento agressivo (déficit de 25%)"],
              ["emagrecimento_moderado", "Emagrecimento moderado (déficit de 15%)"],
              ["manutencao", "Manutenção (0%)"],
              ["ganho_limpo", "Ganho de massa limpo (superávit de 10%)"],
              ["ganho_agressivo", "Ganho de massa agressivo (superávit de 20%)"],
            ],
          })}
          ${campoNumerico({
            id: "proteina",
            rotulo: "Proteína",
            unidade: "g por kg de peso",
            nome: "a proteína por kg",
            nomeAcessivel: "proteína por kg",
            placeholder: "2,0",
            passo: "0.1",
            dica: "Ao escolher o objetivo, sugerimos um valor. Você pode ajustar entre 1,2 e 2,5 g/kg.",
            classe: "sm:col-span-6 sm:max-w-sm",
            slider: { min: 1.2, max: 2.5, step: 0.1 },
          })}
        </div>
        <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto">Calcular metas${icone("arrowRight", "icone-seta h-5 w-5")}</button>
        <noscript>
          <p class="mt-4 rounded-lg border border-line bg-surface p-3 text-sm text-ink-2">Ative o JavaScript no seu navegador para usar a calculadora. Nenhum dado é enviado a servidores.</p>
        </noscript>
      </form>

      ${resultadoSecao({
        titulo: "Suas metas diárias",
        alertas: resultadoAlerta({
          id: "resultado-alerta",
          tipo: "erro",
          titulo: "Não foi possível montar uma distribuição de macros com esses valores.",
          texto: "O objetivo escolhido deixa calorias insuficientes mesmo com a gordura no mínimo de 0,5 g/kg. Revise o objetivo ou a quantidade de proteína por kg e calcule novamente.",
          classe: "mt-5",
        }),
        conteudo: `${resultadoHeroi({
          rotulo: "Calorias-alvo",
          valor: `<span class="resultado-numero" id="resultado-calorias">0</span>`,
          unidade: "kcal/dia",
        })}
          ${resultadoAlerta({
            id: "aviso-gordura",
            tipo: "atencao",
            texto: "Para que houvesse carboidratos disponíveis, a gordura foi ajustada para o mínimo de 0,5 g/kg de peso.",
          })}
          ${resultadoGrade({
            itens: [
              resultadoTile({
                rotulo: '<span class="inline-flex items-center gap-2"><span class="inline-block h-2.5 w-2.5 rounded-full" style="background: var(--chart-1)" aria-hidden="true"></span><span>Proteína</span></span>',
                valor: "0",
                valorAttrs: 'id="resultado-proteina" data-numero',
                unidade: "g",
                descricao: '<span id="kcal-proteina">0 kcal</span>',
              }),
              resultadoTile({
                rotulo: '<span class="inline-flex items-center gap-2"><span class="inline-block h-2.5 w-2.5 rounded-full" style="background: var(--chart-2)" aria-hidden="true"></span><span>Carboidratos</span></span>',
                valor: "0",
                valorAttrs: 'id="resultado-carbo" data-numero',
                unidade: "g",
                descricao: '<span id="kcal-carbo">0 kcal</span>',
              }),
              resultadoTile({
                rotulo: '<span class="inline-flex items-center gap-2"><span class="inline-block h-2.5 w-2.5 rounded-full" style="background: var(--chart-3)" aria-hidden="true"></span><span>Gordura</span></span>',
                valor: "0",
                valorAttrs: 'id="resultado-gordura" data-numero',
                unidade: "g",
                descricao: '<span id="kcal-gordura">0 kcal</span>',
              }),
            ],
          })}
          <h3 class="mt-7 text-base font-bold text-ink-strong">Distribuição das calorias</h3>
          <div class="mt-4 space-y-4">
            <div class="grid grid-cols-[6.5rem_1fr_3.25rem] items-center gap-3 text-sm">
              <span class="font-medium text-ink-2">Proteína</span>
              <div class="macro-barra" aria-hidden="true"><div class="macro-barra-preenchimento" id="barra-proteina" data-barra style="width: 0%; background: var(--chart-1)"></div></div>
              <span class="text-right font-semibold tabular-nums text-ink-strong" id="pct-proteina">0%</span>
            </div>
            <div class="grid grid-cols-[6.5rem_1fr_3.25rem] items-center gap-3 text-sm">
              <span class="font-medium text-ink-2">Carboidratos</span>
              <div class="macro-barra" aria-hidden="true"><div class="macro-barra-preenchimento" id="barra-carbo" data-barra style="width: 0%; background: var(--chart-2)"></div></div>
              <span class="text-right font-semibold tabular-nums text-ink-strong" id="pct-carbo">0%</span>
            </div>
            <div class="grid grid-cols-[6.5rem_1fr_3.25rem] items-center gap-3 text-sm">
              <span class="font-medium text-ink-2">Gordura</span>
              <div class="macro-barra" aria-hidden="true"><div class="macro-barra-preenchimento" id="barra-gordura" data-barra style="width: 0%; background: var(--chart-3)"></div></div>
              <span class="text-right font-semibold tabular-nums text-ink-strong" id="pct-gordura">0%</span>
            </div>
          </div>`,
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
            nome: "Metas de macronutrientes",
            linhas: [
              { rotulo: "TDEE", expressao: "TDEE = TMB (Mifflin-St Jeor) × fator de atividade" },
              { rotulo: "Calorias", expressao: "Calorias-alvo = TDEE × fator do objetivo" },
              { rotulo: "Proteína", expressao: "Proteína (g) = peso × proteína por kg" },
              { rotulo: "Gordura", expressao: "Gordura (g) = peso × 0,8" },
              { rotulo: "Carboidratos", expressao: "Carboidratos (g) = (calorias-alvo − 4 × proteína − 9 × gordura) ÷ 4" },
            ],
            legenda: "Se os carboidratos ficarem negativos, a gordura é reduzida para 0,5 g/kg e o cálculo é refeito. Se ainda assim não houver calorias suficientes, a calculadora avisa que a meta precisa ser revista.",
            referencias:
              "Mifflin-St Jeor (1990); Dietary Reference Intakes (Institute of Medicine) — faixas de 10% a 35% das calorias em proteínas, 45% a 65% em carboidratos e 20% a 35% em gorduras para adultos. Valores de 0,8 g/kg de gordura e de 1,2 a 2,5 g/kg de proteína são referências práticas de nutrição.",
          })}
          <p>Fatores aplicados às calorias conforme o objetivo:</p>
          ${tabelaBloco({
            rotulo: "Fatores aplicados às calorias conforme o objetivo",
            cabecalhos: ["Objetivo", "Ajuste calórico", "Fator"],
            linhas: [
              { celulas: ["Emagrecimento agressivo", "Déficit de 25%", "0,75"] },
              { celulas: ["Emagrecimento moderado", "Déficit de 15%", "0,85"] },
              { celulas: ["Manutenção", "0%", "1,00"] },
              { celulas: ["Ganho de massa limpo", "Superávit de 10%", "1,10"] },
              { celulas: ["Ganho de massa agressivo", "Superávit de 20%", "1,20"] },
            ],
          })}
        </section>

        <section aria-labelledby="limitacoes">
          <h2 id="limitacoes">Limitações</h2>
          <ul>
            <li>O cálculo usa apenas peso, altura, idade, sexo e atividade; não leva em conta composição corporal, exames laboratoriais ou condições de saúde.</li>
            <li>Metas muito agressivas podem resultar em poucas calorias ou carboidratos insuficientes para a proteína e a gordura mínimas. Nesses casos, a ferramenta avisa para revisar o objetivo.</li>
            <li>Necessidades individuais variam com gestação, amamentação, crescimento, esportes de alto rendimento e doenças. Use os valores como ponto de partida, não como prescrição.</li>
          </ul>
        </section>

        ${faqSecao(FAQ)}

        ${ferramentasRelacionadas("calculadora-macros.html")}
      </div>

      ${avisoLegal()}
    </div>`;

  return pacote(
    pagina({
      arquivo: "calculadora-macros.html",
      ativo: "ferramentas",
      titulo: "Calculadora de Macronutrientes | Nutri Calc",
      descricao:
        "Calcule suas metas diárias de calorias, proteínas, carboidratos e gorduras de acordo com seu objetivo. Gratuito, sem cadastro e feito no navegador.",
      jsonLd: faqJsonLd(FAQ),
      breadcrumb: TRILHA,
      conteudo,
      inline: SCRIPT,
      calculo: true,
      ads: true,
    })
  );
}

export { paginaMacros };
