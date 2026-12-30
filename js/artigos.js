/* IVO Advocacia · lista de artigos (/artigos/), 25/12/2026; por área do direito e por autor desde 30/12/2026
   A página já vem pronta do gerador, do mais novo ao mais antigo. Este arquivo só filtra, reordena e procura.
   - Área e autor: ficam no endereço (/artigos/#direito-a-saude/mateus-ivo), para poderem ser guardados, enviados e desfeitos com o
     "voltar". Os dois somam: com uma área escolhida, a conta de cada autor é a dessa área, e o contrário também.
   - Busca: acontece toda no aparelho; o que a pessoa digita não vai para o endereço nem para medição nenhuma.
   - Ordem, busca e "mostrar mais" ficam no histórico desta aba: quem abre um artigo e volta encontra a lista como deixou. */
(function () {
  'use strict';
  var raiz = document.querySelector('[data-acervo]');
  if (!raiz) return;
  var POR_VEZ = window.matchMedia('(max-width: 700px)').matches ? 8 : 12;
  var lista = raiz.querySelector('[data-acervo-itens]');
  var itens = Array.prototype.slice.call(lista.children);        // na ordem do gerador: mais novos primeiro
  var links = Array.prototype.slice.call(raiz.querySelectorAll('a[data-area]'));
  var autores = Array.prototype.slice.call(raiz.querySelectorAll('a[data-autor]'));
  var paineis = Array.prototype.slice.call(raiz.querySelectorAll('[data-painel]'));
  var novo = raiz.querySelector('[data-acervo-novo]');
  var status = raiz.querySelector('[data-acervo-status]');
  var ordem = document.getElementById('ordem-artigos');
  var caixaAutor = document.getElementById('autor-artigos');       // no celular, faz o papel da lista de autores
  var escolhas = raiz.querySelector('.acervo__escolhas');
  var mais = raiz.querySelector('[data-acervo-mais]');
  var vazio = raiz.querySelector('[data-acervo-vazio]');
  var vazioTitulo = raiz.querySelector('[data-acervo-vazio-titulo]');
  var vazioDica = raiz.querySelector('[data-acervo-vazio-dica]');
  var form = document.querySelector('[data-acervo-busca]');
  var campo = document.getElementById('busca-artigos');
  var LIMPO = { area: '', autor: '', ordem: 'novos', busca: '', tudo: false };
  var estado = Object.assign({}, LIMPO);

  // ------------------------------------------ busca (o motor está em busca.js) --
  var simples = ivoBusca.simples, termos = ivoBusca.termos;
  var indice = {}, pedido = null, nomes = {};
  autores.forEach(function (a) { nomes[a.dataset.autor] = a.dataset.nome || ''; });
  itens.forEach(function (li) { // antes de o índice chegar (ou se ele falhar), procura no que já está na página
    indice[li.dataset.slug] = { t: simples(li.querySelector('h3').textContent), d: simples(li.querySelector('div > p').textContent), b: '', p: simples(nomes[li.dataset.autor]), s: [], q: [] };
  });
  function carregar() {
    if (pedido) return;
    pedido = fetch('/artigos/busca.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (dados) {
      dados.forEach(function (x) { indice[x.a] = ivoBusca.linha(x); });
      if (estado.busca) desenhar();
    }).catch(function () { pedido = null; });
  }

  // ------------------------------------------------------------- desenhar --
  function plural(n) { return n === 1 ? '1 artigo' : n + ' artigos'; }
  function trecho(li, t) {
    var p = li.querySelector('.acervo__trecho');
    if (!t) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('p'); p.className = 'acervo__trecho'; li.querySelector('.acervo__meta').before(p); }
    p.textContent = 'Neste artigo: ';
    var a = document.createElement('a');
    a.href = '/artigos/' + li.dataset.slug + '/#' + t.id; a.textContent = t.rotulo;
    p.appendChild(a);
  }
  function escolhidos(area, autor) {
    return itens.filter(function (li) { return (!area || li.dataset.area === area) && (!autor || li.dataset.autor === autor); });
  }
  function endereco(area, autor) { return [area, autor].filter(Boolean).join('/'); }
  // Uma lista de escolhas (áreas ou autores): qual está escolhida, quantos artigos há em cada uma e para onde o link leva.
  // Escolha sem nenhum artigo continua à vista, com o zero, e não abre.
  function marcar(lista, chave) {
    lista.forEach(function (a) {
      var valor = a.dataset[chave], area = chave === 'area' ? valor : estado.area, autor = chave === 'autor' ? valor : estado.autor;
      var n = escolhidos(area, autor).length, fim = endereco(area, autor), atual = valor === estado[chave];
      a.querySelector('.acervo__conta').textContent = n;
      a.setAttribute('href', '/artigos/' + (fim ? '#' + fim : ''));
      if (atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (!n && !atual) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled');
      if (chave === 'autor') Array.prototype.forEach.call(caixaAutor.options, function (o) { if (o.value === valor) o.disabled = !n && !atual; });
    });
  }
  function desenhar() {
    var ts = termos(estado.busca), procurando = ts.length > 0, proximos = false;
    var area = links.filter(function (a) { return a.dataset.area === estado.area; })[0];
    var visiveis = escolhidos(estado.area, estado.autor);
    var notas = {};
    if (procurando) {
      visiveis.forEach(function (li) { notas[li.dataset.slug] = ivoBusca.avaliar(indice[li.dataset.slug], ts, simples(li.querySelector('.acervo__meta span').textContent)); });
      var todas = visiveis.filter(function (li) { return !notas[li.dataset.slug].faltam; });
      if (!todas.length && ts.length > 1) { // nenhuma com todas as palavras: mostra as que têm pelo menos metade, e diz isso
        todas = visiveis.filter(function (li) { return notas[li.dataset.slug].faltam <= ts.length / 2; });
        proximos = todas.length > 0;
      }
      visiveis = todas;
    }
    visiveis = visiveis.slice();
    if (procurando) visiveis.sort(function (a, b) { return notas[b.dataset.slug].nota - notas[a.dataset.slug].nota; });
    else if (estado.ordem === 'antigos') visiveis.reverse();

    // O destaque com foto é do artigo mais recente e só aparece na lista completa, na ordem do mais novo.
    var destaque = !procurando && !estado.area && !estado.autor && estado.ordem === 'novos';
    novo.hidden = !destaque;
    // Com autor escolhido, em cima da lista fica a pessoa; só com a área, a área.
    paineis.forEach(function (p) { p.hidden = procurando || p.dataset.painel !== (estado.autor || estado.area); });
    var linhas = destaque ? visiveis.filter(function (li) { return li.dataset.slug !== novo.dataset.acervoNovo; }) : visiveis;
    var teto = estado.tudo ? linhas.length : POR_VEZ;
    if (linhas.length - teto <= 2) teto = linhas.length; // não esconde um ou dois atrás de um botão
    itens.forEach(function (li) { li.hidden = true; });
    linhas.forEach(function (li, i) { li.hidden = i >= teto; lista.appendChild(li); trecho(li, procurando ? notas[li.dataset.slug].trecho : null); });
    lista.hidden = !linhas.length;
    var restam = linhas.length - teto;
    mais.hidden = restam <= 0;
    mais.textContent = 'Mostrar mais ' + plural(restam);
    vazio.hidden = visiveis.length > 0;
    vazioTitulo.textContent = procurando ? 'Nenhum artigo com essas palavras' : 'Nenhum artigo com essa escolha';
    vazioDica.hidden = !procurando;
    escolhas.hidden = procurando;
    marcar(links, 'area'); marcar(autores, 'autor');
    status.textContent = procurando
      ? (!visiveis.length ? 'Nenhum resultado' : proximos ? 'Nenhum artigo tem todas as palavras. Os mais próximos:' : plural(visiveis.length) + ' para "' + estado.busca.trim() + '"')
      : plural(visiveis.length);
    if (!procurando) { // no celular esta parte não aparece (o que foi escolhido está logo acima), mas o leitor de tela a diz
      var como = document.createElement('span');
      como.className = 'acervo__como';
      como.textContent = (area && area.dataset.nome ? ' de ' + area.dataset.nome : '') + (estado.autor ? (visiveis.length === 1 ? ' assinado por ' : ' assinados por ') + nomes[estado.autor] : '') + (visiveis.length < 2 || estado.autor ? '' : estado.ordem === 'novos' ? ', do mais recente ao mais antigo' : ', do mais antigo ao mais recente');
      status.appendChild(como);
    }
    ordem.value = estado.ordem;
    caixaAutor.value = estado.autor;
  }

  // ------------------------------------------------------------ histórico --
  // history.state é dividido com js/site.js (chave ivoBusca): aqui só se mexe na chave "acervo".
  function guardar(entradaNova) {
    var h = Object.assign({}, history.state, { acervo: Object.assign({}, estado) });
    var fim = endereco(estado.area, estado.autor), url = location.pathname + location.search + (fim ? '#' + fim : '');
    try { history[entradaNova ? 'pushState' : 'replaceState'](h, '', url); } catch (e) {}
  }
  function doEndereco() {
    var partes = location.hash.slice(1).split('/').filter(Boolean);
    var ver = function (lista, chave) { return partes.filter(function (x) { return lista.some(function (a) { return a.dataset[chave] === x; }); })[0] || ''; };
    var g = (history.state && history.state.acervo) || {};
    estado = { area: ver(links, 'area'), autor: ver(autores, 'autor'), ordem: g.ordem === 'antigos' ? 'antigos' : 'novos', busca: g.busca || '', tudo: !!g.tudo };
    campo.value = estado.busca;
    if (estado.busca) carregar();
    desenhar();
  }
  function aoTopoDaLista() { // só sobe se a pessoa já tinha passado do começo da lista
    var r = raiz.querySelector('[data-acervo-principal]').getBoundingClientRect();
    if (r.top < 0) window.scrollTo(0, window.scrollY + raiz.getBoundingClientRect().top - (document.querySelector('.topo') || raiz).offsetHeight);
  }

  // Ao trocar de área, de autor ou de ordem, a lista nova sobe um pouco e aparece. A busca não faz isso: a cada letra, cansaria.
  function entrar() {
    if (!raiz.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [novo].concat(paineis, lista).forEach(function (el) {
      if (!el.hidden) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22, .7, .2, 1)' });
    });
  }

  // -------------------------------------------------------------- comandos --
  function escolher(chave, valor) {
    if (estado[chave] === valor && !estado.busca) return;
    estado[chave] = valor; estado.tudo = false; estado.busca = ''; campo.value = '';
    guardar(true); desenhar(); aoTopoDaLista(); entrar();
  }
  [[links, 'area'], [autores, 'autor']].forEach(function (x) {
    x[0].forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (a.hasAttribute('aria-disabled')) { e.preventDefault(); return; }
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // abrir em outra aba continua funcionando
        e.preventDefault(); escolher(x[1], a.dataset[x[1]]);
      });
    });
  });
  caixaAutor.addEventListener('change', function () { escolher('autor', caixaAutor.value); });
  ordem.addEventListener('change', function () { estado.ordem = ordem.value; estado.tudo = false; guardar(); desenhar(); entrar(); });
  mais.addEventListener('click', function () {
    var primeiro = lista.querySelectorAll('li:not([hidden])').length;
    estado.tudo = true; guardar(); desenhar();
    var li = lista.querySelectorAll('li:not([hidden])')[primeiro];
    if (li) li.querySelector('a').focus({ preventScroll: true }); // quem usa teclado segue de onde estava
  });
  raiz.querySelector('[data-acervo-limpar]').addEventListener('click', function () {
    estado = Object.assign({}, LIMPO); campo.value = '';
    guardar(); desenhar(); campo.focus();
  });
  var espera = null;
  campo.addEventListener('focus', carregar);
  campo.addEventListener('input', function () {
    carregar(); clearTimeout(espera);
    espera = setTimeout(function () { estado.busca = campo.value; if (estado.busca.trim()) estado.area = estado.autor = ''; estado.tudo = false; guardar(); desenhar(); }, 140);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(espera);
    estado.busca = campo.value; if (estado.busca.trim()) estado.area = estado.autor = '';
    guardar(); desenhar();
    if (window.matchMedia('(pointer: coarse)').matches) campo.blur(); // no celular, fecha o teclado e deixa ver a lista
  });
  window.addEventListener('popstate', doEndereco);
  window.addEventListener('hashchange', doEndereco);
  doEndereco();

  // Quem chega por um link já com a pessoa ou a área escolhida (o nome na página da equipe, a área no alto de um artigo) encontra a
  // escolha à vista: se ela ficou abaixo da tela, como no celular, a página abre no começo da lista. Quem volta ou recarrega fica onde estava.
  (function () {
    var chegada = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    var painel = paineis.filter(function (p) { return !p.hidden; })[0];
    if (!painel || (chegada && chegada.type !== 'navigate') || painel.getBoundingClientRect().bottom <= window.innerHeight) return;
    var y = raiz.querySelector('[data-acervo-principal]').getBoundingClientRect().top + window.scrollY - (document.querySelector('.topo') || raiz).offsetHeight - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  })();
})();
