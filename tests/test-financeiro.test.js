'use strict';
const test = require('node:test');
const assert = require('node:assert');

const L = require('../assets/js/logica-financeiro.js');
const FIX = require('../assets/js/fix-financeiro.js');

['base', 'otimizado'].forEach((cenario) => {
  test(`DRE ${cenario}: reconciliação consistente`, () => {
    const r = L.conciliarDre(FIX.dre[cenario]);
    assert.deepStrictEqual(r.divergencias, [], 'sem divergências: ' + r.divergencias.join('; '));
    assert.strictEqual(r.ok, true);
  });

  test(`DRE ${cenario}: totais derivados coerentes`, () => {
    const ind = L.indicadores(FIX.dre[cenario]);
    assert.strictEqual(ind.receitaLiquida, ind.receitaBruta - ind.deducoes);
    assert.strictEqual(ind.lucroBruto, ind.receitaLiquida - ind.custos);
    assert.strictEqual(ind.resultadoOperacional, ind.lucroBruto - ind.despesas);
    assert.strictEqual(L.totalDre(L.encontrarGrupo(FIX.dre[cenario], 'receita-bruta')), ind.receitaBruta);
    assert.strictEqual(L.totalDre(L.encontrarGrupo(FIX.dre[cenario], 'despesas')), ind.despesas);
    assert.ok(ind.margemOperacional > 0 && ind.margemOperacional < 1);
    assert.ok(Math.abs(ind.margemOperacional - ind.resultadoOperacional / ind.receitaBruta) < 1e-12);
  });
});

test('fluxo: cada unidade reconcilia e tem 6 meses', () => {
  FIX.unidades.forEach((u) => {
    const linhas = L.filtrarUnidade(FIX.fluxo, u.id);
    assert.strictEqual(linhas.length, 6);
    const r = L.conciliarFluxo(linhas);
    assert.strictEqual(r.ok, true, r.divergencias.join('; '));
    assert.strictEqual(r.resumo.saldoFinalAcumulado, r.resumo.saldoPeriodo);
  });
});

test('fluxo: filtros por unidade e por mês são disjuntos e coerentes', () => {
  const a = L.filtrarUnidade(FIX.fluxo, 'A');
  const b = L.filtrarUnidade(FIX.fluxo, 'B');
  assert.strictEqual(a.length + b.length, FIX.fluxo.length);
  const recorte = L.filtrarMeses(L.filtrarUnidade(FIX.fluxo, 'A'), '2026-02', '2026-04');
  assert.deepStrictEqual(recorte.map(l => l.mes), ['2026-02', '2026-03', '2026-04']);
  const somaRecorte = recorte.reduce((s, l) => s + l.entradas - l.saidas, 0);
  const r = L.resumoFluxo(recorte);
  assert.strictEqual(r.saldoPeriodo, somaRecorte);
});

test('fluxo: saldo acumulado é prefixo consistente dos saldos mensais', () => {
  const r = L.resumoFluxo(FIX.fluxo.filter(l => l.unidade === 'B'));
  let acc = 0;
  r.linhas.forEach((l) => {
    acc += l.saldo;
    assert.strictEqual(l.saldoAcumulado, acc);
    assert.strictEqual(l.saldo, l.entradas - l.saidas);
  });
});
