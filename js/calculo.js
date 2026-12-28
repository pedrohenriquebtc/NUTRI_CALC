/*
 * calculo.js — funções puras de cálculo do Nutri Calc
 *
 * Não acessa o DOM, não usa localStorage e não faz requisições:
 * recebe números, devolve números/objetos. Assim pode ser testada no Node
 * (tests/calculo.test.js) e reutilizada por qualquer página.
 *
 * No navegador as funções ficam em window.NutriCalc.
 */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.NutriCalc = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* Fatores de atividade física usados no TDEE (chave = value do <select>) */
  var FATORES_ATIVIDADE = Object.freeze({
    sedentario: 1.2,
    leve: 1.375,
    moderado: 1.55,
    muito: 1.725,
    extremo: 1.9,
  });

  /* Fatores de objetivo usados nas metas de macronutrientes (chave = value do <select>) */
  var FATORES_OBJETIVO = Object.freeze({
    emagrecimento_agressivo: 0.75,
    emagrecimento_moderado: 0.85,
    manutencao: 1.0,
    ganho_limpo: 1.1,
    ganho_agressivo: 1.2,
  });

  /* Quantidade de calorias por grama de cada macronutriente */
  var KCAL_POR_GRAMACAO = Object.freeze({ proteina: 4, carboidrato: 4, gordura: 9 });

  /* Gordura recomendada (g/kg) e mínimo usado quando as calorias são insuficientes */
  var GORDURA_PADRAO_G_POR_KG = 0.8;
  var GORDURA_MINIMA_G_POR_KG = 0.5;

  /* Perfis de proteína diária (g/kg de peso/dia) e seus rótulos */
  var PERFIS_PROTEINA = Object.freeze({
    saudavel: { minimoPorKg: 0.8, maximoPorKg: 0.8, rotulo: "Adulto saudável (RDA)" },
    idoso: { minimoPorKg: 1.0, maximoPorKg: 1.2, rotulo: "Idoso (65 anos ou mais)" },
    ativo: { minimoPorKg: 1.4, maximoPorKg: 2.0, rotulo: "Adulto fisicamente ativo" },
    hipertrofia: { minimoPorKg: 1.6, maximoPorKg: 2.2, rotulo: "Ganho de massa com treino de força" },
    emagrecimento: { minimoPorKg: 1.6, maximoPorKg: 2.4, rotulo: "Emagrecimento com treino de força" },
  });

  /* Atividades e valores de MET — 2024 Adult Compendium of Physical Activities */
  var ATIVIDADES_MET = Object.freeze({
    caminhada_leve: { met: 3.0, rotulo: "Caminhada leve (4 km/h)" },
    caminhada_rapida: { met: 4.8, rotulo: "Caminhada rápida (5,6 km/h)" },
    corrida_8: { met: 8.5, rotulo: "Corrida (8 km/h)" },
    corrida_10: { met: 9.3, rotulo: "Corrida (10 km/h)" },
    ciclismo_moderado: { met: 7.0, rotulo: "Ciclismo moderado (autosselecionado)" },
    natacao_moderada: { met: 5.8, rotulo: "Natação moderada (crawl)" },
    musculacao_moderada: { met: 3.5, rotulo: "Musculação moderada" },
    musculacao_intensa: { met: 6.0, rotulo: "Musculação intensa" },
    yoga: { met: 2.3, rotulo: "Yoga (Hatha)" },
    pilates: { met: 2.8, rotulo: "Pilates" },
    danca_aerobica: { met: 7.3, rotulo: "Dança / aeróbica" },
    pular_corda: { met: 11.8, rotulo: "Pular corda (moderado)" },
    futebol: { met: 7.0, rotulo: "Futebol recreativo" },
    basquete: { met: 7.5, rotulo: "Basquete" },
    limpeza_domestica: { met: 3.3, rotulo: "Limpeza doméstica (moderada)" },
  });

  /* Categorias de gordura corporal da ACE (limites superiores em %) */
  var GORDURA_CORPORAL_ACE = Object.freeze({
    masculino: { essencialMin: 2, essencialMax: 5, atletaMax: 13, boaFormaMax: 17, mediaMax: 24 },
    feminino: { essencialMin: 10, essencialMax: 13, atletaMax: 20, boaFormaMax: 24, mediaMax: 31 },
  });

  /**
   * Taxa Metabólica Basal (kcal/dia) pela equação de Mifflin-St Jeor.
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} pesoKg - peso em quilogramas
   * @param {number} alturaCm - altura em centímetros
   * @param {number} idade - idade em anos
   * @returns {number} TMB em kcal/dia (sem arredondar)
   */
  function calcularTMB(sexo, pesoKg, alturaCm, idade) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    var base = 10 * pesoKg + 6.25 * alturaCm - 5 * idade;
    return sexo === "masculino" ? base + 5 : base - 161;
  }

  /**
   * Taxa Metabólica Basal (kcal/dia) pela equação de Harris-Benedict revisada
   * (Roza & Shizgal, 1984).
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} pesoKg - peso em quilogramas
   * @param {number} alturaCm - altura em centímetros
   * @param {number} idade - idade em anos
   * @returns {number} TMB em kcal/dia (sem arredondar)
   */
  function calcularTMBHarrisBenedict(sexo, pesoKg, alturaCm, idade) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    return sexo === "masculino"
      ? 88.362 + 13.397 * pesoKg + 4.799 * alturaCm - 5.677 * idade
      : 447.593 + 9.247 * pesoKg + 3.098 * alturaCm - 4.330 * idade;
  }

  /**
   * Gasto Energético Diário Total (kcal/dia).
   *
   * @param {number} tmb - TMB em kcal/dia
   * @param {number} fatorAtividade - um dos valores de FATORES_ATIVIDADE
   * @returns {number} TDEE em kcal/dia
   */
  function calcularTDEE(tmb, fatorAtividade) {
    return tmb * fatorAtividade;
  }

  /**
   * Metas diárias de macronutrientes a partir do TDEE.
   *
   * Regras:
   * 1. calorias-alvo = TDEE × fator do objetivo
   * 2. proteína (g) = peso × g/kg
   * 3. gordura (g) = peso × 0,8 (ou peso × 0,5 se os carboidratos ficarem negativos)
   * 4. carboidratos (g) = calorias restantes ÷ 4
   *
   * Se nem com a gordura mínima sobrar caloria para carboidratos, o resultado
   * é marcado como inviável (viavel: false) para a interface exibir um alerta.
   */
  function calcularMacros(tdee, fatorObjetivo, pesoKg, proteinaPorKg) {
    var caloriasAlvo = tdee * fatorObjetivo;

    var proteinaG = pesoKg * proteinaPorKg;
    var caloriasProteina = proteinaG * KCAL_POR_GRAMACAO.proteina;

    var gorduraG = pesoKg * GORDURA_PADRAO_G_POR_KG;
    var gorduraAjustada = false;

    var caloriasGordura = gorduraG * KCAL_POR_GRAMACAO.gordura;
    var carboidratoG =
      (caloriasAlvo - caloriasProteina - caloriasGordura) / KCAL_POR_GRAMACAO.carboidrato;

    /* Passo 6a: carboidratos negativos → reduz a gordura para o mínimo e recalcula */
    if (carboidratoG < 0) {
      gorduraAjustada = true;
      gorduraG = pesoKg * GORDURA_MINIMA_G_POR_KG;
      caloriasGordura = gorduraG * KCAL_POR_GRAMACAO.gordura;
      carboidratoG =
        (caloriasAlvo - caloriasProteina - caloriasGordura) / KCAL_POR_GRAMACAO.carboidrato;
    }

    /* Passo 6b: ainda negativo → não há distribuição possível com esses dados */
    var viavel = carboidratoG >= 0;
    if (!viavel) {
      carboidratoG = 0;
    }

    var caloriasCarboidrato = carboidratoG * KCAL_POR_GRAMACAO.carboidrato;
    var caloriasDosMacros = caloriasProteina + caloriasCarboidrato + caloriasGordura;

    /* Percentuais calculados sobre as calorias efetivamente distribuídas nos macros */
    var percentualProteina = 0;
    var percentualCarboidrato = 0;
    var percentualGordura = 0;
    if (caloriasDosMacros > 0) {
      percentualProteina = (caloriasProteina / caloriasDosMacros) * 100;
      percentualCarboidrato = (caloriasCarboidrato / caloriasDosMacros) * 100;
      percentualGordura = (caloriasGordura / caloriasDosMacros) * 100;
    }

    return {
      caloriasAlvo: caloriasAlvo,
      proteinaG: proteinaG,
      carboidratoG: carboidratoG,
      gorduraG: gorduraG,
      caloriasProteina: caloriasProteina,
      caloriasCarboidrato: caloriasCarboidrato,
      caloriasGordura: caloriasGordura,
      percentualProteina: percentualProteina,
      percentualCarboidrato: percentualCarboidrato,
      percentualGordura: percentualGordura,
      gorduraAjustada: gorduraAjustada,
      viavel: viavel,
    };
  }

  /**
   * Índice de Massa Corporal: peso ÷ altura².
   *
   * @param {number} pesoKg - peso em quilogramas
   * @param {number} alturaCm - altura em centímetros
   * @returns {number} IMC em kg/m² (sem arredondar)
   */
  function calcularIMC(pesoKg, alturaCm) {
    var alturaM = alturaCm / 100;
    return pesoKg / (alturaM * alturaM);
  }

  /**
   * Classificação do IMC para adultos segundo a OMS.
   *
   * @param {number} imc - valor do IMC em kg/m²
   * @returns {{ chave: string, rotulo: string }}
   */
  function classificarIMC(imc) {
    /* Classifica pelo valor arredondado a 1 casa (o mesmo exibido na tela),
       para que o selo nunca contrarie o número mostrado (ex.: 24,96 → 25,0 → sobrepeso). */
    var valor = Math.round((imc + Number.EPSILON) * 10) / 10;
    if (valor < 18.5) {
      return { chave: "baixo-peso", rotulo: "Baixo peso" };
    }
    if (valor < 25) {
      return { chave: "normal", rotulo: "Peso normal" };
    }
    if (valor < 30) {
      return { chave: "sobrepeso", rotulo: "Sobrepeso" };
    }
    if (valor < 35) {
      return { chave: "obesidade-1", rotulo: "Obesidade grau I" };
    }
    if (valor < 40) {
      return { chave: "obesidade-2", rotulo: "Obesidade grau II" };
    }
    return { chave: "obesidade-3", rotulo: "Obesidade grau III" };
  }

  /**
   * Faixa de peso saudável (IMC 18,5 a 24,9) para uma altura.
   *
   * @param {number} alturaCm - altura em centímetros
   * @returns {{ minimoKg: number, maximoKg: number }}
   */
  function faixaPesoIMC(alturaCm) {
    var alturaM = alturaCm / 100;
    return {
      minimoKg: 18.5 * alturaM * alturaM,
      maximoKg: 24.9 * alturaM * alturaM,
    };
  }

  /* Acréscimos opcionais da hidratação (estimativas práticas) */
  var HIDRATACAO_EXTRAS = Object.freeze({
    mlPorHoraExercicio: 500,
    mlClimaQuente: 500,
  });

  /**
   * Estimativa de hidratação diária: 35 ml por kg, com acréscimos opcionais
   * para exercício (500 ml por hora) e clima quente (+500 ml/dia).
   * Copos de 250 ml = arredondar(ml / 250).
   *
   * @param {number} pesoKg - peso em quilogramas
   * @param {{ minutosExercicio?: number, climaQuente?: boolean }} [opcoes]
   * @returns {{ mlBase: number, mlExercicio: number, mlClima: number, ml: number, copos: number }}
   */
  function calcularHidratacao(pesoKg, opcoes) {
    opcoes = opcoes || {};
    var minutos = opcoes.minutosExercicio > 0 ? opcoes.minutosExercicio : 0;
    var mlBase = pesoKg * 35;
    var mlExercicio = (HIDRATACAO_EXTRAS.mlPorHoraExercicio * minutos) / 60;
    var mlClima = opcoes.climaQuente ? HIDRATACAO_EXTRAS.mlClimaQuente : 0;
    var ml = mlBase + mlExercicio + mlClima;
    var copos = Math.round(ml / 250);
    return { mlBase: mlBase, mlExercicio: mlExercicio, mlClima: mlClima, ml: ml, copos: copos };
  }

  /**
   * Calorias-alvo com déficit diário e perda de peso semanal estimada
   * (regra prática de 7.700 kcal por quilo).
   *
   * @param {number} tdee - gasto energético diário total (kcal/dia)
   * @param {number} deficitDiario - déficit em kcal/dia (> 0)
   * @returns {{ caloriasAlvo: number, perdaSemanalKg: number, percentualDoGasto: number }}
   */
  function calcularDeficitCalorico(tdee, deficitDiario) {
    return {
      caloriasAlvo: tdee - deficitDiario,
      perdaSemanalKg: (deficitDiario * 7) / 7700,
      percentualDoGasto: tdee > 0 ? (deficitDiario / tdee) * 100 : NaN,
    };
  }

  /**
   * Referência diária de fibras por sexo e idade (adultos, IOM/DRIs 2005).
   * Retorna null abaixo de 19 anos (faixa etária sem valor de referência adulto).
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} idade
   * @returns {number|null} gramas por dia
   */
  function referenciaFibrasIdadeSexo(sexo, idade) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    if (!(idade >= 19)) {
      return null;
    }
    if (sexo === "masculino") {
      return idade <= 50 ? 38 : 30;
    }
    return idade <= 50 ? 25 : 21;
  }

  /**
   * Recomendação diária de fibras: maior valor entre a estimativa por calorias
   * (14 g a cada 1.000 kcal) e a referência por sexo e idade (adultos).
   * Para menores de 19 anos usa apenas a estimativa por calorias.
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} idade
   * @param {number} caloriasDiarias
   * @returns {{ porCalorias: number, porIdadeSexo: number|null, meta: number }}
   */
  function calcularFibras(sexo, idade, caloriasDiarias) {
    var porCalorias = (14 * caloriasDiarias) / 1000;
    var porIdadeSexo = referenciaFibrasIdadeSexo(sexo, idade);
    return {
      porCalorias: porCalorias,
      porIdadeSexo: porIdadeSexo,
      meta: porIdadeSexo === null ? porCalorias : Math.max(porCalorias, porIdadeSexo),
    };
  }

  /* ------------------------------------------------------------------ */
  /* Conversões de unidades usadas nas dicas dos campos                  */
  /* ------------------------------------------------------------------ */

  var LB_POR_KG = 2.2046226218;

  /** Quilogramas → libras */
  function kgParaLb(kg) {
    return kg * LB_POR_KG;
  }

  /** Libras → quilogramas */
  function lbParaKg(lb) {
    return lb / LB_POR_KG;
  }

  /** Centímetros → polegadas */
  function cmParaPolegadas(cm) {
    return cm / 2.54;
  }

  /** Polegadas → centímetros */
  function polegadasParaCm(polegadas) {
    return polegadas * 2.54;
  }

  /**
   * Centímetros → pés e polegadas (polegadas arredondadas a 1 casa).
   * @returns {{ pes: number, polegadas: number }}
   */
  function cmParaPesPolegadas(cm) {
    var totalPolegadas = Math.round((cm / 2.54) * 10) / 10;
    var pes = Math.floor(totalPolegadas / 12);
    var polegadas = Math.round((totalPolegadas - pes * 12) * 10) / 10;
    return { pes: pes, polegadas: polegadas };
  }

  /** Mililitros → litros */
  function mlParaLitros(ml) {
    return ml / 1000;
  }

  /**
   * Peso ideal por quatro fórmulas clássicas (Devine, Robinson, Miller e Hamwi).
   * Válidas apenas para altura ≥ 152,4 cm (5 pés); abaixo disso retorna null.
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} alturaCm - altura em centímetros
   * @returns {{ devine: number, robinson: number, miller: number, hamwi: number, media: number } | null}
   */
  function calcularPesoIdeal(sexo, alturaCm) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    if (!(alturaCm >= 152.4)) {
      return null;
    }
    /* Polegadas acima de 5 pés (152,4 cm) */
    var x = (alturaCm - 152.4) / 2.54;
    var masculino = sexo === "masculino";
    var devine = (masculino ? 50.0 : 45.5) + 2.3 * x;
    var robinson = (masculino ? 52.0 : 49.0) + (masculino ? 1.9 : 1.7) * x;
    var miller = (masculino ? 56.2 : 53.1) + (masculino ? 1.41 : 1.36) * x;
    /* Hamwi foi publicado em libras (106 lb + 6 lb/pol e 100 lb + 5 lb/pol); conversão exata para kg */
    var hamwi = (masculino ? 48.08 : 45.36) + (masculino ? 2.72 : 2.27) * x;
    return {
      devine: devine,
      robinson: robinson,
      miller: miller,
      hamwi: hamwi,
      media: (devine + robinson + miller + hamwi) / 4,
    };
  }

  /**
   * Estimativa de gordura corporal pelo método de circunferências da Marinha dos EUA
   * (Hodgdon & Beckett, 1984; circunferências e altura em cm; log na base 10).
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} alturaCm
   * @param {number} pescocoCm
   * @param {number} cinturaCm
   * @param {number} quadrilCm - obrigatório para mulheres; ignorado para homens
   * @returns {number} percentual de gordura corporal (NaN se a combinação for inválida)
   */
  function estimarGorduraCorporal(sexo, alturaCm, pescocoCm, cinturaCm, quadrilCm) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    if (!(alturaCm > 0) || !(pescocoCm > 0) || !(cinturaCm > 0)) {
      return NaN;
    }
    if (sexo === "masculino") {
      var diferencaM = cinturaCm - pescocoCm;
      if (!(diferencaM > 0)) {
        return NaN;
      }
      var densidadeM =
        1.0324 - 0.19077 * Math.log10(diferencaM) + 0.15456 * Math.log10(alturaCm);
      return percentualPlausivel(495 / densidadeM - 450);
    }
    if (!(quadrilCm > 0)) {
      return NaN;
    }
    var diferencaF = cinturaCm + quadrilCm - pescocoCm;
    if (!(diferencaF > 0)) {
      return NaN;
    }
    var densidadeF =
      1.29579 - 0.35004 * Math.log10(diferencaF) + 0.221 * Math.log10(alturaCm);
    return percentualPlausivel(495 / densidadeF - 450);
  }

  /* Apenas resultados fisiologicamente possíveis (0 a 100%) são aceitos */
  function percentualPlausivel(percentual) {
    if (!Number.isFinite(percentual) || percentual <= 0 || percentual >= 100) {
      return NaN;
    }
    return percentual;
  }

  /**
   * Massa gorda e massa magra a partir do peso e do percentual de gordura.
   *
   * @param {number} pesoKg
   * @param {number} percentualGordura
   * @returns {{ massaGordaKg: number, massaMagraKg: number }}
   */
  function composicaoCorporal(pesoKg, percentualGordura) {
    var massaGordaKg = pesoKg * (percentualGordura / 100);
    return { massaGordaKg: massaGordaKg, massaMagraKg: pesoKg - massaGordaKg };
  }

  /**
   * Classificação do percentual de gordura corporal pelas faixas da ACE.
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} percentual
   * @returns {{ chave: string, rotulo: string, nivel: string }}
   */
  function classificarGorduraCorporal(sexo, percentual) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    var faixas = GORDURA_CORPORAL_ACE[sexo];
    /* Classifica pelo valor arredondado a 1 casa (o exibido na tela): 5,96% → 6,0% → atleta */
    var valor = Math.round((percentual + Number.EPSILON) * 10) / 10;
    if (valor < faixas.essencialMin) {
      return { chave: "muito-baixo", rotulo: "Abaixo da faixa essencial", nivel: "alto" };
    }
    if (valor < faixas.essencialMax + 1) {
      return { chave: "essencial", rotulo: "Gordura essencial", nivel: "info" };
    }
    if (valor < faixas.atletaMax + 1) {
      return { chave: "atleta", rotulo: "Faixa atlética", nivel: "bom" };
    }
    if (valor < faixas.boaFormaMax + 1) {
      return { chave: "boa-forma", rotulo: "Boa forma", nivel: "bom" };
    }
    if (valor < faixas.mediaMax + 1) {
      return { chave: "media", rotulo: "Faixa média", nivel: "atencao" };
    }
    return { chave: "obesidade", rotulo: "Faixa de obesidade", nivel: "alto" };
  }

  /**
   * Relação cintura-quadril: cintura ÷ quadril (mesma unidade).
   *
   * @param {number} cinturaCm
   * @param {number} quadrilCm
   * @returns {number}
   */
  function calcularRelacaoCinturaQuadril(cinturaCm, quadrilCm) {
    if (!(quadrilCm > 0)) {
      return NaN;
    }
    return cinturaCm / quadrilCm;
  }

  /**
   * Classificação da RCQ pela OMS (WHO, 2008, Tabela A1): um único ponto de corte
   * por sexo — ≥ 0,90 (homens) ou ≥ 0,85 (mulheres) indica risco substancialmente
   * aumentado. Abaixo do corte, a OMS não define categoria de "baixo risco".
   * O valor é arredondado a 2 casas para coincidir com o número exibido na tela.
   *
   * @param {"masculino"|"feminino"} sexo
   * @param {number} rcq
   * @returns {{ chave: string, rotulo: string, nivel: string }}
   */
  function classificarRCQ(sexo, rcq) {
    if (sexo !== "masculino" && sexo !== "feminino") {
      throw new Error('Sexo inválido: use "masculino" ou "feminino".');
    }
    var valor = Math.round(rcq * 100) / 100;
    var corte = sexo === "masculino" ? 0.9 : 0.85;
    if (valor >= corte) {
      return { chave: "acima", rotulo: "Risco substancialmente aumentado", nivel: "alto" };
    }
    return { chave: "abaixo", rotulo: "Abaixo do ponto de corte da OMS", nivel: "info" };
  }

  /**
   * Relação cintura-altura: cintura ÷ altura (mesma unidade).
   *
   * @param {number} cinturaCm
   * @param {number} alturaCm
   * @returns {number}
   */
  function calcularRelacaoCinturaAltura(cinturaCm, alturaCm) {
    if (!(alturaCm > 0)) {
      return NaN;
    }
    return cinturaCm / alturaCm;
  }

  /**
   * Classificação da relação cintura-altura (NICE NG246; faixa < 0,40 de Ashwell).
   * Arredonda a 2 casas para coincidir com o número exibido (0,50 já é aumentado).
   *
   * @param {number} rca
   * @returns {{ chave: string, rotulo: string, nivel: string }}
   */
  function classificarRCA(rca) {
    var valor = Math.round(rca * 100) / 100;
    if (valor < 0.4) {
      return { chave: "abaixo", rotulo: "Abaixo da faixa de referência", nivel: "info" };
    }
    if (valor < 0.5) {
      return { chave: "saudavel", rotulo: "Faixa saudável", nivel: "bom" };
    }
    if (valor < 0.6) {
      return { chave: "aumentada", rotulo: "Adiposidade central aumentada", nivel: "atencao" };
    }
    return { chave: "alta", rotulo: "Adiposidade central alta", nivel: "alto" };
  }

  /**
   * Gasto calórico de uma atividade física: MET × 3,5 × peso ÷ 200 × minutos.
   * É o gasto bruto estimado (inclui o metabolismo de repouso).
   *
   * @param {number} pesoKg
   * @param {number} met - valor de MET da atividade
   * @param {number} minutos
   * @returns {number} kcal (sem arredondar)
   */
  function calcularGastoExercicio(pesoKg, met, minutos) {
    return (met * 3.5 * pesoKg / 200) * minutos;
  }

  /**
   * Tempo estimado para atingir uma meta de peso pela regra prática de 7.700 kcal/kg.
   *
   * @param {number} pesoAtualKg
   * @param {number} pesoMetaKg
   * @param {number} ritmoSemanalKg - ritmo desejado em kg por semana (> 0)
   * @returns {{
   *   direcao: "perder"|"ganhar"|"manter",
   *   diferencaKg: number,
   *   semanas: number,
   *   dias: number,
   *   ajusteCaloricoDiario: number
   * }}
   */
  function calcularTempoMetaPeso(pesoAtualKg, pesoMetaKg, ritmoSemanalKg) {
    var diferenca = pesoMetaKg - pesoAtualKg;
    var diferencaAbs = Math.abs(diferenca);
    if (diferencaAbs < 0.0001) {
      return { direcao: "manter", diferencaKg: 0, semanas: 0, dias: 0, ajusteCaloricoDiario: 0 };
    }
    var direcao = diferenca < 0 ? "perder" : "ganhar";
    var semanas = diferencaAbs / ritmoSemanalKg;
    var dias = Math.max(1, Math.round(semanas * 7));
    var ajusteCaloricoDiario = (ritmoSemanalKg * 7700) / 7;
    return {
      direcao: direcao,
      diferencaKg: diferencaAbs,
      semanas: semanas,
      dias: dias,
      ajusteCaloricoDiario: ajusteCaloricoDiario,
    };
  }

  /**
   * Faixa diária de proteína (g) para um perfil, com divisão igual em 3 refeições.
   *
   * @param {number} pesoKg
   * @param {keyof typeof PERFIS_PROTEINA} perfil
   * @returns {{
   *   minimoG: number, maximoG: number,
   *   minimoPorKg: number, maximoPorKg: number,
   *   porRefeicaoMinG: number, porRefeicaoMaxG: number
   * }}
   */
  function calcularProteinaDiaria(pesoKg, perfil) {
    if (!Object.prototype.hasOwnProperty.call(PERFIS_PROTEINA, perfil)) {
      throw new Error("Perfil de proteína inválido: " + perfil);
    }
    var faixa = PERFIS_PROTEINA[perfil];
    var minimoG = pesoKg * faixa.minimoPorKg;
    var maximoG = pesoKg * faixa.maximoPorKg;
    return {
      minimoG: minimoG,
      maximoG: maximoG,
      minimoPorKg: faixa.minimoPorKg,
      maximoPorKg: faixa.maximoPorKg,
      porRefeicaoMinG: minimoG / 3,
      porRefeicaoMaxG: maximoG / 3,
    };
  }

  return {
    FATORES_ATIVIDADE: FATORES_ATIVIDADE,
    FATORES_OBJETIVO: FATORES_OBJETIVO,
    PERFIS_PROTEINA: PERFIS_PROTEINA,
    ATIVIDADES_MET: ATIVIDADES_MET,
    HIDRATACAO_EXTRAS: HIDRATACAO_EXTRAS,
    calcularTMB: calcularTMB,
    calcularTMBHarrisBenedict: calcularTMBHarrisBenedict,
    calcularTDEE: calcularTDEE,
    calcularMacros: calcularMacros,
    calcularIMC: calcularIMC,
    classificarIMC: classificarIMC,
    faixaPesoIMC: faixaPesoIMC,
    calcularHidratacao: calcularHidratacao,
    calcularPesoIdeal: calcularPesoIdeal,
    estimarGorduraCorporal: estimarGorduraCorporal,
    composicaoCorporal: composicaoCorporal,
    classificarGorduraCorporal: classificarGorduraCorporal,
    calcularRelacaoCinturaQuadril: calcularRelacaoCinturaQuadril,
    classificarRCQ: classificarRCQ,
    calcularRelacaoCinturaAltura: calcularRelacaoCinturaAltura,
    classificarRCA: classificarRCA,
    calcularGastoExercicio: calcularGastoExercicio,
    calcularTempoMetaPeso: calcularTempoMetaPeso,
    calcularProteinaDiaria: calcularProteinaDiaria,
    calcularDeficitCalorico: calcularDeficitCalorico,
    referenciaFibrasIdadeSexo: referenciaFibrasIdadeSexo,
    calcularFibras: calcularFibras,
    kgParaLb: kgParaLb,
    lbParaKg: lbParaKg,
    cmParaPolegadas: cmParaPolegadas,
    polegadasParaCm: polegadasParaCm,
    cmParaPesPolegadas: cmParaPesPolegadas,
    mlParaLitros: mlParaLitros,
  };
});
