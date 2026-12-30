/* IVO Advocacia · motor de busca dos artigos, 30/12/2026
   Usado pela lista (/js/artigos.js) e pelas ferramentas para assistentes de IA (/js/agentes.js): os dois acham a mesma coisa.
   Funciona todo no aparelho; o que se digita não vai para lugar nenhum. */
window.ivoBusca = (function () {
  'use strict';
  var VAZIAS = ' a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para pra com sem e ou que qual quais quando como onde quem se eu me meu minha meus minhas seu sua foi fui esta estou ser tem tenho ter ja nao mais muito ao aos ate isso esse essa este ta to estava cai caiu quer querem quero posso pode podem preciso fazer fiz fez vou vai depois antes ainda direito advogado advogada advogados ';
  // Palavras que as pessoas usam para a mesma coisa: à esquerda, como a palavra digitada começa; à direita, o que também vale.
  var IGUAIS = [
    [/^conveni/, ['plano']], [/^(remedi|medicac)/, ['medicament']], [/^operaca/, ['cirurgi']], [/^autis/, ['aba', 'autis']], [/^mensalidad/, ['reajust', 'mensalidad']], [/^(aument|subi)/, ['reajust', 'aument']],
    [/^(neg(a(?!tivad)|o|u)|recus)/, ['negou', 'negad', 'negar', 'negativa', 'recus']], [/^(paga|cobr)/, ['pag', 'cobr', 'negou']],
    [/^(gravid|gestant)/, ['gravid', 'gestant']], [/^trabalh/, ['trabalh']], [/^(mandad|demit|dispens)/, ['demit', 'dispens', 'demissa']], [/^demiss/, ['demit', 'demissa']],
    [/^(apartament|casa|predio|obra)/, ['imovel', 'obra']], [/^(construtor|incorporador)/, ['construtor', 'imovel']], [/^chave/, ['chaves', 'entrega']], [/^desist/, ['distrat', 'desist']], [/^atras/, ['atras']],
    [/^(luz|energi)/, ['luz', 'energia']], [/^cort/, ['corte', 'cortar', 'cortad']], [/^(serasa|spc|suj|negativad)/, ['negativad']], [/^divid/, ['divida', 'negativad']],
    [/^(fraud|golp|roub|clon)/, ['golpe', 'fraud', 'cartao']], [/^(inss|aposentad|beneficio)/, ['inss', 'consignad', 'beneficio']], [/^emprestim/, ['emprestim', 'consignad']], [/^(devol|estorn|reembols)/, ['devol', 'reembols', 'volta']]
  ];
  function simples(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  // Tira o fim da palavra, para "atrasou", "atrasado" e "atraso" caírem no mesmo começo. Nunca deixa menos de quatro letras.
  function raizDe(p) { var r = p.replace(/(aram|eram|iram|ando|endo|indo|ados|adas|idos|idas|ado|ada|ido|ida|ou|eu|iu|am|ar|er|ir|os|as|es|a|o|e|s)$/, ''); return r.length >= 4 ? r : p; }
  function termos(q) {
    var ps = simples(q).split(' ').filter(function (p) { return p.length > 1 && VAZIAS.indexOf(' ' + p + ' ') < 0; });
    return ps.map(function (p) {
      var formas = [raizDe(p)];
      IGUAIS.forEach(function (x) { if (x[0].test(p)) formas = formas.concat(x[1]); });
      return formas;
    });
  }
  function acha(texto, formas) { return formas.some(function (f) { return (' ' + texto).indexOf(' ' + f) >= 0; }); }

  // Nota de cada artigo para a busca: título vale mais, depois seção, pergunta, descrição e quem assina. "faltam" = palavras sem nenhuma resposta.
  function avaliar(x, ts, area) {
    var nota = 0, faltam = 0, melhor = null, melhorNota = 0;
    ts.forEach(function (formas) {
      var n = (acha(x.t, formas) ? 10 : 0) + (acha(x.b, formas) ? 4 : 0) + (acha(area, formas) ? 3 : 0) + (acha(x.d, formas) ? 3 : 0) + (acha(x.p, formas) ? 3 : 0);
      var trechos = x.s.concat(x.q).filter(function (y) { return acha(y.n, formas); }).length;
      n += Math.min(trechos, 4);
      if (!n) faltam++;
      nota += n;
    });
    x.s.concat(x.q).forEach(function (y) {
      var n = ts.filter(function (f) { return acha(y.n, f); }).length;
      if (n > melhorNota) { melhorNota = n; melhor = y; }
    });
    var noTitulo = ts.filter(function (f) { return acha(x.t, f); }).length;
    return { nota: nota, faltam: faltam, trecho: melhorNota >= Math.min(2, ts.length) && melhorNota >= noTitulo ? melhor : null };
  }

  // Uma linha do /artigos/busca.json pronta para comparar.
  function linha(x) {
    return { t: simples(x.t), d: simples(x.d), b: simples(x.b), p: simples(x.p),
      s: x.s.map(function (y) { return { rotulo: y[0], id: y[1], n: simples(y[0]) }; }),
      q: x.q.map(function (y) { return { rotulo: y, id: 'perguntas', n: simples(y) }; }) };
  }
  return { simples: simples, termos: termos, avaliar: avaliar, linha: linha };
})();
