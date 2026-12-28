/*
 * Testes das funções puras de js/calculo.js
 * Rodar com: npm test  (usa o test runner nativo do Node, sem dependências)
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const NC = require("../js/calculo.js");

/* Aproximação com margem de erro (para valores decimais) */
function perto(real, esperado, margem = 0.01) {
  assert.ok(Math.abs(real - esperado) <= margem, `esperado ~${esperado}, recebido ${real}`);
}

/* ================================================================== */
/* Metabolismo e macros                                               */
/* ================================================================== */

test("TMB — homem, 30 anos, 80 kg, 175 cm (Mifflin-St Jeor)", () => {
  const tmb = NC.calcularTMB("masculino", 80, 175, 30);
  perto(tmb, 1748.75);
  assert.equal(Math.round(tmb), 1749);
});

test("TMB — mulher, 30 anos, 60 kg, 165 cm (Mifflin-St Jeor)", () => {
  const tmb = NC.calcularTMB("feminino", 60, 165, 30);
  perto(tmb, 1320.25);
  assert.equal(Math.round(tmb), 1320);
});

test("TMB — aceita idades e medidas fora das antigas faixas mínimas", () => {
  assert.ok(NC.calcularTMB("masculino", 15, 90, 5) > 0);
  assert.ok(NC.calcularTMB("feminino", 60, 165, 0) > 0);
});

test("TMB — rejeita sexo inválido", () => {
  assert.throws(() => NC.calcularTMB("outro", 80, 175, 30), /Sexo inválido/);
});

test("TMB — Harris-Benedict revisada (homem e mulher)", () => {
  perto(NC.calcularTMBHarrisBenedict("masculino", 80, 175, 30), 1829.637);
  assert.equal(Math.round(NC.calcularTMBHarrisBenedict("masculino", 80, 175, 30)), 1830);
  perto(NC.calcularTMBHarrisBenedict("feminino", 60, 165, 30), 1383.683);
  assert.equal(Math.round(NC.calcularTMBHarrisBenedict("feminino", 60, 165, 30)), 1384);
  assert.throws(() => NC.calcularTMBHarrisBenedict("outro", 80, 175, 30), /Sexo inválido/);
});

test("TDEE — TMB multiplicada pelo fator de atividade", () => {
  const tmb = NC.calcularTMB("masculino", 80, 175, 30);
  perto(NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE.sedentario), 2098.5);
  perto(NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE.moderado), 2710.5625);
  assert.equal(Math.round(NC.calcularTDEE(tmb, NC.FATORES_ATIVIDADE.sedentario)), 2099);
});

test("Fatores de atividade e de objetivo seguem o briefing", () => {
  assert.deepEqual(NC.FATORES_ATIVIDADE, {
    sedentario: 1.2,
    leve: 1.375,
    moderado: 1.55,
    muito: 1.725,
    extremo: 1.9,
  });
  assert.deepEqual(NC.FATORES_OBJETIVO, {
    emagrecimento_agressivo: 0.75,
    emagrecimento_moderado: 0.85,
    manutencao: 1.0,
    ganho_limpo: 1.1,
    ganho_agressivo: 1.2,
  });
});

test("Macros — manutenção (80 kg, 2000 kcal, 1,8 g/kg)", () => {
  const m = NC.calcularMacros(2000, 1.0, 80, 1.8);
  assert.equal(m.viavel, true);
  assert.equal(m.gorduraAjustada, false);
  perto(m.caloriasAlvo, 2000);
  perto(m.proteinaG, 144);
  perto(m.gorduraG, 64);
  perto(m.carboidratoG, (2000 - 576 - 576) / 4); // 212 g
  perto(m.caloriasProteina + m.caloriasCarboidrato + m.caloriasGordura, 2000);
  perto(m.percentualProteina + m.percentualCarboidrato + m.percentualGordura, 100);
});

test("Macros — emagrecimento moderado aplica o fator 0,85", () => {
  const m = NC.calcularMacros(2000, 0.85, 80, 2.0);
  perto(m.caloriasAlvo, 1700);
  perto(m.proteinaG, 160);
  perto(m.gorduraG, 64);
  perto(m.carboidratoG, (1700 - 640 - 576) / 4); // 121 g
});

