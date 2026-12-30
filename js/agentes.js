/* IVO Advocacia · o que o site oferece a assistentes de IA que navegam por ele (WebMCP, rascunho do W3C), 30/12/2026
   Carregado pelo site.js só onde o navegador tem quem use, como o navegador do ChatGPT. Para as outras pessoas, custo zero.
   Três ferramentas, todas de leitura: nenhuma envia mensagem, guarda dado ou preenche formulário. A mensagem do WhatsApp volta
   como endereço pronto; quem abre, revisa e envia é a pessoa. */
(function () {
  'use strict';
  var mc = document.modelContext || navigator.modelContext;
  if (!mc || !mc.registerTool) return;
  var BASE = location.origin, v = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
  function texto(t) { return { content: [{ type: 'text', text: t }] }; }
  function busca(caminho, tipo) { return fetch(caminho).then(function (r) { if (!r.ok) throw new Error('não abriu ' + caminho); return r[tipo](); }); }
  function motor() {
    return window.ivoBusca ? Promise.resolve() : new Promise(function (ok, erro) {
      var s = document.createElement('script'); s.src = '/js/busca.js' + (v ? '?' + v : ''); s.onload = ok; s.onerror = erro; document.head.appendChild(s);
    });
  }
  var RESSALVA = '\n\nConteúdo informativo. Cada situação depende dos documentos e precisa ser avaliada por um advogado.';
  function registra(f) { try { var p = mc.registerTool(f); if (p && p.catch) p.catch(function () {}); } catch (e) { /* rascunho do W3C: se o formato mudar, o site segue igual */ } }

  registra({
    name: 'buscar_artigos',
    title: 'Buscar nos artigos do escritório',
    description: 'Procura, nos artigos da IVO Advocacia (Brasília, DF), os que tratam de uma dúvida jurídica escrita com palavras comuns. Devolve até cinco, com título, resumo e o endereço da parte que trata do assunto.',
    inputSchema: { type: 'object', properties: { pergunta: { type: 'string', description: 'A dúvida, com as palavras da pessoa. Exemplo: plano negou cirurgia', maxLength: 200 } }, required: ['pergunta'], additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: function (dados) {
      var q = String((dados || {}).pergunta || '').slice(0, 200);
      return Promise.all([motor(), busca('/artigos/busca.json', 'json')]).then(function (r) {
        var ts = window.ivoBusca.termos(q);
        if (!ts.length) return texto('Escreva a dúvida com pelo menos uma palavra do assunto. Lista completa: ' + BASE + '/artigos/');
        var achados = r[1].map(function (x) { return { x: x, n: window.ivoBusca.avaliar(window.ivoBusca.linha(x), ts, '') }; })
          .filter(function (y) { return y.n.nota > 0 && y.n.faltam <= ts.length / 2; })
          .sort(function (a, b) { return a.n.faltam - b.n.faltam || b.n.nota - a.n.nota; }).slice(0, 5);
        if (!achados.length) return texto('Nenhum artigo trata disso. Lista completa: ' + BASE + '/artigos/');
        return texto(achados.map(function (y) {
          return '- ' + y.x.t + '\n  ' + y.x.d + '\n  ' + BASE + '/artigos/' + y.x.a + '/' + (y.n.trecho ? '#' + y.n.trecho.id + ' (' + y.n.trecho.rotulo + ')' : '');
        }).join('\n') + RESSALVA);
      });
    }
  });

  registra({
    name: 'dados_do_escritorio',
    title: 'Dados do escritório',
    description: 'Devolve endereço, horário, contato, registro na OAB/DF, equipe, áreas de atuação e calculadoras da IVO Advocacia e Consultoria Jurídica, em Brasília.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: function () { return busca('/llms.txt', 'text').then(function (t) { return texto(t.split('\n## Artigos')[0]); }); }
  });

  registra({
    name: 'preparar_mensagem_whatsapp',
    title: 'Preparar mensagem para o escritório',
    description: 'Monta o endereço do WhatsApp do escritório com a mensagem já escrita. Não envia nada: a pessoa abre o endereço, revisa o texto e decide se envia. Mostre a mensagem à pessoa antes de abrir. Não inclua CPF, senha, número de conta nem documento.',
    inputSchema: { type: 'object', properties: { mensagem: { type: 'string', description: 'Resumo da situação em até 600 caracteres, sem documento nem dado bancário', maxLength: 600 } }, required: ['mensagem'], additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: function (dados) {
      var m = String((dados || {}).mensagem || '').trim().slice(0, 600);
      var a = document.querySelector('a[href^="https://wa.me/"]');
      if (!m) return Promise.resolve(texto('Falta a mensagem.'));
      if (!a) return Promise.resolve(texto('Contato: ' + BASE + '/contato/'));
      return Promise.resolve(texto('Mensagem pronta, ainda não enviada: ' + a.href.split('?')[0] + '?text=' + encodeURIComponent('Olá, equipe IVO. ' + m)));
    }
  });
})();
