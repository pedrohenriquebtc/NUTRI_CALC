/*
 * Testes das funções auxiliares de js/ui.js (formatação, arredondamento e validação)
 * Rodar com: npm test
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { NutriUI } = require("../js/ui.js");

test("formatarNumero — padrão brasileiro", () => {
  assert.equal(NutriUI.formatarNumero(1748.75), "1.749");
  assert.equal(NutriUI.formatarNumero(24.2215, 1), "24,2");
  assert.equal(NutriUI.formatarNumero(1.2, 1), "1,2");
  assert.equal(NutriUI.formatarNumero(2450), "2.450");
});

test("lerNumero — aceita vírgula ou ponto e rejeita texto", () => {
  assert.equal(NutriUI.lerNumero("80,5"), 80.5);
  assert.equal(NutriUI.lerNumero("80.5"), 80.5);
  assert.equal(NutriUI.lerNumero(" 70 "), 70);
  assert.ok(Number.isNaN(NutriUI.lerNumero("")));
  assert.ok(Number.isNaN(NutriUI.lerNumero("abc")));
  assert.ok(Number.isNaN(NutriUI.lerNumero("1.234,5")));
  assert.ok(Number.isNaN(NutriUI.lerNumero(null)));
});

test("contarCasasDecimais e arredondar — precisão do stepper", () => {
  assert.equal(NutriUI.contarCasasDecimais(1.2), 1);
  assert.equal(NutriUI.contarCasasDecimais(0.25), 2);
  assert.equal(NutriUI.contarCasasDecimais(20), 0);
  assert.equal(NutriUI.arredondar(0.1 + 0.2, 1), 0.3);
  assert.equal(NutriUI.arredondar(80.1 + 0.1, 1), 80.2);
  assert.equal(NutriUI.arredondar(79.9 + 0.1, 1), 80);
});

test("validarNumero — obrigatório, formato e inteiro", () => {
  assert.equal(NutriUI.validarNumero("", { nome: "o peso", maiorQue: 0 }).erro, "Informe o peso.");
  assert.equal(
    NutriUI.validarNumero("abc", { nome: "o peso", maiorQue: 0 }).erro,
    "Digite um número válido para o peso."
  );
  assert.equal(
    NutriUI.validarNumero("30,5", { nome: "a idade", min: 0, max: 120, inteiro: true }).erro,
    "Informe a idade em número inteiro."
  );
});

test("validarNumero — sem mínimos arbitrários: qualquer valor positivo e tetos de sanidade", () => {
  // Peso: aceita 15 kg e 0,5 kg; barra zero/negativo e acima de 400
  const peso = { nome: "o peso", maiorQue: 0, max: 400, unidade: "kg" };
  assert.equal(NutriUI.validarNumero("15", peso).ok, true);
  assert.equal(NutriUI.validarNumero("0.5", peso).ok, true);
  assert.equal(NutriUI.validarNumero("0", peso).erro, "O peso deve ser maior que zero.");
  assert.equal(NutriUI.validarNumero("-3", peso).erro, "O peso deve ser maior que zero.");
  assert.equal(NutriUI.validarNumero("400", peso).ok, true);
  assert.equal(NutriUI.validarNumero("400,1", peso).erro, "O peso deve ser no máximo 400 kg.");

  // Altura: aceita 90 cm; barra 0 e acima de 250
  const altura = { nome: "a altura", maiorQue: 0, max: 250, unidade: "cm", inteiro: true };
  assert.equal(NutriUI.validarNumero("90", altura).ok, true);
  assert.equal(NutriUI.validarNumero("0", altura).erro, "A altura deve ser maior que zero.");
  assert.equal(NutriUI.validarNumero("251", altura).erro, "A altura deve ser no máximo 250 cm.");

  // Idade: aceita 5 e 0 anos; barra negativa e acima de 120
  const idade = { nome: "a idade", min: 0, max: 120, unidade: "anos", inteiro: true };
  assert.equal(NutriUI.validarNumero("5", idade).ok, true);
  assert.equal(NutriUI.validarNumero("0", idade).ok, true);
  assert.equal(NutriUI.validarNumero("-1", idade).erro, "A idade deve estar entre 0 e 120 anos.");
  assert.equal(NutriUI.validarNumero("121", idade).erro, "A idade deve estar entre 0 e 120 anos.");
});

test("sanearPerfil — aceita só campos conhecidos dentro dos tetos de sanidade", () => {
  assert.equal(NutriUI.sanearPerfil(null), null);
  assert.equal(NutriUI.sanearPerfil("texto"), null);
  assert.equal(NutriUI.sanearPerfil({}), null);
  assert.deepEqual(NutriUI.sanearPerfil({ sexo: "outro", peso: "80", idade: 30.5, altura: 0 }), null);
  assert.deepEqual(
    NutriUI.sanearPerfil({
      sexo: "feminino",
      idade: 0,
      peso: 0.5,
      altura: 250,
      atividade: "leve",
      extra: "ignorado",
    }),
    { sexo: "feminino", idade: 0, peso: 0.5, altura: 250, atividade: "leve" }
  );
  assert.deepEqual(NutriUI.sanearPerfil({ sexo: "masculino", idade: 121, peso: 400.1, altura: 251, atividade: "" }), { sexo: "masculino" });
  assert.deepEqual(NutriUI.sanearPerfil({ peso: NaN, altura: 175.5 }), null);
  assert.deepEqual(NutriUI.sanearPerfil({ peso: Infinity, idade: -1 }), null);
  assert.deepEqual(NutriUI.sanearPerfil({ atividade: "extremo" }), { atividade: "extremo" });
});

test("validarNumero — faixa com decimais (proteína)", () => {
  const proteina = { nome: "a proteína por kg", min: 1.2, max: 2.5, unidade: "g/kg" };
  assert.equal(
    NutriUI.validarNumero("3", proteina).erro,
    "A proteína por kg deve estar entre 1,2 e 2,5 g/kg."
  );
  const ok = NutriUI.validarNumero("1,2", proteina);
  assert.equal(ok.ok, true);
  assert.equal(ok.valor, 1.2);
  assert.equal(ok.erro, "");
});
