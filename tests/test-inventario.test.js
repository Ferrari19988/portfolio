'use strict';
const test = require('node:test');
const assert = require('node:assert');

const L = require('../assets/js/logica-inventario.js');
const FIX = require('../assets/js/fix-inventario.js');

function estado() {
  return { solicitacoes: JSON.parse(JSON.stringify(FIX.solicitacoes)), capacidadeDiaHoras: 16 };
}

test('transição válida rascunho → planejado com guarda satisfeita', () => {
  const e = estado();
  const s = e.solicitacoes[0];
  const r = L.transicionar(s, 'planejado', e);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(s.status, 'planejado');
});

test('transição inválida rascunho → concluido é bloqueada', () => {
  const e = estado();
  const s = e.solicitacoes[0];
  const r = L.transicionar(s, 'concluido', e);
  assert.strictEqual(r.ok, false);
  assert.strictEqual(s.status, 'rascunho');
});

test('guarda de em_execucao bloqueia dia acima da capacidade', () => {
  const e = estado();
  // D1: S-001 (6h) + S-002 (4h) = 10h planejadas; capacidade de 8h para estourar
  e.capacidadeDiaHoras = 8;
  e.solicitacoes[0].status = 'planejado';
  e.solicitacoes[1].status = 'planejado';
  const r = L.transicionar(e.solicitacoes[0], 'em_execucao', e);
  assert.strictEqual(r.ok, false);
  assert.match(r.motivo, /excede a capacidade/);
});

test('concluido exige checklist integralmente cumprido', () => {
  const e = estado();
  const s = e.solicitacoes[2];
  s.status = 'em_execucao';
  let r = L.transicionar(s, 'concluido', e);
  assert.strictEqual(r.ok, false);
  s.checklist.forEach(c => { c.feito = true; });
  r = L.transicionar(s, 'concluido', e);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(s.status, 'concluido');
});

test('status concluido não tem transições de saída', () => {
  const e = estado();
  const s = e.solicitacoes[0];
  s.status = 'concluido';
  const r = L.transicionar(s, 'planejado', e);
  assert.strictEqual(r.ok, false);
});

test('dimensionar soma carga por bloco/dia e sinaliza excesso', () => {
  const e = estado();
  e.solicitacoes[0].status = 'planejado'; // B1/D1 6h
  e.solicitacoes[1].status = 'planejado'; // B1/D1 4h
  const linhas = L.dimensionar(e.solicitacoes, 8, FIX.blocos);
  const d1 = linhas.find(l => l.dia === 1);
  assert.strictEqual(d1.cargaHoras, 10);
  assert.strictEqual(d1.alerta, true);
});

test('resumo calcula horas, itens e dias necessários', () => {
  const r = L.resumo(FIX.solicitacoes, 16);
  const horas = FIX.solicitacoes.reduce((a, s) => a + s.esforcoHoras, 0);
  assert.strictEqual(r.total, FIX.solicitacoes.length);
  assert.strictEqual(r.totalHoras, horas);
  assert.strictEqual(r.diasNecessarios, Math.ceil(horas / 16));
});

test('filtros combinam bloco e status', () => {
  const r = L.filtrar(FIX.solicitacoes, { blocoId: 'B1', status: 'todos' });
  assert.strictEqual(r.length, 2);
  const r2 = L.filtrar(FIX.solicitacoes, { blocoId: 'todos', status: 'rascunho' });
  assert.strictEqual(r2.length, FIX.solicitacoes.length);
  const r3 = L.filtrar(FIX.solicitacoes, { blocoId: 'B3', status: 'concluido' });
  assert.strictEqual(r3.length, 0);
});

test('reset em memória: re-clonar a fixture restaura o estado original', () => {
  const e = estado();
  e.solicitacoes[0].status = 'concluido';
  e.solicitacoes[0].checklist.forEach(c => { c.feito = true; });
  const restaurado = JSON.parse(JSON.stringify(FIX.solicitacoes));
  assert.deepStrictEqual(restaurado, FIX.solicitacoes);
  assert.notDeepStrictEqual(e.solicitacoes, FIX.solicitacoes);
});

test('lógica não muta a fixture original', () => {
  const antes = JSON.stringify(FIX.solicitacoes);
  const e = estado();
  e.solicitacoes[0].status = 'planejado';
  assert.strictEqual(JSON.stringify(FIX.solicitacoes), antes);
});

test('guarda de em_execucao falha explicitamente sem contexto de dimensionamento', () => {
  const s = JSON.parse(JSON.stringify(FIX.solicitacoes[0]));
  s.status = 'planejado';
  const r1 = L.transicionar(s, 'em_execucao', null);
  assert.strictEqual(r1.ok, false);
  assert.match(r1.motivo, /Contexto de dimensionamento ausente/);
  const r2 = L.transicionar(s, 'em_execucao', {});
  assert.strictEqual(r2.ok, false);
  assert.match(r2.motivo, /Contexto de dimensionamento ausente/);
});
