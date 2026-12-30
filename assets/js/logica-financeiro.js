/* Lógica pura da gestão financeira — sem DOM, testável em Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.LogicaFinanceiro = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function totalDre(no) {
    if (!no) return 0;
    if (no.tipo === 'linha') return no.valor;
    return no.filhos.reduce(function (acc, f) { return acc + totalDre(f); }, 0);
  }

  function encontrarGrupo(no, id) {
    if (!no) return null;
    if (no.id === id) return no;
    if (no.filhos) {
      for (var i = 0; i < no.filhos.length; i++) {
        var achou = encontrarGrupo(no.filhos[i], id);
        if (achou) return achou;
      }
    }
    return null;
  }

  function indicadores(raiz) {
    function t(id) {
      var g = encontrarGrupo(raiz, id);
      return g ? totalDre(g) : 0;
    }
    var receitaBruta = t('receita-bruta');
    var deducoes = t('deducoes');
    var custos = t('custos');
    var despesas = t('despesas');
    var receitaLiquida = receitaBruta - deducoes;
    var lucroBruto = receitaLiquida - custos;
    var resultado = lucroBruto - despesas;
    return {
      receitaBruta: receitaBruta,
      deducoes: deducoes,
      receitaLiquida: receitaLiquida,
      custos: custos,
      lucroBruto: lucroBruto,
      despesas: despesas,
      resultadoOperacional: resultado,
      margemOperacional: receitaBruta > 0 ? resultado / receitaBruta : null
    };
  }

  /* Reconciliação: grupos com 'totalDeclarado' conferem com a soma dos filhos
     e os subtotais derivados são coerentes entre si. */
  function conciliarDre(raiz) {
    var divergencias = [];
    function percorrer(no, caminho) {
      if (no.tipo !== 'grupo') return;
      if (typeof no.totalDeclarado === 'number') {
        var soma = totalDre(no);
        if (soma !== no.totalDeclarado) {
          divergencias.push(caminho + ': somado ' + soma + ' ≠ declarado ' + no.totalDeclarado);
        }
      }
      (no.filhos || []).forEach(function (f) { percorrer(f, caminho + ' > ' + f.nome); });
    }
    percorrer(raiz, raiz.nome);
    var ind = indicadores(raiz);
    if (ind.receitaLiquida !== ind.receitaBruta - ind.deducoes) divergencias.push('Receita líquida incoerente.');
    if (ind.lucroBruto !== ind.receitaLiquida - ind.custos) divergencias.push('Lucro bruto incoerente.');
    if (ind.resultadoOperacional !== ind.lucroBruto - ind.despesas) divergencias.push('Resultado operacional incoerente.');
    return { ok: divergencias.length === 0, divergencias: divergencias, indicadores: ind };
  }

  function filtrarUnidade(linhas, unidadeId) {
    return linhas.filter(function (l) { return l.unidade === unidadeId; });
  }

  function filtrarMeses(linhas, mesInicio, mesFim) {
    return linhas.filter(function (l) {
      return (!mesInicio || l.mes >= mesInicio) && (!mesFim || l.mes <= mesFim);
    });
  }

  function resumoFluxo(linhas) {
    var ordenadas = linhas.slice().sort(function (a, b) { return a.mes < b.mes ? -1 : a.mes > b.mes ? 1 : 0; });
    var acumulado = 0;
    var linhasComSaldo = ordenadas.map(function (l) {
      var saldo = l.entradas - l.saidas;
      acumulado += saldo;
      return { mes: l.mes, unidade: l.unidade, entradas: l.entradas, saidas: l.saidas, saldo: saldo, saldoAcumulado: acumulado };
    });
    var totalEntradas = ordenadas.reduce(function (a, l) { return a + l.entradas; }, 0);
    var totalSaidas = ordenadas.reduce(function (a, l) { return a + l.saidas; }, 0);
    return {
      linhas: linhasComSaldo,
      totalEntradas: totalEntradas,
      totalSaidas: totalSaidas,
      saldoPeriodo: totalEntradas - totalSaidas,
      saldoFinalAcumulado: acumulado
    };
  }

  /* Reconciliação do fluxo: saldo final acumulado = soma dos saldos mensais;
     total do período = soma das linhas mensais. */
  function conciliarFluxo(linhas) {
    var r = resumoFluxo(linhas);
    var somaSaldos = r.linhas.reduce(function (a, l) { return a + l.saldo; }, 0);
    var divergencias = [];
    if (r.saldoFinalAcumulado !== somaSaldos) divergencias.push('Saldo acumulado difere da soma dos saldos mensais.');
    if (r.saldoPeriodo !== r.totalEntradas - r.totalSaidas) divergencias.push('Saldo do período incoerente.');
    var somaEntradasSaidas = r.linhas.reduce(function (a, l) { return a + l.entradas + l.saidas; }, 0);
    if (r.totalEntradas + r.totalSaidas !== somaEntradasSaidas) divergencias.push('Totais não conferem com as linhas mensais.');
    return { ok: divergencias.length === 0, divergencias: divergencias, resumo: r };
  }

  return {
    totalDre: totalDre,
    encontrarGrupo: encontrarGrupo,
    indicadores: indicadores,
    conciliarDre: conciliarDre,
    filtrarUnidade: filtrarUnidade,
    filtrarMeses: filtrarMeses,
    resumoFluxo: resumoFluxo,
    conciliarFluxo: conciliarFluxo
  };
});
