/*
 * ui.js — utilidades de interface do Nutri Calc
 *
 * Funções compartilhadas pelas páginas:
 * - formatação e leitura de números no padrão pt-BR;
 * - validação de campos com mensagens inline, aria-invalid e animação de erro;
 * - leitura/gravação segura no localStorage;
 * - cópia para a área de transferência;
 * - tema claro/escuro (preferência do sistema + escolha salva);
 * - botões −/+ dos campos numéricos (stepper);
 * - menu mobile animado, FAQ em acordeão e revelação em scroll;
 * - exibição do resultado (rolagem, foco e animações de entrada).
 *
 * No navegador as funções ficam em window.NutriUI.
 * Sem documento (testes no Node), apenas expõe as funções puras.
 */
(function (global) {
  "use strict";

  var documento = global.document || null;
  /* Quando true, o formulário está sendo recalculado em tempo real (sem erros/rolagem) */
  var modoTempoReal = false;

  /* ------------------------------------------------------------------ */
  /* Números                                                            */
  /* ------------------------------------------------------------------ */

  /**
   * Formata um número no padrão brasileiro (vírgula decimal, ponto de milhar).
   * @param {number} valor
   * @param {number} [casasDecimais=0] quantidade fixa de casas decimais
   * @returns {string}
   */
  function formatarNumero(valor, casasDecimais) {
    var casas = typeof casasDecimais === "number" ? casasDecimais : 0;
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }).format(valor);
  }

  /**
   * Converte texto digitado (aceita vírgula ou ponto como decimal) em número.
   * Retorna NaN para vazio ou formato inválido.
   * @param {string} texto
   * @returns {number}
   */
  function lerNumero(texto) {
    if (texto === null || texto === undefined) {
      return NaN;
    }
    var limpo = String(texto).trim().replace(/\s/g, "");
    if (!/^-?\d+([.,]\d+)?$/.test(limpo)) {
      return NaN;
    }
    return Number(limpo.replace(",", "."));
  }

  function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  /* Quantidade de casas decimais de um número (ex.: 1.2 → 1; 20 → 0) */
  function contarCasasDecimais(valor) {
    var texto = String(valor);
    var posicao = texto.indexOf(".");
    return posicao === -1 ? 0 : texto.length - posicao - 1;
  }

  /* Arredonda evitando erros de ponto flutuante (ex.: 80,1 + 0,1) */
  function arredondar(valor, casas) {
    var fator = Math.pow(10, casas || 0);
    return Math.round((valor + Number.EPSILON) * fator) / fator;
  }

  /**
   * Valida um valor numérico.
   *
   * Opções:
   * - nome: entra na mensagem com artigo ("o peso", "a idade");
   * - inteiro: exige número inteiro;
   * - maiorQue: limite inferior exclusivo (ex.: 0 → "deve ser maior que zero");
   * - min / max: limites inclusivos (com ambos, a mensagem é "entre X e Y");
   * - unidade: texto após o limite ("kg", "cm", "anos", "g/kg").
   *
   * @param {string} texto
   * @param {{ nome: string, inteiro?: boolean, maiorQue?: number, min?: number, max?: number, unidade?: string }} opcoes
   * @returns {{ ok: boolean, valor: number, erro: string }}
   */
  function validarNumero(texto, opcoes) {
    var nome = opcoes.nome;
    var bruto = texto === null || texto === undefined ? "" : String(texto).trim();

    if (bruto === "") {
      return { ok: false, valor: NaN, erro: "Informe " + nome + "." };
    }

    var valor = lerNumero(bruto);
    if (Number.isNaN(valor) || !Number.isFinite(valor)) {
      return { ok: false, valor: NaN, erro: "Digite um número válido para " + nome + "." };
    }

    if (opcoes.inteiro && Math.floor(valor) !== valor) {
      return { ok: false, valor: NaN, erro: "Informe " + nome + " em número inteiro." };
    }

    var sufixo = opcoes.unidade ? " " + opcoes.unidade : "";

    /* Limite inferior exclusivo (ex.: peso e altura devem ser maiores que zero) */
    if (typeof opcoes.maiorQue === "number" && valor <= opcoes.maiorQue) {
      var limite = opcoes.maiorQue === 0 ? "zero" : formatarNumero(opcoes.maiorQue, contarCasasDecimais(opcoes.maiorQue)) + sufixo;
      return { ok: false, valor: NaN, erro: capitalizar(nome) + " deve ser maior que " + limite + "." };
    }

    var temMinimo = typeof opcoes.min === "number";
    var temMaximo = typeof opcoes.max === "number";

    if (temMinimo && temMaximo) {
      if (valor < opcoes.min || valor > opcoes.max) {
        /* Mantém as casas decimais dos limites (ex.: "entre 1,2 e 2,5 g/kg") */
        var casas = Math.max(contarCasasDecimais(opcoes.min), contarCasasDecimais(opcoes.max));
        return {
          ok: false,
          valor: NaN,
          erro:
            capitalizar(nome) +
            " deve estar entre " +
            formatarNumero(opcoes.min, casas) +
            " e " +
            formatarNumero(opcoes.max, casas) +
            sufixo +
            ".",
        };
      }
    } else if (temMinimo && valor < opcoes.min) {
      return {
        ok: false,
        valor: NaN,
        erro: capitalizar(nome) + " deve ser no mínimo " + formatarNumero(opcoes.min, contarCasasDecimais(opcoes.min)) + sufixo + ".",
      };
    } else if (temMaximo && valor > opcoes.max) {
      return {
        ok: false,
        valor: NaN,
        erro: capitalizar(nome) + " deve ser no máximo " + formatarNumero(opcoes.max, contarCasasDecimais(opcoes.max)) + sufixo + ".",
      };
    }

    return { ok: true, valor: valor, erro: "" };
  }

  /* ------------------------------------------------------------------ */
  /* Erros inline                                                       */
  /* ------------------------------------------------------------------ */

  /* Encontra o contêiner .campo associado a uma mensagem de erro */
  function campoDoErro(idErro) {
    if (!documento) {
      return null;
    }
    var alvo = documento.getElementById(idErro);
    if (!alvo) {
      return null;
    }
    var referenciador = documento.querySelector('[aria-describedby~="' + idErro + '"]');
    if (referenciador && referenciador.closest) {
      return referenciador.closest(".campo");
    }
    return alvo.closest ? alvo.closest(".campo") : null;
  }

  /**
   * Exibe a mensagem de erro abaixo de um campo e (re)dispara o tremor de erro.
   * @param {string} idErro - id do elemento que contém a mensagem
   * @param {string} mensagem
   */
  function mostrarErro(idErro, mensagem) {
    if (modoTempoReal) {
      return;
    }
    var alvo = documento.getElementById(idErro);
    if (!alvo) {
      return;
    }
    alvo.textContent = mensagem;
    alvo.hidden = false;
    var campo = campoDoErro(idErro);
    if (campo) {
      campo.classList.remove("is-error");
      void campo.offsetWidth; /* força reflow para a animação repetir */
      campo.classList.add("is-error");
    }
  }

  /**
   * Limpa e esconde a mensagem de erro de um campo.
   * @param {string} idErro
   */
  function limparErro(idErro) {
    var alvo = documento.getElementById(idErro);
    if (!alvo) {
      return;
    }
    alvo.textContent = "";
    alvo.hidden = true;
    var campo = campoDoErro(idErro);
    if (campo) {
      campo.classList.remove("is-error");
    }
  }

  /**
   * Valida um campo numérico e atualiza aria-invalid + mensagem inline.
   * @returns {{ ok: boolean, valor: number, erro: string }}
   */
  function validarCampoNumerico(input, idErro, opcoes) {
    var resultado = validarNumero(input.value, opcoes);
    if (modoTempoReal) {
      return resultado;
    }
    if (resultado.ok) {
      input.removeAttribute("aria-invalid");
      limparErro(idErro);
    } else {
      input.setAttribute("aria-invalid", "true");
      mostrarErro(idErro, resultado.erro);
    }
    return resultado;
  }

  /**
   * Remove o estado de erro de um campo (usado enquanto o usuário corrige).
   */
  function limparCampo(campo, idErro) {
    campo.removeAttribute("aria-invalid");
    limparErro(idErro);
  }

  /**
   * Marca ou desmarca um conjunto de radios como inválido.
   */
  function definirInvalidos(elementos, invalido) {
    Array.prototype.forEach.call(elementos, function (el) {
      if (invalido) {
        el.setAttribute("aria-invalid", "true");
      } else {
        el.removeAttribute("aria-invalid");
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* localStorage (tolerante a navegação privada / armazenamento cheio)  */
  /* ------------------------------------------------------------------ */

  function salvar(chave, valor) {
    try {
      global.localStorage.setItem(chave, String(valor));
      return true;
    } catch (erro) {
      return false;
    }
  }

  function carregar(chave) {
    try {
      return global.localStorage.getItem(chave);
    } catch (erro) {
      return null;
    }
  }

  function salvarJSON(chave, objeto) {
    return salvar(chave, JSON.stringify(objeto));
  }

  function carregarJSON(chave) {
    var texto = carregar(chave);
    if (!texto) {
      return null;
    }
    try {
      return JSON.parse(texto);
    } catch (erro) {
      return null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Perfil salvo (reaproveitado pelas calculadoras)                    */
  /* ------------------------------------------------------------------ */

  /* Tetos de sanidade iguais aos da validação dos formulários */
  var LIMITES_PERFIL = { idadeMax: 120, pesoMax: 400, alturaMax: 250 };

  /**
   * Limpa o perfil salvo: mantém só os campos conhecidos dentro dos limites
   * de sanidade. Retorna null quando nada é aproveitável.
   * @param {*} perfil
   * @returns {{ sexo?: string, idade?: number, peso?: number, altura?: number, atividade?: string } | null}
   */
  function sanearPerfil(perfil) {
    if (!perfil || typeof perfil !== "object") {
      return null;
    }
    var limpo = {};
    if (perfil.sexo === "masculino" || perfil.sexo === "feminino") {
      limpo.sexo = perfil.sexo;
    }
    if (Number.isInteger(perfil.idade) && perfil.idade >= 0 && perfil.idade <= LIMITES_PERFIL.idadeMax) {
      limpo.idade = perfil.idade;
    }
    if (typeof perfil.peso === "number" && isFinite(perfil.peso) && perfil.peso > 0 && perfil.peso <= LIMITES_PERFIL.pesoMax) {
      limpo.peso = perfil.peso;
    }
    if (Number.isInteger(perfil.altura) && perfil.altura > 0 && perfil.altura <= LIMITES_PERFIL.alturaMax) {
      limpo.altura = perfil.altura;
    }
    if (typeof perfil.atividade === "string" && perfil.atividade !== "") {
      limpo.atividade = perfil.atividade;
    }
    return Object.keys(limpo).length ? limpo : null;
  }

  /**
   * Preenche os campos indicados com o perfil salvo na calculadora de metabolismo.
   * `campos` aceita: sexo (elemento <form> com os radios), idade, peso e altura
   * (inputs) e atividade (select). Campos ausentes ou sem valor válido são ignorados.
   * @param {{ sexo?: HTMLFormElement, idade?: HTMLInputElement, peso?: HTMLInputElement, altura?: HTMLInputElement, atividade?: HTMLSelectElement }} campos
   * @returns {boolean} true se preencheu ao menos um campo
   */
  function restaurarPerfil(campos) {
    if (!documento || !campos) {
      return false;
    }
    var perfil = sanearPerfil(carregarJSON("perfil"));
    if (!perfil) {
      return false;
    }
    var preencheu = false;

    if (campos.sexo && perfil.sexo) {
      var radio = campos.sexo.querySelector('input[name="sexo"][value="' + perfil.sexo + '"]');
      if (radio) {
        radio.checked = true;
        preencheu = true;
      }
    }
    ["idade", "peso", "altura"].forEach(function (chave) {
      var input = campos[chave];
      if (!input || perfil[chave] === undefined) {
        return;
      }
      input.value = String(perfil[chave]);
      /* Avisa a página e as conversões de unidade (dicas abaixo dos campos) */
      input.dispatchEvent(new global.Event("input", { bubbles: true }));
      preencheu = true;
    });
    if (campos.atividade && perfil.atividade) {
      var temOpcao = Array.prototype.some.call(campos.atividade.options || [], function (opcao) {
        return opcao.value === perfil.atividade;
      });
      if (temOpcao) {
        campos.atividade.value = perfil.atividade;
        preencheu = true;
      }
    }
    return preencheu;
  }

  /* ------------------------------------------------------------------ */
  /* Área de transferência                                              */
  /* ------------------------------------------------------------------ */

  function copiarTextoAlternativo(texto) {
    var focoAnterior = documento.activeElement;
    try {
      var area = documento.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.setAttribute("aria-hidden", "true");
      area.tabIndex = -1;
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "0";
      area.style.opacity = "0";
      documento.body.appendChild(area);
      area.focus();
      area.select();
      var copiou = documento.execCommand("copy");
      documento.body.removeChild(area);
      return copiou;
    } catch (erro) {
      return false;
    } finally {
      /* Devolve o foco ao controle que iniciou a cópia */
      if (focoAnterior && typeof focoAnterior.focus === "function") {
        focoAnterior.focus();
      }
    }
  }

  /**
   * Copia texto para a área de transferência.
   * @param {string} texto
   * @returns {Promise<boolean>} true se copiou
   */
  function copiarTexto(texto) {
    var temClipboard =
      global.navigator &&
      global.navigator.clipboard &&
      typeof global.navigator.clipboard.writeText === "function";

    if (temClipboard) {
      return global.navigator.clipboard.writeText(texto).then(
        function () {
          return true;
        },
        function () {
          return copiarTextoAlternativo(texto);
        }
      );
    }
    return Promise.resolve(copiarTextoAlternativo(texto));
  }

  /* ------------------------------------------------------------------ */
  /* Tema claro / escuro                                                */
  /* ------------------------------------------------------------------ */

  var CHAVE_TEMA = "tema";

  function temaAtual() {
    return documento.documentElement.getAttribute("data-tema") === "escuro" ? "escuro" : "claro";
  }

  function temaDoSistema() {
    return typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-color-scheme: dark)").matches
      ? "escuro"
      : "claro";
  }

  /* Aplica o tema no <html>, atualiza a cor do navegador e os botões */
  function aplicarTema(tema) {
    documento.documentElement.setAttribute("data-tema", tema);
    var meta = documento.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", tema === "escuro" ? "#0b1220" : "#e8f2f4");
    }
    Array.prototype.forEach.call(documento.querySelectorAll("[data-tema-toggle]"), function (botao) {
      var escuro = tema === "escuro";
      /* Nome acessível fixo ("Modo escuro") + aria-pressed indicam o estado; o title descreve a ação */
      botao.setAttribute("aria-pressed", String(escuro));
      botao.setAttribute("title", escuro ? "Ativar modo claro" : "Ativar modo escuro");
    });
  }

  function alternarTema() {
    var novo = temaAtual() === "escuro" ? "claro" : "escuro";
    function aplicar() {
      aplicarTema(novo);
      salvar(CHAVE_TEMA, novo);
    }
    var reduzir =
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Cross-fade único da página (transitions.dev: troca de tema nunca anima componente por componente) */
    if (typeof documento.startViewTransition === "function" && !reduzir) {
      documento.startViewTransition(aplicar);
    } else {
      aplicar();
    }
  }

  function iniciarTema() {
    var salvo = carregar(CHAVE_TEMA);
    var inicial = salvo === "claro" || salvo === "escuro" ? salvo : temaDoSistema();
    aplicarTema(documento.documentElement.hasAttribute("data-tema") ? temaAtual() : inicial);

    Array.prototype.forEach.call(documento.querySelectorAll("[data-tema-toggle]"), function (botao) {
      botao.addEventListener("click", alternarTema);
    });

    /* Enquanto o usuário não escolher manualmente, acompanha o sistema */
    if (typeof global.matchMedia === "function") {
      var consulta = global.matchMedia("(prefers-color-scheme: dark)");
      var aoMudarSistema = function (evento) {
        var escolha = carregar(CHAVE_TEMA);
        if (escolha !== "claro" && escolha !== "escuro") {
          aplicarTema(evento.matches ? "escuro" : "claro");
        }
      };
      if (typeof consulta.addEventListener === "function") {
        consulta.addEventListener("change", aoMudarSistema);
      } else if (typeof consulta.addListener === "function") {
        consulta.addListener(aoMudarSistema);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Stepper (−/+ nos campos numéricos)                                 */
  /* ------------------------------------------------------------------ */

  function aplicarPasso(controle, direcao) {
    var input = controle.querySelector("input");
    if (!input) {
      return;
    }
    var passo = lerNumero(controle.getAttribute("data-passo"));
    if (!Number.isFinite(passo) || passo <= 0) {
      passo = 1;
    }
    var atual = lerNumero(input.value);
    var base = Number.isFinite(atual) ? atual : 0;
    var proximo = base + direcao * passo;
    if (proximo < 0) {
      proximo = 0;
    }
    input.value = String(arredondar(proximo, contarCasasDecimais(passo)));
    /* Dispara "input" para limpar o erro e manter o estado sincronizado */
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function iniciarSteppers() {
    Array.prototype.forEach.call(documento.querySelectorAll("[data-stepper]"), function (controle) {
      Array.prototype.forEach.call(controle.querySelectorAll("[data-stepper-acao]"), function (botao) {
        botao.addEventListener("click", function () {
          var direcao = Number(botao.getAttribute("data-stepper-acao")) === -1 ? -1 : 1;
          aplicarPasso(controle, direcao);
        });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Resultado                                                          */
  /* ------------------------------------------------------------------ */

  function prefereMenosMovimento() {
    return (
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /**
   * Torna o card de resultado visível, rola até ele, move o foco para o título
   * e dispara as animações de entrada (card, números e barras).
   * A página deve preencher os textos e larguras ANTES de chamar esta função.
   * @param {HTMLElement} container
   * @param {{ semRolagem?: boolean }} [opcoes]
   */
  function revelarResultado(container, opcoes) {
    opcoes = opcoes || {};
    if (modoTempoReal) {
      /* Atualização ao vivo: mostra o card sem rolar, focar ou reanimar */
      container.hidden = false;
      return;
    }
    var estavaOculto = container.hidden;
    var barras = container.querySelectorAll("[data-barra]");

    /* Na primeira exibição as barras começam em zero e crescem até o valor definido */
    if (estavaOculto) {
      Array.prototype.forEach.call(barras, function (barra) {
        barra.dataset.alvo = barra.style.width || "0%";
        barra.style.width = "0%";
      });
      container.hidden = false;
    }

    /* Reinicia a animação de entrada do card */
    container.classList.remove("aparecer");
    void container.offsetWidth;
    container.classList.add("aparecer");

    /* Pop-in sequencial dos números (o leitor de tela lê o valor final uma vez) */
    var numeros = container.querySelectorAll(".resultado-numero, [data-numero]");
    Array.prototype.forEach.call(numeros, function (numero, indice) {
      numero.style.setProperty("--pop-i", String(Math.min(indice, 6)));
      numero.classList.remove("numero-pop");
      void numero.offsetWidth;
      numero.classList.add("numero-pop");
    });

    /* Barras: crescem após a pintura inicial do card */
    if (estavaOculto && barras.length) {
      global.requestAnimationFrame(function () {
        global.requestAnimationFrame(function () {
          Array.prototype.forEach.call(barras, function (barra) {
            if (barra.dataset.alvo) {
              barra.style.width = barra.dataset.alvo;
            }
          });
        });
      });
    }

    if (!opcoes.semRolagem) {
      container.scrollIntoView({
        behavior: prefereMenosMovimento() ? "auto" : "smooth",
        block: "start",
      });
    }

    var titulo = container.querySelector("[data-resultado-titulo]");
    if (titulo) {
      titulo.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Comportamentos comuns às páginas                                   */
  /* ------------------------------------------------------------------ */

  /* Preenche o ano atual em todos os elementos [data-ano-atual] */
  function iniciarAnoAtual() {
    var ano = String(new Date().getFullYear());
    Array.prototype.forEach.call(documento.querySelectorAll("[data-ano-atual]"), function (el) {
      el.textContent = ano;
    });
  }

  /* Sombra discreta no cabeçalho depois de rolar a página */
  function iniciarCabecalhoRolagem() {
    var cabecalho = documento.querySelector(".site-header");
    if (!cabecalho) {
      return;
    }
    var pendente = false;
    function atualizar() {
      cabecalho.setAttribute("data-rolagem", String((global.scrollY || 0) > 8));
      pendente = false;
    }
    global.addEventListener(
      "scroll",
      function () {
        if (!pendente) {
          pendente = true;
          global.requestAnimationFrame(atualizar);
        }
      },
      { passive: true }
    );
    atualizar();
  }

  /* Abre/fecha o menu de navegação em telas pequenas (painel animado) */
  function iniciarMenuMobile() {
    var botao = documento.getElementById("menu-btn");
    var menu = documento.getElementById("menu-principal");
    if (!botao || !menu) {
      return;
    }

    function definirMenu(aberto) {
      botao.setAttribute("aria-expanded", String(aberto));
      botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
      menu.setAttribute("data-aberto", String(aberto));
    }

    definirMenu(false);
    botao.addEventListener("click", function () {
      var abrindo = botao.getAttribute("aria-expanded") !== "true";
      definirMenu(abrindo);
      /* Ao abrir, leva o foco para o primeiro link: o menu vem antes do botão no DOM */
      if (abrindo) {
        var primeiroLink = menu.querySelector("a");
        if (primeiroLink) {
          primeiroLink.focus();
        }
      }
    });

    documento.addEventListener("click", function (evento) {
      if (botao.getAttribute("aria-expanded") !== "true") {
        return;
      }
      if (!menu.contains(evento.target) && !botao.contains(evento.target)) {
        definirMenu(false);
      }
    });

    documento.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && botao.getAttribute("aria-expanded") === "true") {
        definirMenu(false);
        botao.focus();
      }
    });

    menu.addEventListener("click", function (evento) {
      if (evento.target.closest && evento.target.closest("a")) {
        definirMenu(false);
      }
    });

    if (typeof global.matchMedia === "function") {
      var consultaDesktop = global.matchMedia("(min-width: 768px)");
      var aoMudarTela = function (evento) {
        if (evento.matches) {
          definirMenu(false);
        }
      };
      if (typeof consultaDesktop.addEventListener === "function") {
        consultaDesktop.addEventListener("change", aoMudarTela);
      } else if (typeof consultaDesktop.addListener === "function") {
        consultaDesktop.addListener(aoMudarTela);
      }
    }
  }

  /* Acordeão das perguntas frequentes (expansão via grid-template-rows) */
  function iniciarAccordions() {
    Array.prototype.forEach.call(documento.querySelectorAll(".acc-item"), function (item) {
      var cabecalho = item.querySelector(".acc-head");
      var painel = item.querySelector(".acc-panel");
      if (!cabecalho || !painel) {
        return;
      }
      function definir(aberto) {
        item.setAttribute("data-open", String(aberto));
        cabecalho.setAttribute("aria-expanded", String(aberto));
        if (aberto) {
          painel.removeAttribute("inert");
        } else {
          painel.setAttribute("inert", "");
        }
      }
      definir(item.getAttribute("data-open") === "true");
      cabecalho.addEventListener("click", function () {
        definir(item.getAttribute("data-open") !== "true");
      });
    });
  }

  /* Revela elementos marcados com [data-reveal] quando entram na tela.
     Só vale para o que está abaixo da dobra: o que já aparece na primeira
     pintura nunca é escondido nem animado. */
  function iniciarRevelacoes() {
    var alvos = documento.querySelectorAll("[data-reveal]");
    if (!alvos.length || prefereMenosMovimento() || !("IntersectionObserver" in global)) {
      return;
    }
    var alturaJanela = global.innerHeight || documento.documentElement.clientHeight;
    var abaixoDaDobra = [];
    Array.prototype.forEach.call(alvos, function (el) {
      if (el.getBoundingClientRect().top > alturaJanela + 12) {
        abaixoDaDobra.push(el);
      }
    });
    if (!abaixoDaDobra.length) {
      return;
    }

    documento.documentElement.classList.add("js-revelar");
    Array.prototype.forEach.call(abaixoDaDobra, function (el) {
      el.classList.add("reveal-alvo");
    });

    var observador = new global.IntersectionObserver(
      function (entradas) {
        /* Ordena pela posição na página e aplica um atraso em cascata (75 ms por card, até 375 ms) */
        var visiveis = entradas
          .filter(function (entrada) { return entrada.isIntersecting; })
          .map(function (entrada) { return entrada.target; });
        visiveis.sort(function (a, b) {
          return a.compareDocumentPosition(b) & 4 ? -1 : 1;
        });
        visiveis.forEach(function (el, indice) {
          el.style.setProperty("--reveal-delay", Math.min(indice, 5) * 75 + "ms");
          el.classList.add("revelado");
          observador.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.06 }
    );
    Array.prototype.forEach.call(abaixoDaDobra, function (el) {
      observador.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Pill deslizante da navegação (Home · Ferramentas · Meu painel · Sobre) */
  /* ------------------------------------------------------------------ */

  function iniciarIndicadorNav() {
    var nav = documento.getElementById("menu-principal");
    var lista = nav ? nav.querySelector("[data-nav-lista]") : null;
    var indicador = nav ? nav.querySelector(".nav-indicador") : null;
    if (!lista || !indicador) {
      return;
    }
    var links = Array.prototype.slice.call(lista.querySelectorAll(".nav-link"));
    if (!links.length) {
      return;
    }

    documento.documentElement.classList.add("js-nav");

    var linkPagina = lista.querySelector(".nav-link[aria-current]") || null;
    var linkFerramentas = links.filter(function (l) {
      return (l.getAttribute("href") || "").indexOf("#ferramentas") !== -1;
    })[0] || null;
    var secaoFerramentas = documento.getElementById("ferramentas");
    /* Só há "spy" de rolagem na home (onde fica a âncora #ferramentas) */
    var temSpy = !!(secaoFerramentas && linkFerramentas && linkPagina && linkPagina.getAttribute("href") === "index.html");
    var alvoAtual = linkPagina;
    var temIndicador = false;

    function linkFocado() {
      var ativo = documento.activeElement;
      return ativo && lista.contains(ativo) && ativo.classList.contains("nav-link") ? ativo : null;
    }

    function aplicarRealce(link) {
      Array.prototype.forEach.call(links, function (l) {
        if (l === link) {
          l.setAttribute("data-realce", "true");
        } else {
          l.removeAttribute("data-realce");
        }
      });
    }

    function esconderIndicador() {
      indicador.setAttribute("data-visivel", "false");
      Array.prototype.forEach.call(links, function (l) {
        l.removeAttribute("data-realce");
      });
    }

    /* Usa offsets de layout (e não getBoundingClientRect) para ignorar animações de translate dos links */
    function posicionar(link, animar) {
      if (!link) {
        esconderIndicador();
        return;
      }
      var item = link.closest ? link.closest(".nav-item") : null;
      var x = (item ? item.offsetLeft : 0) + link.offsetLeft;
      var y = (item ? item.offsetTop : 0) + link.offsetTop;
      var w = link.offsetWidth;
      var h = link.offsetHeight;
      if (!w && !h) {
        return; /* menu mobile fechado */
      }
      if (!animar && temIndicador) {
        indicador.style.transition = "none";
      }
      indicador.style.width = w + "px";
      indicador.style.height = h + "px";
      indicador.style.transform = "translate(" + x + "px," + y + "px)";
      if (!animar && temIndicador) {
        void indicador.offsetWidth;
        indicador.style.transition = "";
      }
      temIndicador = true;
      indicador.setAttribute("data-visivel", "true");
      aplicarRealce(link);
    }

    function moverPara(link, animar) {
      posicionar(link || alvoAtual, animar !== false);
    }

    /* Posição inicial, sem animação (páginas institucionais sem item atual deixam o pill oculto) */
    if (alvoAtual) {
      posicionar(alvoAtual, false);
    } else {
      esconderIndicador();
    }

    links.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        if (typeof global.matchMedia === "function" && global.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          moverPara(link);
        }
      });
      link.addEventListener("focus", function () {
        moverPara(link);
      });
    });

    lista.addEventListener("mouseleave", function () {
      if (!linkFocado()) {
        moverPara(null);
      }
    });

    nav.addEventListener("focusout", function (evento) {
      if (!nav.contains(evento.relatedTarget)) {
        moverPara(null);
      }
    });

    /* Atualiza o item destacado conforme a seção de ferramentas entra ou sai da tela */
    function atualizarSpy() {
      if (!temSpy) {
        return;
      }
      var ret = secaoFerramentas.getBoundingClientRect();
      var naSecao = ret.top <= 160 && ret.bottom > 200;
      var novoAlvo = naSecao ? linkFerramentas : linkPagina;
      if (novoAlvo !== alvoAtual) {
        alvoAtual = novoAlvo;
        if (!linkFocado() && !(typeof global.matchMedia === "function" && global.matchMedia("(hover: hover) and (pointer: fine)").matches && nav.matches(":hover"))) {
          moverPara(alvoAtual);
        }
      }
    }

    if (temSpy) {
      var pendenteSpy = false;
      global.addEventListener("scroll", function () {
        if (!pendenteSpy) {
          pendenteSpy = true;
          global.requestAnimationFrame(function () {
            atualizarSpy();
            pendenteSpy = false;
          });
        }
      }, { passive: true });
      atualizarSpy();
    }

    /* O menu mobile (mesmo DOM) muda de tamanho ao abrir/fechar: reposiciona o pill */
    if (typeof global.MutationObserver === "function") {
      new global.MutationObserver(function () {
        if (nav.getAttribute("data-aberto") === "false") {
          aplicarRealce(alvoAtual);
          posicionar(alvoAtual, false);
        } else {
          posicionar(linkFocado() || alvoAtual, false);
        }
      }).observe(nav, { attributes: true, attributeFilter: ["data-aberto"] });
    }

    /* Recalcula ao redimensionar ou quando a fonte/layout muda */
    var aoRedimensionar = function () {
      posicionar(linkFocado() || alvoAtual, false);
    };
    global.addEventListener("resize", aoRedimensionar);
    if (typeof global.ResizeObserver === "function") {
      new global.ResizeObserver(aoRedimensionar).observe(lista);
    }
    global.addEventListener("pageshow", aoRedimensionar);
  }

  /* ------------------------------------------------------------------ */
  /* Conversões de unidades exibidas abaixo dos campos (kg↔lb, cm↔pés/pol) */
  /* ------------------------------------------------------------------ */

  function iniciarConversoes() {
    var NC = global.NutriCalc;
    if (!NC) {
      return;
    }
    Array.prototype.forEach.call(documento.querySelectorAll("[data-conversao]"), function (dica) {
      var input = documento.getElementById(dica.getAttribute("data-conversao-para"));
      if (!input) {
        return;
      }
      var tipo = dica.getAttribute("data-conversao");
      function atualizar() {
        var valor = lerNumero(input.value);
        if (!isFinite(valor) || valor <= 0) {
          dica.textContent = "";
          dica.hidden = true;
          return;
        }
        if (tipo === "peso") {
          dica.textContent = "≈ " + formatarNumero(NC.kgParaLb(valor), 1) + " lb";
        } else if (tipo === "altura") {
          var pesPol = NC.cmParaPesPolegadas(valor);
          dica.textContent = "≈ " + pesPol.pes + " pés e " + formatarNumero(pesPol.polegadas, 1) + " pol";
        } else {
          dica.textContent = "≈ " + formatarNumero(NC.cmParaPolegadas(valor), 1) + " pol";
        }
        dica.hidden = false;
      }
      input.addEventListener("input", atualizar);
      atualizar();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Copiar / compartilhar resultado de qualquer calculadora            */
  /* ------------------------------------------------------------------ */

  function anunciarEm(elemento, mensagem) {
    if (!elemento) {
      return;
    }
    elemento.textContent = "";
    global.requestAnimationFrame(function () {
      elemento.textContent = mensagem;
    });
  }

  function iniciarCopiaResultados() {
    Array.prototype.forEach.call(documento.querySelectorAll("[data-copiar-resultado]"), function (botao) {
      var container = botao.closest(".resultado");
      if (!container) {
        return;
      }
      botao.addEventListener("click", function () {
        var resumo = container.querySelector("[data-resumo-resultado]");
        var texto = resumo ? resumo.textContent.trim() : "";
        if (!texto) {
          return;
        }
        global.clearTimeout(botao._timerCopia);
        copiarTexto(texto).then(function (copiou) {
          anunciarEm(
            container.querySelector("[data-status-copia]"),
            copiou ? "Resultado copiado para a área de transferência." : "Não foi possível copiar. Selecione os valores manualmente."
          );
          if (copiou) {
            botao.setAttribute("data-copiado", "true");
            botao._timerCopia = global.setTimeout(function () {
              botao.setAttribute("data-copiado", "false");
            }, 2200);
          }
        });
      });
    });

    var temShare = !!(global.navigator && typeof global.navigator.share === "function");
    Array.prototype.forEach.call(documento.querySelectorAll("[data-compartilhar-resultado]"), function (botao) {
      if (!temShare) {
        return;
      }
      botao.hidden = false;
      botao.addEventListener("click", function () {
        var container = botao.closest(".resultado");
        var resumo = container.querySelector("[data-resumo-resultado]");
        var texto = resumo ? resumo.textContent.trim() : "";
        if (!texto) {
          return;
        }
        global.navigator.share({ title: documento.title, text: texto }).then(function () {
          anunciarEm(container.querySelector("[data-status-copia]"), "Resultado compartilhado.");
        }).catch(function (erro) {
          if (erro && erro.name === "AbortError") {
            return;
          }
          anunciarEm(container.querySelector("[data-status-copia]"), "Não foi possível compartilhar neste dispositivo.");
        });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Busca e filtro de categorias na home                               */
  /* ------------------------------------------------------------------ */

  function normalizarTexto(texto) {
    return String(texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function iniciarBuscaFerramentas() {
    var campo = documento.getElementById("busca-calculadora");
    var lista = documento.getElementById("lista-ferramentas");
    if (!campo || !lista) {
      return;
    }
    var chips = Array.prototype.slice.call(documento.querySelectorAll("[data-filtro]"));
    var vazio = documento.getElementById("busca-vazio");
    var status = documento.getElementById("busca-status");
    var cards = Array.prototype.slice.call(lista.querySelectorAll(".tool-card"));
    var total = cards.length;
    var categoria = "todas";

    cards.forEach(function (card) {
      card.dataset.textoBusca = normalizarTexto(card.textContent);
    });

    function aplicar() {
      var termo = normalizarTexto(campo.value.trim());
      var visiveis = 0;
      cards.forEach(function (card) {
        var okCategoria = categoria === "todas" || card.getAttribute("data-categoria") === categoria;
        var okTermo = termo === "" || card.dataset.textoBusca.indexOf(termo) !== -1;
        var mostrar = okCategoria && okTermo;
        card.hidden = !mostrar;
        if (mostrar) {
          visiveis += 1;
        }
      });
      if (status) {
        status.textContent = visiveis === total
          ? "Mostrando todas as " + total + " calculadoras."
          : "Mostrando " + visiveis + " de " + total + " calculadoras.";
      }
      lista.hidden = visiveis === 0;
      if (vazio) {
        vazio.hidden = visiveis !== 0;
      }
    }

    campo.addEventListener("input", aplicar);
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        categoria = chip.getAttribute("data-filtro") || "todas";
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        aplicar();
      });
    });

    var limpar = documento.getElementById("busca-limpar");
    if (limpar) {
      limpar.addEventListener("click", function () {
        campo.value = "";
        categoria = "todas";
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", String(c.getAttribute("data-filtro") === "todas"));
        });
        aplicar();
        campo.focus();
      });
    }
    aplicar();
  }

  /* PWA: registra o service worker (offline após o primeiro carregamento) */
  function iniciarServiceWorker() {
    if (!global.navigator || !("serviceWorker" in global.navigator)) {
      return;
    }
    if (!/^https?:$/.test(global.location.protocol)) {
      return;
    }
    global.addEventListener("load", function () {
      global.navigator.serviceWorker.register("sw.js").catch(function () {
        /* sem service worker o site continua funcionando normalmente */
      });
    });
  }

  /* Sincroniza as barras horizontais (range) com os campos numéricos */
  function iniciarSliders() {
    Array.prototype.forEach.call(documento.querySelectorAll("[data-slider-for]"), function (slider) {
      var input = documento.getElementById(slider.getAttribute("data-slider-for"));
      if (!input) {
        return;
      }
      function pintarTrilha() {
        var min = Number(slider.min);
        var max = Number(slider.max);
        var valor = Number(slider.value);
        if (isFinite(min) && isFinite(max) && max > min && isFinite(valor)) {
          slider.style.setProperty("--preenchido", (((valor - min) / (max - min)) * 100).toFixed(1) + "%");
        }
      }
      function refletirCampo() {
        if (input.value === "") {
          return;
        }
        var valor = lerNumero(input.value);
        if (!isFinite(valor)) {
          return;
        }
        var min = Number(slider.min);
        var max = Number(slider.max);
        slider.value = String(Math.min(max, Math.max(min, valor)));
        pintarTrilha();
      }
      function arrastar() {
        input.value = slider.value;
        pintarTrilha();
        input.dispatchEvent(new global.Event("input", { bubbles: true }));
      }
      input.addEventListener("input", refletirCampo);
      slider.addEventListener("input", arrastar);
      slider.addEventListener("change", arrastar);
      refletirCampo();
      pintarTrilha();
    });
  }

  /* Resultado em tempo real: quando todos os campos obrigatórios estão
     preenchidos, recalcula silenciosamente a cada alteração. */
  function iniciarTempoReal() {
    Array.prototype.forEach.call(documento.querySelectorAll('form[id^="form-"]'), function (form) {
      if (form.id === "form-contato") {
        return;
      }
      var agendado = null;
      function pronto() {
        var controles = form.querySelectorAll("input[required], select[required], textarea[required]");
        for (var i = 0; i < controles.length; i++) {
          var c = controles[i];
          if (c.type === "radio") {
            if (!form.querySelector('input[name="' + c.name + '"]:checked')) {
              return false;
            }
          } else if (c.type === "checkbox") {
            if (!c.checked) {
              return false;
            }
          } else if (c.disabled || c.type === "range") {
            continue;
          } else if (c.offsetParent === null) {
            continue; /* campo oculto no momento (ex.: quadril para homens) */
          } else if (String(c.value).trim() === "") {
            return false;
          }
        }
        return true;
      }
      function disparar() {
        if (!pronto()) {
          return;
        }
        global.clearTimeout(agendado);
        agendado = global.setTimeout(function () {
          if (!pronto()) {
            return;
          }
          modoTempoReal = true;
          try {
            form.dispatchEvent(new global.Event("submit", { bubbles: true, cancelable: true }));
          } finally {
            modoTempoReal = false;
          }
        }, 0);
      }
      form.addEventListener("input", disparar);
      form.addEventListener("change", disparar);
    });
  }

  function iniciarComum() {
    iniciarTema();
    iniciarAnoAtual();
    iniciarCabecalhoRolagem();
    iniciarMenuMobile();
    iniciarIndicadorNav();
    iniciarSteppers();
    iniciarConversoes();
    iniciarSliders();
    iniciarTempoReal();
    iniciarAccordions();
    iniciarRevelacoes();
    iniciarCopiaResultados();
    iniciarBuscaFerramentas();
    iniciarServiceWorker();
  }

  /* No navegador, inicializa assim que o DOM estiver pronto.
     Sem documento (testes no Node), apenas expõe as funções. */
  if (documento) {
    if (documento.readyState === "loading") {
      documento.addEventListener("DOMContentLoaded", iniciarComum);
    } else {
      iniciarComum();
    }
  }

  global.NutriUI = {
    formatarNumero: formatarNumero,
    lerNumero: lerNumero,
    contarCasasDecimais: contarCasasDecimais,
    arredondar: arredondar,
    validarNumero: validarNumero,
    mostrarErro: mostrarErro,
    limparErro: limparErro,
    validarCampoNumerico: validarCampoNumerico,
    limparCampo: limparCampo,
    definirInvalidos: definirInvalidos,
    salvar: salvar,
    carregar: carregar,
    salvarJSON: salvarJSON,
    carregarJSON: carregarJSON,
    sanearPerfil: sanearPerfil,
    restaurarPerfil: restaurarPerfil,
    copiarTexto: copiarTexto,
    revelarResultado: revelarResultado,
    emTempoReal: function () { return modoTempoReal; },
    iniciarSliders: iniciarSliders,
    iniciarTempoReal: iniciarTempoReal,
    temaAtual: temaAtual,
    aplicarTema: aplicarTema,
  };
})(typeof window !== "undefined" ? window : this);
