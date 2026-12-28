/* Meu painel — resumo local dos dados salvos pelo visitante */

import { pagina, pacote, topoPagina, icone } from "../lib.mjs";

const SCRIPT = String.raw`  <script>
    /* Meu painel — lê e mostra os dados salvos no localStorage; permite apagá-los */
    document.addEventListener("DOMContentLoaded", function () {
      "use strict";
      var UI = window.NutriUI;

      var CHAVES = ["tmb", "tdee", "perfil", "calorias_alvo", "proteina_g", "carbo_g", "gordura_g"];
      var ATIVIDADES = {
        sedentario: "Sedentário (pouco ou nenhum exercício)",
        leve: "Levemente ativo (1-3 dias/semana)",
        moderado: "Moderadamente ativo (3-5 dias/semana)",
        muito: "Muito ativo (6-7 dias/semana)",
        extremo: "Extremamente ativo (trabalho físico + treino)"
      };

      var vazio = document.getElementById("painel-vazio");
      var tituloVazio = document.getElementById("painel-vazio-titulo");
      var dados = document.getElementById("painel-dados");
      var cartaoPerfil = document.getElementById("cartao-perfil");
      var cartaoMetabolismo = document.getElementById("cartao-metabolismo");
      var cartaoMetas = document.getElementById("cartao-metas");
      var listaPerfil = document.getElementById("lista-perfil");
      var btnApagar = document.getElementById("btn-apagar");
      var confirmarApagar = document.getElementById("confirmar-apagar");
      var btnConfirmar = document.getElementById("btn-confirmar-apagar");
      var btnCancelar = document.getElementById("btn-cancelar-apagar");
      var status = document.getElementById("status-painel");

      function numero(valor) {
        return typeof valor === "number" && isFinite(valor) ? valor : NaN;
      }

      function lerConfiguracao() {
        var perfil = UI.carregarJSON("perfil");
        if (!perfil || typeof perfil !== "object") perfil = null;
        return {
          tmb: numero(parseFloat(UI.carregar("tmb"))),
          tdee: numero(parseFloat(UI.carregar("tdee"))),
          perfil: perfil,
          calorias: numero(parseFloat(UI.carregar("calorias_alvo"))),
          proteina: numero(parseFloat(UI.carregar("proteina_g"))),
          carbo: numero(parseFloat(UI.carregar("carbo_g"))),
          gordura: numero(parseFloat(UI.carregar("gordura_g")))
        };
      }

      function criar(tag, classe, texto) {
        var el = document.createElement(tag);
        if (classe) el.className = classe;
        if (texto !== undefined && texto !== null) el.textContent = texto;
        return el;
      }

      function itemPerfil(rotulo, valor, id) {
        var div = criar("div");
        div.appendChild(criar("dt", "painel-rotulo", rotulo));
        var dd = criar("dd", "painel-valor mt-1", valor);
        if (id) dd.id = id;
        div.appendChild(dd);
        return div;
      }

      function tileMeta(id, rotulo, valor) {
        var div = criar("div", "resultado-tile");
        div.appendChild(criar("p", "resultado-rotulo", rotulo));
        var p = criar("p", "mt-2 text-xl font-bold tabular-nums text-ink-strong");
        var span = criar("span", "", valor);
        span.id = id;
        p.appendChild(span);
        div.appendChild(p);
        return div;
      }

      function renderizar() {
        var cfg = lerConfiguracao();
        var temPerfil = false;
        listaPerfil.textContent = "";

        if (cfg.perfil) {
          var p = cfg.perfil;
          if (p.sexo === "masculino" || p.sexo === "feminino") {
            listaPerfil.appendChild(itemPerfil("Sexo", p.sexo === "masculino" ? "Masculino" : "Feminino", "painel-perfil-sexo"));
            temPerfil = true;
          }
          if (isFinite(numero(p.idade))) {
            listaPerfil.appendChild(itemPerfil("Idade", UI.formatarNumero(p.idade) + " anos", "painel-perfil-idade"));
            temPerfil = true;
          }
          if (isFinite(numero(p.peso))) {
            listaPerfil.appendChild(itemPerfil("Peso", UI.formatarNumero(p.peso, 1).replace(",0", "") + " kg", "painel-perfil-peso"));
            temPerfil = true;
          }
          if (isFinite(numero(p.altura))) {
            listaPerfil.appendChild(itemPerfil("Altura", UI.formatarNumero(p.altura) + " cm", "painel-perfil-altura"));
            temPerfil = true;
          }
          if (typeof p.atividade === "string" && ATIVIDADES[p.atividade]) {
            listaPerfil.appendChild(itemPerfil("Nível de atividade", ATIVIDADES[p.atividade], "painel-perfil-atividade"));
            temPerfil = true;
          }
        }
        cartaoPerfil.hidden = !temPerfil;

        var temMetabolismo = isFinite(cfg.tmb) || isFinite(cfg.tdee);
        cartaoMetabolismo.hidden = !temMetabolismo;
        if (temMetabolismo) {
          var tmbEl = document.getElementById("painel-tmb");
          var tdeeEl = document.getElementById("painel-tdee");
          if (tmbEl) tmbEl.textContent = isFinite(cfg.tmb) ? UI.formatarNumero(Math.round(cfg.tmb)) + " kcal/dia" : "—";
          if (tdeeEl) tdeeEl.textContent = isFinite(cfg.tdee) ? UI.formatarNumero(Math.round(cfg.tdee)) + " kcal/dia" : "—";
        }

        var temMetas = isFinite(cfg.calorias) || isFinite(cfg.proteina) || isFinite(cfg.carbo) || isFinite(cfg.gordura);
        cartaoMetas.hidden = !temMetas;
        if (temMetas) {
          document.getElementById("painel-calorias").textContent = isFinite(cfg.calorias) ? UI.formatarNumero(Math.round(cfg.calorias)) + " kcal" : "—";
          document.getElementById("painel-proteina").textContent = isFinite(cfg.proteina) ? UI.formatarNumero(Math.round(cfg.proteina)) + " g" : "—";
          document.getElementById("painel-carbo").textContent = isFinite(cfg.carbo) ? UI.formatarNumero(Math.round(cfg.carbo)) + " g" : "—";
          document.getElementById("painel-gordura").textContent = isFinite(cfg.gordura) ? UI.formatarNumero(Math.round(cfg.gordura)) + " g" : "—";
        }

        var temAlgo = temPerfil || temMetabolismo || temMetas;
        vazio.hidden = temAlgo;
        dados.hidden = !temAlgo;
        if (!temAlgo) {
          confirmarApagar.hidden = true;
          btnApagar.hidden = false;
        }
      }

      function mostrarStatus(mensagem) {
        status.textContent = "";
        if (mensagem) {
          window.requestAnimationFrame(function () { status.textContent = mensagem; });
        }
      }

      btnApagar.addEventListener("click", function () {
        btnApagar.hidden = true;
        confirmarApagar.hidden = false;
        btnConfirmar.focus();
      });

      btnCancelar.addEventListener("click", function () {
        confirmarApagar.hidden = true;
        btnApagar.hidden = false;
        btnApagar.focus();
      });

      btnConfirmar.addEventListener("click", function () {
        try {
          CHAVES.forEach(function (chave) { localStorage.removeItem(chave); });
          mostrarStatus("Dados locais apagados. O tema escolhido foi mantido.");
        } catch (erro) {
          mostrarStatus("Não foi possível apagar os dados neste navegador.");
        }
        confirmarApagar.hidden = true;
        btnApagar.hidden = false;
        renderizar();
        /* Se os dados sumiram, os botões somem junto: leva o foco ao estado vazio */
        if (!vazio.hidden && tituloVazio) {
          tituloVazio.focus();
        } else {
          btnApagar.focus();
        }
      });

      window.addEventListener("storage", renderizar);
      renderizar();
    });
  </script>`;

