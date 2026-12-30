/* Fixture sintética — gestão financeira. Cenário, unidade e valores fictícios. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.FIX_FINANCEIRO = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function drePara(receitas, deducoes, custos, despesas) {
    return {
      id: 'raiz', tipo: 'grupo', nome: 'DRE — ' + 'resumo do período', filhos: [
        { id: 'receita-bruta', tipo: 'grupo', nome: 'Receita operacional bruta', filhos: receitas },
        { id: 'deducoes', tipo: 'grupo', nome: 'Deduções da receita', filhos: deducoes },
        { id: 'custos', tipo: 'grupo', nome: 'Custos operacionais', filhos: custos },
        { id: 'despesas', tipo: 'grupo', nome: 'Despesas operacionais', filhos: [
          { id: 'despesas-comerciais', tipo: 'grupo', nome: 'Comerciais', filhos: despesas.comerciais },
          { id: 'despesas-administrativas', tipo: 'grupo', nome: 'Administrativas', filhos: despesas.administrativas }
        ] }
      ]
    };
  }

  function linha(id, nome, valor) { return { id: id, tipo: 'linha', nome: nome, valor: valor }; }

  return {
    meta: {
      rotulo: 'Cenário, unidade e valores fictícios — apenas para demonstração.',
      moeda: 'BRL'
    },
    cenarios: [
      { id: 'base', nome: 'Cenário base (fictício)' },
      { id: 'otimizado', nome: 'Cenário otimizado (fictício)' }
    ],
    unidades: [
      { id: 'A', nome: 'Unidade Demo A' },
      { id: 'B', nome: 'Unidade Demo B' }
    ],
    dre: {
      base: drePara(
        [ linha('rv-produtos', 'Venda de produtos', 320000), linha('rv-servicos', 'Prestação de serviços', 95000) ],
        [ linha('rd-impostos', 'Impostos sobre vendas', 41500), linha('rd-devolucoes', 'Devoluções e abatimentos', 3500) ],
        [ linha('c-insumos', 'Insumos e materiais', 128000), linha('c-servicos-terceiros', 'Serviços de terceiros', 46000), linha('c-logistica', 'Logística', 23000) ],
        { comerciais: [ linha('dc-equipe', 'Equipe comercial', 38000), linha('dc-marketing', 'Marketing', 16500) ],
          administrativas: [ linha('da-equipe', 'Equipe administrativa', 52000), linha('da-ocupacao', 'Ocupação e utilidades', 21000), linha('da-sistemas', 'Sistemas', 12000) ] }
      ),
      otimizado: drePara(
        [ linha('rv-produtos', 'Venda de produtos', 338000), linha('rv-servicos', 'Prestação de serviços', 104000) ],
        [ linha('rd-impostos', 'Impostos sobre vendas', 44200), linha('rd-devolucoes', 'Devoluções e abatimentos', 3800) ],
        [ linha('c-insumos', 'Insumos e materiais', 121000), linha('c-servicos-terceiros', 'Serviços de terceiros', 44000), linha('c-logistica', 'Logística', 21500) ],
        { comerciais: [ linha('dc-equipe', 'Equipe comercial', 38000), linha('dc-marketing', 'Marketing', 15200) ],
          administrativas: [ linha('da-equipe', 'Equipe administrativa', 52000), linha('da-ocupacao', 'Ocupação e utilidades', 20500), linha('da-sistemas', 'Sistemas', 12000) ] }
      )
    },
    fluxo: [
      { mes: '2026-01', unidade: 'A', entradas: 78000, saidas: 64500 },
      { mes: '2026-02', unidade: 'A', entradas: 82000, saidas: 68900 },
      { mes: '2026-03', unidade: 'A', entradas: 91500, saidas: 71200 },
      { mes: '2026-04', unidade: 'A', entradas: 74000, saidas: 63800 },
      { mes: '2026-05', unidade: 'A', entradas: 88300, saidas: 70100 },
      { mes: '2026-06', unidade: 'A', entradas: 96000, saidas: 75400 },
      { mes: '2026-01', unidade: 'B', entradas: 52000, saidas: 47300 },
      { mes: '2026-02', unidade: 'B', entradas: 49500, saidas: 51200 },
      { mes: '2026-03', unidade: 'B', entradas: 61000, saidas: 50800 },
      { mes: '2026-04', unidade: 'B', entradas: 57000, saidas: 46400 },
      { mes: '2026-05', unidade: 'B', entradas: 63200, saidas: 52900 },
      { mes: '2026-06', unidade: 'B', entradas: 68900, saidas: 55600 }
    ]
  };
});