test("Macros — gordura reduzida para 0,5 g/kg quando os carboidratos ficam negativos", () => {
  // 1200 kcal, 80 kg, 2,5 g/kg: proteína 200 g (800 kcal) + gordura 64 g (576 kcal) = 1376 kcal
  // Como passa da meta, a gordura cai para 40 g (0,5 g/kg) e sobram 40 kcal para carboidratos.
  const m = NC.calcularMacros(1200, 1.0, 80, 2.5);
  assert.equal(m.viavel, true);
  assert.equal(m.gorduraAjustada, true);
  perto(m.gorduraG, 40); // 0,5 g/kg
  perto(m.carboidratoG, (1200 - 800 - 360) / 4); // 10 g
});

test("Macros — marca como inviável quando nem a gordura mínima resolve", () => {
  // 1000 kcal, 100 kg, 2,5 g/kg: proteína 250 g (1000 kcal) já consome tudo
  const m = NC.calcularMacros(1000, 1.0, 100, 2.5);
  assert.equal(m.gorduraAjustada, true);
  assert.equal(m.viavel, false);
  assert.equal(m.carboidratoG, 0);
  assert.equal(m.percentualCarboidrato, 0);
});

/* ================================================================== */
/* IMC e hidratação                                                   */
/* ================================================================== */

test("IMC — 70 kg e 170 cm → 24,2 (peso normal)", () => {
  const imc = NC.calcularIMC(70, 170);
  perto(imc, 24.2215, 0.001);
  assert.equal(imc.toFixed(1), "24.2");
  assert.deepEqual(NC.classificarIMC(imc), { chave: "normal", rotulo: "Peso normal" });
});

test("IMC — limites da classificação da OMS (pelo valor arredondado a 1 casa)", () => {
  assert.equal(NC.classificarIMC(18.4).chave, "baixo-peso");
  assert.equal(NC.classificarIMC(18.5).chave, "normal");
  assert.equal(NC.classificarIMC(24.9).chave, "normal");
  assert.equal(NC.classificarIMC(24.96).chave, "sobrepeso"); // exibe 25,0 → sobrepeso
  assert.equal(NC.classificarIMC(25).chave, "sobrepeso");
  assert.equal(NC.classificarIMC(29.9).chave, "sobrepeso");
  assert.equal(NC.classificarIMC(30).chave, "obesidade-1");
  assert.equal(NC.classificarIMC(34.9).chave, "obesidade-1");
  assert.equal(NC.classificarIMC(35).chave, "obesidade-2");
  assert.equal(NC.classificarIMC(39.9).chave, "obesidade-2");
  assert.equal(NC.classificarIMC(40).chave, "obesidade-3");
  assert.equal(NC.classificarIMC(40).rotulo, "Obesidade grau III");
});

test("IMC — faixa de peso saudável para 1,70 m (IMC 18,5 a 24,9)", () => {
  const faixa = NC.faixaPesoIMC(170);
  perto(faixa.minimoKg, 53.465);
  perto(faixa.maximoKg, 71.961);
});

test("Hidratação — 70 kg sem extras → 2.450 ml e 10 copos", () => {
  assert.deepEqual(NC.calcularHidratacao(70), { mlBase: 2450, mlExercicio: 0, mlClima: 0, ml: 2450, copos: 10 });
});

test("Hidratação — arredonda copos de 250 ml", () => {
  assert.equal(NC.calcularHidratacao(60).ml, 2100);
  assert.equal(NC.calcularHidratacao(60).copos, 8); // 8,4 → 8
  assert.equal(NC.calcularHidratacao(55).copos, 8); // 7,7 → 8
});

