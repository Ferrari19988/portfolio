/* Fixture sintética — inventário operacional. Todos os dados são fictícios. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.FIX_INVENTARIO = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    meta: {
      rotulo: 'Dados sintéticos de demonstração — sem relação com operações reais.',
      horasPorPessoaDia: 8,
      diasUteisHorizonte: 10
    },
    blocos: [
      { id: 'B1', nome: 'Bloco A — Recebimento' },
      { id: 'B2', nome: 'Bloco B — Conferência' },
      { id: 'B3', nome: 'Bloco C — Expedição' }
    ],
    solicitacoes: [
      { id: 'S-001', blocoId: 'B1', tipo: 'Movimentação interna', itens: 40, esforcoHoras: 6, janelaDia: 1, status: 'rascunho',
        checklist: [{ texto: 'Confirmar endereços de destino', feito: false }, { texto: 'Separar material por lote', feito: false }, { texto: 'Registrar baixa no controle', feito: false }] },
      { id: 'S-002', blocoId: 'B1', tipo: 'Reabastecimento', itens: 25, esforcoHoras: 4, janelaDia: 1, status: 'rascunho',
        checklist: [{ texto: 'Conferir saldo de origem', feito: false }, { texto: 'Separar material por lote', feito: false }] },
      { id: 'S-003', blocoId: 'B2', tipo: 'Contagem cíclica', itens: 120, esforcoHoras: 8, janelaDia: 2, status: 'rascunho',
        checklist: [{ texto: 'Emitir lista de contagem', feito: false }, { texto: 'Contar cega por endereço', feito: false }, { texto: 'Tratar divergências', feito: false }, { texto: 'Aprovar ajuste', feito: false }] },
      { id: 'S-004', blocoId: 'B2', tipo: 'Inventário rotativo', itens: 60, esforcoHoras: 5, janelaDia: 3, status: 'rascunho',
        checklist: [{ texto: 'Emitir lista de contagem', feito: false }, { texto: 'Contar cega por endereço', feito: false }] },
      { id: 'S-005', blocoId: 'B3', tipo: 'Expedição de pedido', itens: 90, esforcoHoras: 7, janelaDia: 3, status: 'rascunho',
        checklist: [{ texto: 'Conferir itens do pedido', feito: false }, { texto: 'Consolidar carga', feito: false }, { texto: 'Emitir comprovante', feito: false }] },
      { id: 'S-006', blocoId: 'B3', tipo: 'Devolução ao estoque', itens: 15, esforcoHoras: 2, janelaDia: null, status: 'rascunho',
        checklist: [{ texto: 'Inspecionar condição do item', feito: false }, { texto: 'Definir endereço de retorno', feito: false }] }
    ],
    checklistPadraoPlanejamento: [
      'Confirmar janela e capacidade do dia',
      'Validar esforço estimado'
    ]
  };
});