function paginaPainel() {
  const conteudo = `${topoPagina({
    trilhaItens: [["Home", "index.html"], ["Meu painel", null]],
    eyebrow: "Seus dados",
    icone: "clipboardList",
    titulo: "Meu painel",
    lead: "Tudo o que você salva nas calculadoras fica guardado somente neste navegador. Nada é enviado a servidores. Aqui você vê o que está salvo e pode apagar quando quiser.",
  })}

    <div class="container-narrow py-8 sm:py-10">
      <div id="painel-vazio" class="card text-center" hidden>
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-line bg-brand-soft text-brand-text">
          ${icone("clipboardList", "h-6 w-6")}
        </div>
        <h2 class="mt-5 text-2xl font-extrabold tracking-tight text-ink-strong" id="painel-vazio-titulo" tabindex="-1">Nenhum dado salvo ainda</h2>
        <p class="mx-auto mt-3 max-w-xl text-base leading-relaxed text-ink-2">Use uma calculadora e clique em "Usar estes valores na Calculadora de Macros" ou "Salvar metas neste navegador". Os valores ficam guardados apenas neste navegador e aparecem aqui para consulta.</p>
        <div class="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="calculadora-metabolismo.html" class="btn btn-primary">Calcular metabolismo${icone("arrowRight", "icone-seta h-5 w-5")}</a>
          <a href="index.html#ferramentas" class="btn btn-secondary">Ver todas as calculadoras</a>
        </div>
        <p class="mt-4 text-sm text-muted">Seus cálculos também ficam disponíveis no modo offline depois do primeiro acesso.</p>
      </div>

      <div id="painel-dados" hidden>
        <div class="grid gap-6 md:grid-cols-2">
          <section id="cartao-perfil" class="card" aria-labelledby="titulo-perfil" hidden>
            <div class="flex items-center gap-3">
              <span class="form-icone">${icone("user", "h-5 w-5")}</span>
              <h2 class="text-lg font-bold text-ink-strong" id="titulo-perfil">Perfil salvo</h2>
            </div>
            <dl id="lista-perfil" class="mt-5 grid grid-cols-2 gap-x-4 gap-y-4"></dl>
            <a href="calculadora-metabolismo.html" class="link mt-6 inline-flex">Atualizar na calculadora de metabolismo</a>
          </section>

          <section id="cartao-metabolismo" class="card" aria-labelledby="titulo-metabolismo" hidden>
            <div class="flex items-center gap-3">
              <span class="form-icone">${icone("flame", "h-5 w-5")}</span>
              <h2 class="text-lg font-bold text-ink-strong" id="titulo-metabolismo">Metabolismo</h2>
            </div>
            <dl class="mt-5 grid gap-4 sm:grid-cols-2">
              <div class="resultado-tile">
                <dt class="painel-rotulo">TMB · Taxa Metabólica Basal</dt>
                <dd class="painel-valor mt-2" id="painel-tmb">—</dd>
              </div>
              <div class="resultado-tile">
                <dt class="painel-rotulo">TDEE · Gasto Energético Diário Total</dt>
                <dd class="painel-valor mt-2" id="painel-tdee">—</dd>
              </div>
            </dl>
            <div class="mt-6 flex flex-wrap gap-x-4 gap-y-2">
              <a href="calculadora-metabolismo.html" class="link">Abrir calculadora de metabolismo</a>
              <a href="calculadora-deficit-calorico.html" class="link">Calcular déficit calórico</a>
            </div>
          </section>

          <section id="cartao-metas" class="card md:col-span-2" aria-labelledby="titulo-metas" hidden>
            <div class="flex items-center gap-3">
              <span class="form-icone">${icone("pie", "h-5 w-5")}</span>
              <h2 class="text-lg font-bold text-ink-strong" id="titulo-metas">Metas de macronutrientes</h2>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div class="resultado-tile">
                <p class="painel-rotulo">Calorias-alvo</p>
                <p class="painel-valor mt-2" id="painel-calorias">—</p>
              </div>
              <div class="resultado-tile">
                <p class="painel-rotulo">Proteína</p>
                <p class="painel-valor mt-2" id="painel-proteina">—</p>
              </div>
              <div class="resultado-tile">
                <p class="painel-rotulo">Carboidratos</p>
                <p class="painel-valor mt-2" id="painel-carbo">—</p>
              </div>
              <div class="resultado-tile">
                <p class="painel-rotulo">Gordura</p>
                <p class="painel-valor mt-2" id="painel-gordura">—</p>
              </div>
            </div>
            <a href="calculadora-macros.html" class="link mt-6 inline-flex">Abrir calculadora de macros</a>
          </section>
        </div>

        <div class="mt-8">
          <button type="button" id="btn-apagar" class="btn btn-secondary">Apagar dados salvos</button>
          <div id="confirmar-apagar" class="flex flex-wrap items-center gap-3" hidden>
            <span class="text-sm font-medium text-ink-2">Apagar todos os dados salvos? O tema escolhido é mantido.</span>
            <button type="button" id="btn-confirmar-apagar" class="btn btn-primary">Sim, apagar</button>
            <button type="button" id="btn-cancelar-apagar" class="btn btn-secondary">Cancelar</button>
          </div>
          <p class="mt-3 text-sm leading-relaxed text-muted">"Meu painel" lê apenas o armazenamento local deste navegador. Limpar os dados do site nas configurações do navegador também apaga tudo.</p>
        </div>
      </div>
      <p id="status-painel" class="status-vivo mt-3 min-h-6 text-sm font-semibold text-brand-text" role="status" aria-live="polite"></p>
    </div>`;

  return pacote(
    pagina({
      arquivo: "painel.html",
      titulo: "Meu painel | Nutri Calc",
      descricao:
        "Veja e apague os dados que você salvou no Nutri Calc: perfil, TMB, TDEE e metas de macronutrientes guardados apenas neste navegador.",
      ativo: "painel",
      conteudo,
      inline: SCRIPT,
    })
  );
}

export { paginaPainel };