test("Hidratação avançada — exercício (500 ml/h) e clima quente (+500 ml)", () => {
  const exercicio = NC.calcularHidratacao(70, { minutosExercicio: 60, climaQuente: false });
  assert.equal(exercicio.mlBase, 2450);
  assert.equal(exercicio.mlExercicio, 500);
  assert.equal(exercicio.mlClima, 0);
  assert.equal(exercicio.ml, 2950);
  assert.equal(exercicio.copos, 12); // 11,8 → 12

  const completo = NC.calcularHidratacao(70, { minutosExercicio: 60, climaQuente: true });
  assert.equal(completo.ml, 3450);
  assert.equal(completo.copos, 14); // 13,8 → 14

  const meiaHora = NC.calcularHidratacao(70, { minutosExercicio: 30 });
  assert.equal(meiaHora.mlExercicio, 250);
  assert.equal(meiaHora.ml, 2700);

  assert.equal(NC.calcularHidratacao(70, { minutosExercicio: -10 }).ml, 2450);
  assert.equal(NC.HIDRATACAO_EXTRAS.mlPorHoraExercicio, 500);
  assert.equal(NC.HIDRATACAO_EXTRAS.mlClimaQuente, 500);
});

/* ================================================================== */
/* Peso ideal                                                         */
/* ================================================================== */

test("Peso ideal — homem de 175 cm (Devine, Robinson, Miller, Hamwi)", () => {
  const r = NC.calcularPesoIdeal("masculino", 175);
  perto(r.devine, 70.4646, 0.001);
  perto(r.robinson, 68.9055, 0.001);
  perto(r.miller, 68.7457, 0.001);
  perto(r.hamwi, 72.2816, 0.001);
  perto(r.media, 70.0993, 0.001);
});

test("Peso ideal — mulher de 165 cm", () => {
  const r = NC.calcularPesoIdeal("feminino", 165);
  perto(r.devine, 56.9094, 0.001);
  perto(r.robinson, 57.4331, 0.001);
  perto(r.miller, 59.8465, 0.001);
  perto(r.hamwi, 56.6206, 0.001);
  perto(r.media, 57.7024, 0.001);
});

test("Peso ideal — na altura mínima (152,4 cm) usa as constantes base", () => {
  const r = NC.calcularPesoIdeal("masculino", 152.4);
  perto(r.devine, 50, 0.0001);
  perto(r.robinson, 52, 0.0001);
  perto(r.miller, 56.2, 0.0001);
  perto(r.hamwi, 48.08, 0.0001);
});

test("Peso ideal — retorna null abaixo de 152,4 cm", () => {
  assert.equal(NC.calcularPesoIdeal("feminino", 152.39), null);
  assert.equal(NC.calcularPesoIdeal("masculino", 140), null);
});

/* ================================================================== */
/* Gordura corporal (Marinha dos EUA / ACE)                           */
/* ================================================================== */

test("Gordura corporal — homem 175 cm, pescoço 38, cintura 90 → ~20,7%", () => {
  const pct = NC.estimarGorduraCorporal("masculino", 175, 38, 90, 0);
  perto(pct, 20.657, 0.01);
  assert.equal(NC.classificarGorduraCorporal("masculino", pct).chave, "media");
});

test("Gordura corporal — mulher 165 cm, pescoço 32, cintura 74, quadril 98 → ~28,4%", () => {
  const pct = NC.estimarGorduraCorporal("feminino", 165, 32, 74, 98);
  perto(pct, 28.435, 0.01);
  assert.equal(NC.classificarGorduraCorporal("feminino", pct).chave, "media");
});

test("Gordura corporal — combinações inválidas retornam NaN", () => {
  assert.ok(Number.isNaN(NC.estimarGorduraCorporal("masculino", 175, 90, 90, 0))); // cintura = pescoço
  assert.ok(Number.isNaN(NC.estimarGorduraCorporal("masculino", 175, 95, 90, 0))); // cintura < pescoço
  assert.ok(Number.isNaN(NC.estimarGorduraCorporal("feminino", 165, 32, 74, 0))); // sem quadril
  assert.ok(Number.isNaN(NC.estimarGorduraCorporal("masculino", 0, 38, 90, 0)));
  assert.ok(Number.isNaN(NC.estimarGorduraCorporal("masculino", 1, 1, 300, 0))); // resultaria > 100%
});

test("Gordura corporal — massa gorda e massa magra", () => {
  const c = NC.composicaoCorporal(80, 20);
  perto(c.massaGordaKg, 16);
  perto(c.massaMagraKg, 64);
});

test("Gordura corporal — categorias da ACE por sexo (pelo valor arredondado a 1 casa)", () => {
  assert.equal(NC.classificarGorduraCorporal("masculino", 1.9).chave, "muito-baixo");
  assert.equal(NC.classificarGorduraCorporal("masculino", 2).chave, "essencial");
  assert.equal(NC.classificarGorduraCorporal("masculino", 5.9).chave, "essencial");
  assert.equal(NC.classificarGorduraCorporal("masculino", 5.96).chave, "atleta"); // exibe 6,0 → atleta
  assert.equal(NC.classificarGorduraCorporal("masculino", 6).chave, "atleta");
  assert.equal(NC.classificarGorduraCorporal("masculino", 13.9).chave, "atleta");
  assert.equal(NC.classificarGorduraCorporal("masculino", 13.96).chave, "boa-forma");
  assert.equal(NC.classificarGorduraCorporal("masculino", 14).chave, "boa-forma");
  assert.equal(NC.classificarGorduraCorporal("masculino", 17.9).chave, "boa-forma");
  assert.equal(NC.classificarGorduraCorporal("masculino", 17.96).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("masculino", 18).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("masculino", 24.9).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("masculino", 24.96).chave, "obesidade");
  assert.equal(NC.classificarGorduraCorporal("masculino", 25).chave, "obesidade");
  assert.equal(NC.classificarGorduraCorporal("feminino", 9.9).chave, "muito-baixo");
  assert.equal(NC.classificarGorduraCorporal("feminino", 10).chave, "essencial");
  assert.equal(NC.classificarGorduraCorporal("feminino", 13.9).chave, "essencial");
  assert.equal(NC.classificarGorduraCorporal("feminino", 13.96).chave, "atleta");
  assert.equal(NC.classificarGorduraCorporal("feminino", 20.9).chave, "atleta");
  assert.equal(NC.classificarGorduraCorporal("feminino", 20.96).chave, "boa-forma");
  assert.equal(NC.classificarGorduraCorporal("feminino", 24.9).chave, "boa-forma");
  assert.equal(NC.classificarGorduraCorporal("feminino", 24.96).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("feminino", 25).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("feminino", 31.9).chave, "media");
  assert.equal(NC.classificarGorduraCorporal("feminino", 31.96).chave, "obesidade");
  assert.equal(NC.classificarGorduraCorporal("feminino", 32).chave, "obesidade");
});

/* ================================================================== */
/* Relação cintura-quadril (RCQ)                                      */
/* ================================================================== */

test("RCQ — cálculo e pontos de corte da OMS", () => {
  perto(NC.calcularRelacaoCinturaQuadril(81, 96), 0.84375);
  assert.ok(Number.isNaN(NC.calcularRelacaoCinturaQuadril(81, 0)));

  assert.deepEqual(NC.classificarRCQ("masculino", 0.84), {
    chave: "abaixo",
    rotulo: "Abaixo do ponto de corte da OMS",
    nivel: "info",
  });
  assert.equal(NC.classificarRCQ("masculino", 0.9).chave, "acima");
  assert.equal(NC.classificarRCQ("masculino", 0.9).nivel, "alto");
  assert.equal(NC.classificarRCQ("masculino", 0.895).chave, "acima"); // arredonda para 0,90
  assert.equal(NC.classificarRCQ("feminino", 0.84).chave, "abaixo");
  assert.equal(NC.classificarRCQ("feminino", 0.85).chave, "acima");
  assert.equal(NC.classificarRCQ("feminino", 82 / 94).chave, "acima"); // 0,87
});

/* ================================================================== */
/* Relação cintura-altura (RCA)                                       */
/* ================================================================== */

test("RCA — cálculo e classificação (NICE / Ashwell)", () => {
  perto(NC.calcularRelacaoCinturaAltura(84, 170), 0.4941176, 0.0001);
  assert.ok(Number.isNaN(NC.calcularRelacaoCinturaAltura(84, 0)));

  assert.equal(NC.classificarRCA(0.39).chave, "abaixo");
  assert.equal(NC.classificarRCA(0.4).chave, "saudavel");
  assert.equal(NC.classificarRCA(84 / 170).chave, "saudavel"); // 0,49
  assert.equal(NC.classificarRCA(0.495).chave, "aumentada"); // arredonda para 0,50
  assert.equal(NC.classificarRCA(0.5).chave, "aumentada");
  assert.equal(NC.classificarRCA(0.59).chave, "aumentada");
  assert.equal(NC.classificarRCA(0.6).chave, "alta");
  assert.equal(NC.classificarRCA(0.6).nivel, "alto");
});

/* ================================================================== */
/* Gasto calórico por exercício (MET)                                 */
/* ================================================================== */

test("Gasto calórico — MET × 3,5 × peso ÷ 200 × minutos", () => {
  perto(NC.calcularGastoExercicio(70, 4.8, 30), 176.4);
  perto(NC.calcularGastoExercicio(70, 8.5, 45), 468.5625);
  assert.equal(Math.round(NC.calcularGastoExercicio(70, 8.5, 45)), 469);
});

test("Tabela de MET — 15 atividades com valores positivos", () => {
  const chaves = Object.keys(NC.ATIVIDADES_MET);
  assert.equal(chaves.length, 15);
  for (const chave of chaves) {
    assert.ok(NC.ATIVIDADES_MET[chave].met > 0, chave);
    assert.ok(NC.ATIVIDADES_MET[chave].rotulo.length > 0, chave);
  }
  assert.equal(NC.ATIVIDADES_MET.caminhada_rapida.met, 4.8);
  assert.equal(NC.ATIVIDADES_MET.corrida_8.met, 8.5);
  assert.equal(NC.ATIVIDADES_MET.pular_corda.met, 11.8);
});

/* ================================================================== */
/* Meta de peso                                                       */
/* ================================================================== */

test("Meta de peso — perder 8 kg a 0,5 kg/semana", () => {
  const r = NC.calcularTempoMetaPeso(90, 82, 0.5);
  assert.equal(r.direcao, "perder");
  perto(r.diferencaKg, 8);
  perto(r.semanas, 16);
  assert.equal(r.dias, 112);
  perto(r.ajusteCaloricoDiario, 550);
});

test("Meta de peso — ganhar 4 kg a 0,25 kg/semana", () => {
  const r = NC.calcularTempoMetaPeso(60, 64, 0.25);
  assert.equal(r.direcao, "ganhar");
  perto(r.diferencaKg, 4);
  perto(r.semanas, 16);
  assert.equal(r.dias, 112);
  perto(r.ajusteCaloricoDiario, 275);
});

test("Meta de peso — peso atual igual à meta", () => {
  assert.deepEqual(NC.calcularTempoMetaPeso(70, 70, 0.5), {
    direcao: "manter",
    diferencaKg: 0,
    semanas: 0,
    dias: 0,
    ajusteCaloricoDiario: 0,
  });
});

test("Meta de peso — diferença pequena arredonda para pelo menos 1 dia", () => {
  const r = NC.calcularTempoMetaPeso(70, 70.1, 1);
  assert.equal(r.dias, 1);
  perto(r.semanas, 0.1);
});

/* ================================================================== */
/* Proteína diária                                                    */
/* ================================================================== */

test("Proteína — adulto saudável (RDA 0,8 g/kg) aos 70 kg", () => {
  const r = NC.calcularProteinaDiaria(70, "saudavel");
  perto(r.minimoG, 56);
  perto(r.maximoG, 56);
  assert.equal(r.minimoPorKg, r.maximoPorKg);
  perto(r.porRefeicaoMinG, 56 / 3);
});

test("Proteína — adulto ativo (1,4 a 2,0 g/kg) aos 70 kg", () => {
  const r = NC.calcularProteinaDiaria(70, "ativo");
  perto(r.minimoG, 98);
  perto(r.maximoG, 140);
  perto(r.porRefeicaoMaxG, 140 / 3);
});

test("Proteína — perfis disponíveis e erro para perfil inválido", () => {
  assert.deepEqual(Object.keys(NC.PERFIS_PROTEINA), ["saudavel", "idoso", "ativo", "hipertrofia", "emagrecimento"]);
  assert.throws(() => NC.calcularProteinaDiaria(70, "inexistente"), /Perfil de proteína inválido/);
  perto(NC.calcularProteinaDiaria(80, "hipertrofia").minimoG, 128);
  perto(NC.calcularProteinaDiaria(80, "emagrecimento").maximoG, 192);
});

/* ================================================================== */
/* Déficit calórico                                                   */
/* ================================================================== */

test("Déficit calórico — TDEE 2.098,5 com déficit de 500 kcal", () => {
  const r = NC.calcularDeficitCalorico(2098.5, 500);
  perto(r.caloriasAlvo, 1598.5);
  perto(r.perdaSemanalKg, 500 * 7 / 7700); // 0,4545…
  perto(r.percentualDoGasto, 500 / 2098.5 * 100); // 23,83%
});

test("Déficit calórico — TDEE 2.500 com déficit de 500 kcal", () => {
  const r = NC.calcularDeficitCalorico(2500, 500);
  assert.equal(r.caloriasAlvo, 2000);
  perto(r.perdaSemanalKg, 0.4545, 0.001);
  perto(r.percentualDoGasto, 20);
});

test("Déficit calórico — déficit maior que o TDEE gera calorias-alvo negativa (a página alerta)", () => {
  const r = NC.calcularDeficitCalorico(632, 1000);
  assert.ok(r.caloriasAlvo < 0);
  perto(r.perdaSemanalKg, 0.9091, 0.001);
});

/* ================================================================== */
/* Fibras diárias                                                     */
/* ================================================================== */

test("Fibras — referência do Institute of Medicine por sexo e idade", () => {
  assert.equal(NC.referenciaFibrasIdadeSexo("masculino", 19), 38);
  assert.equal(NC.referenciaFibrasIdadeSexo("masculino", 50), 38);
  assert.equal(NC.referenciaFibrasIdadeSexo("masculino", 51), 30);
  assert.equal(NC.referenciaFibrasIdadeSexo("feminino", 30), 25);
  assert.equal(NC.referenciaFibrasIdadeSexo("feminino", 51), 21);
  assert.equal(NC.referenciaFibrasIdadeSexo("feminino", 18), null);
  assert.throws(() => NC.referenciaFibrasIdadeSexo("outro", 30), /Sexo inválido/);
});

test("Fibras — maior valor entre a regra de 14 g/1.000 kcal e a referência por sexo/idade", () => {
  const mulher = NC.calcularFibras("feminino", 30, 2000);
  perto(mulher.porCalorias, 28);
  assert.equal(mulher.porIdadeSexo, 25);
  perto(mulher.meta, 28);

  const homemIdoso = NC.calcularFibras("masculino", 55, 2000);
  perto(homemIdoso.porCalorias, 28);
  assert.equal(homemIdoso.porIdadeSexo, 30);
  perto(homemIdoso.meta, 30);

  const mulherPoucasCalorias = NC.calcularFibras("feminino", 30, 1600);
  perto(mulherPoucasCalorias.porCalorias, 22.4);
  assert.equal(mulherPoucasCalorias.meta, 25);

  const adolescente = NC.calcularFibras("masculino", 15, 1800);
  perto(adolescente.porCalorias, 25.2);
  assert.equal(adolescente.porIdadeSexo, null);
  perto(adolescente.meta, 25.2);
});

/* ================================================================== */
/* Conversões de unidades                                             */
/* ================================================================== */

test("Conversões — kg↔lb, cm↔pol e ml→L", () => {
  perto(NC.kgParaLb(80), 176.3698, 0.001);
  perto(NC.lbParaKg(NC.kgParaLb(80)), 80, 0.0001);
  perto(NC.cmParaPolegadas(2.54), 1, 0.0001);
  perto(NC.polegadasParaCm(12), 30.48, 0.0001);
  perto(NC.mlParaLitros(2450), 2.45);
});

test("Conversões — cm para pés e polegadas", () => {
  assert.deepEqual(NC.cmParaPesPolegadas(175), { pes: 5, polegadas: 8.9 });
  assert.deepEqual(NC.cmParaPesPolegadas(182.88), { pes: 6, polegadas: 0 });
  assert.deepEqual(NC.cmParaPesPolegadas(30.48), { pes: 1, polegadas: 0 });
  assert.deepEqual(NC.cmParaPesPolegadas(152.4), { pes: 5, polegadas: 0 });
});
