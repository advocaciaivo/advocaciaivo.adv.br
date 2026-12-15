/* IVO Advocacia · comportamento do site
   Nada se move sozinho. Este arquivo cuida do topo, do menu do celular, do
   sumário dos artigos e da origem das campanhas (para a mensagem do WhatsApp
   dizer de qual anúncio a pessoa veio). */
(function () {
  'use strict';

  // ------------------------------------------------- origem da campanha --
  // Anúncios devem levar ?utm_source=...&utm_campaign=... e, para distinguir um anúncio
  // do outro dentro da mesma campanha, &utm_content=... (ver CAMPANHAS.md).
  // A origem vale para a visita inteira e entra no fim da mensagem do WhatsApp.
  var CHAVE = 'ivo-origem';
  var q = new URLSearchParams(location.search);
  function limpo(v) { return (v || '').replace(/[^\w\-. ]/g, '').slice(0, 60); }
  var camp = limpo(q.get('utm_campaign') || q.get('c'));
  var fonte = limpo(q.get('utm_source')) || (q.get('gclid') ? 'google' : q.get('fbclid') ? 'meta' : '');
  var anuncio = limpo(q.get('utm_content'));
  // Só a visita paga esconde o menu nas páginas de ferramenta. O link do Perfil da Empresa no Google
  // (utm_medium=organic) e o da bio do Instagram trazem UTM, mas não são anúncio (09/12/2026).
  var meio = limpo(q.get('utm_medium'));
  var pago = /paid|cpc|ppc/i.test(meio) || !!q.get('gclid') || (!meio && /^(meta|fb|ig|facebook|instagram)$/i.test(fonte));
  try {
    if (camp || fonte) sessionStorage.setItem(CHAVE, JSON.stringify({ c: camp || '', f: fonte || '', a: anuncio || '', m: meio || '', pago: pago, p: location.pathname }));
  } catch (e) {}
  function lerOrigem() { try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  // Nomes das campanhas (preenchido pelo gerador a partir de fonte/campanhas.mjs).
  var CAMPANHAS = {"a01":"Plano de saúde: reajuste","saude-reajuste":"Plano de saúde: reajuste","a02":"Plano de saúde: demora para marcar ou autorizar","saude-prazo":"Plano de saúde: demora para marcar ou autorizar","a03":"Plano de saúde: negativa por carência","saude-carencia":"Plano de saúde: negativa por carência","a04":"Dívidas não contratadas (consignado, RMC, associação)","descontos":"Dívidas não contratadas (consignado, RMC, associação)","a05":"Benefício do INSS: descontos acima do limite","inss-margem":"Benefício do INSS: descontos acima do limite","a06":"Imóvel na planta: atraso na entrega","imovel-atraso":"Imóvel na planta: atraso na entrega","a07":"Imóvel na planta: rescisão (distrato)","imovel-distrato":"Imóvel na planta: rescisão (distrato)","a08":"Energia: conta alta ou recuperação de consumo","energia-conta":"Energia: conta alta ou recuperação de consumo","a09":"Energia: aviso de corte","energia-corte":"Energia: aviso de corte","a10":"Trabalho: o que entra na rescisão","trabalho-rescisao":"Trabalho: o que entra na rescisão","a11":"Trabalho: rescisão paga com atraso","trabalho-atraso":"Trabalho: rescisão paga com atraso","a12":"Trabalho: horas extras não pagas","trabalho-horas":"Trabalho: horas extras não pagas","a13":"Trabalho: FGTS não depositado","trabalho-fgts":"Trabalho: FGTS não depositado","a14":"Plano de saúde: negativa de cirurgia, exame ou tratamento","saude-negativa":"Plano de saúde: negativa de cirurgia, exame ou tratamento","a15":"Direito Bancário (fraudes, Pix, superendividamento)","bancario":"Direito Bancário (fraudes, Pix, superendividamento)","a16":"Direito do Consumidor (negativação, cobranças)","consumidor":"Direito do Consumidor (negativação, cobranças)","a17":"Direito Imobiliário (contratos, locação)","imobiliario":"Direito Imobiliário (contratos, locação)","a18":"Direito do Trabalho (vínculo, rescisão indireta, acidente)","trabalho":"Direito do Trabalho (vínculo, rescisão indireta, acidente)","a19":"Relato livre, por etapas","relato":"Relato livre, por etapas","a20":"Marca / institucional","institucional":"Marca / institucional"};
  // Códigos neutros (preenchidos pelo gerador): é o que a Meta e o Google recebem, nunca o tema da campanha ou da ferramenta.
  var CODIGOS = {"saude-reajuste":"a01","a01":"a01","saude-prazo":"a02","a02":"a02","saude-carencia":"a03","a03":"a03","descontos":"a04","a04":"a04","inss-margem":"a05","a05":"a05","imovel-atraso":"a06","a06":"a06","imovel-distrato":"a07","a07":"a07","energia-conta":"a08","a08":"a08","energia-corte":"a09","a09":"a09","trabalho-rescisao":"a10","a10":"a10","trabalho-atraso":"a11","a11":"a11","trabalho-horas":"a12","a12":"a12","trabalho-fgts":"a13","a13":"a13","saude-negativa":"a14","a14":"a14","bancario":"a15","a15":"a15","consumidor":"a16","a16":"a16","imobiliario":"a17","a17":"a17","trabalho":"a18","a18":"a18","relato":"a19","a19":"a19","institucional":"a20","a20":"a20"};
  var FERR = {"reajuste-do-plano":"f18rde","prazo-do-plano":"f1d2b7","carencia-do-plano":"f1r7se","descontos-nao-autorizados":"fq27if","margem-consignavel":"f4islx","juros-do-emprestimo":"f1p8zj","conta-de-luz":"f18zki","corte-de-energia":"f1fxj4","restituicao-em-dobro":"f1gbbv","baixa-da-negativacao":"f1pq96","entrega-do-imovel":"fmo36l","distrato-do-imovel":"ff3yea","verbas-da-rescisao":"f9bjqq","atraso-da-rescisao":"fom6fu","horas-extras":"f1ovey","fgts-nao-depositado":"fvjsim","organize-seu-caso":"ffb916"};
  window.ivoOrigem = function () {
    var o = lerOrigem();
    if (!o) return '';
    var nome = CAMPANHAS[o.c] ? CAMPANHAS[o.c] + ' [' + o.c + ']' : o.c;
    return 'Ref.: ' + [nome, o.f, o.a].filter(Boolean).join(' / ');
  };
  var origem = lerOrigem();
  if (origem && origem.pago) document.body.classList.add('veio-de-anuncio');

  // ------------------------------------------------------------ medição --
  // Só funciona se window.IVO_MEDICAO existir (preenchido em fonte/config.mjs)
  // e depois que a pessoa aceitar os cookies.
  // Para o Google e a Meta vai só o nome do evento, a ferramenta ou o botão usado e a campanha.
  // O que a pessoa respondeu (área, situação, urgência, valores) nunca sai do navegador por aqui.
  window.dataLayer = window.dataLayer || [];
  var PODE_SAIR = ['ferramenta', 'origem'];
  window.ivoEvento = function (nome, dados) {
    var d = {}; PODE_SAIR.forEach(function (k) { if (dados && dados[k] != null) d[k] = dados[k]; });
    if (d.ferramenta) d.ferramenta = FERR[d.ferramenta] || 'outra';
    if (origem) { d.campanha = CODIGOS[origem.c] || (origem.c ? 'outra' : ''); d.fonte = origem.f; if (origem.a) d.anuncio = origem.a; }
    window.dataLayer.push(Object.assign({ event: nome }, d));
    if (window.gtag) window.gtag('event', nome, d);
    if (window.fbq) window.fbq('trackCustom', nome, d);
    if (nome === 'whatsapp_clique' && window.fbq) window.fbq('track', 'Contact');
    // Evento padrão da Meta para a campanha de Leads (09/12/2026): "fez a conta" em qualquer ferramenta vira um Lead.
    // Não precisa de conversão personalizada nem da análise de eventos personalizados, e não leva tema nenhum.
    // Um Lead por visita (09/12/2026): quem refaz a conta ou usa outra ferramenta na mesma visita não conta de novo.
    if (nome === 'ferramenta_resultado' && window.fbq) {
      var ja = null; try { ja = sessionStorage.getItem('ivo-lead'); } catch (e) {}
      if (!ja) { window.fbq('track', 'Lead'); try { sessionStorage.setItem('ivo-lead', '1'); } catch (e) {} }
    }
  };
  var M = window.IVO_MEDICAO;
  function carregarMedicao() {
    if (M.googleTagId) {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + M.googleTagId; document.head.appendChild(s);
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', M.googleTagId);
    }
    if (M.metaPixelId) {
      /* eslint-disable */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      // Desliga a "configuração automática" do Pixel (09/12/2026): sem esta linha, a Meta recebe também os cliques em
      // botões (com o rótulo e o endereço de destino, que no WhatsApp traz o resumo da conta) e os metadados da página.
      // Tem de vir antes do init. Fonte: https://developers.facebook.com/docs/meta-pixel/advanced
      window.fbq('set', 'autoConfig', false, M.metaPixelId);
      window.fbq('init', M.metaPixelId); window.fbq('track', 'PageView');
    }
  }
  if (M && (M.googleTagId || M.metaPixelId)) {
    var aceite = null; try { aceite = localStorage.getItem('ivo-cookies'); } catch (e) {}
    if (aceite === 'sim') carregarMedicao();
    else if (aceite !== 'nao') {
      var barra = document.createElement('div');
      barra.className = 'cookies'; barra.setAttribute('data-tema', 'claro'); barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Cookies');
      barra.innerHTML = '<p>Usamos cookies de medição para saber quais anúncios e páginas são úteis. <a href="/privacidade/">Privacidade</a></p><div class="acoes"><button class="botao" type="button" data-c="sim">Aceitar</button><button class="botao" type="button" data-c="nao">Recusar</button></div>';
      document.body.appendChild(barra);
      barra.addEventListener('click', function (e) {
        var b = e.target.closest('[data-c]'); if (!b) return;
        try { localStorage.setItem('ivo-cookies', b.getAttribute('data-c')); } catch (x) {}
        if (b.getAttribute('data-c') === 'sim') carregarMedicao();
        barra.remove();
      });
    }
  }

  // Rodapé: "Preferências de cookies" apaga a escolha e mostra o aviso de novo.
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-cookies-prefs]')) return;
    try { localStorage.removeItem('ivo-cookies'); } catch (x) {}
    document.cookie = '_fbp=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
    location.reload();
  });

  // Links fixos de WhatsApp: acrescenta a origem e registra o clique.
  var tituloArtigo = location.pathname.indexOf('/artigos/') === 0 && document.querySelector('.artigo-capa h1');
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    var ref = window.ivoOrigem();
    if (tituloArtigo) {
      try { var w = new URL(a.href), m = w.searchParams.get('text') || ''; w.searchParams.set('text', m.replace(/Vim pelo site \([^)]*\)/, 'Vim pelo artigo "' + tituloArtigo.textContent.trim() + '"')); a.href = w.toString(); } catch (e) {}
    }
    if (ref) {
      try { var u = new URL(a.href); u.searchParams.set('text', (u.searchParams.get('text') || '') + '\n\n' + ref); a.href = u.toString(); } catch (e) {}
    }
    a.addEventListener('click', function () { window.ivoEvento('whatsapp_clique', { origem: a.getAttribute('data-wa') }); });
  });

  // ------------------------------------------------------------------ topo --
  var topo = document.querySelector('[data-topo]');
  function topoScroll() { topo.classList.toggle('is-solido', window.scrollY > 24); }

  // ------------------------------------------------------------------ menu --
  var botaoMenu = document.querySelector('.topo__menu');
  var menu = document.getElementById('menu-movel');
  var menuAberto = false;
  function abrirMenu(abrir) {
    menuAberto = abrir;
    botaoMenu.setAttribute('aria-expanded', String(abrir));
    botaoMenu.querySelector('.topo__menu-rot').textContent = abrir ? 'Fechar' : 'Menu';
    document.body.classList.toggle('menu-aberto', abrir);
    menu.hidden = !abrir;
    document.querySelectorAll('main, footer, .wa-flutuante').forEach(function (el) { el.inert = abrir; });
    if (abrir) { var primeiro = menu.querySelector('a'); if (primeiro) primeiro.focus(); }
  }
  if (botaoMenu) {
    botaoMenu.addEventListener('click', function () { abrirMenu(!menuAberto); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAberto) { abrirMenu(false); botaoMenu.focus(); } });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrirMenu(false); });
  }

  // ------------------------------------------------------ sumário do artigo --
  var sumario = document.querySelectorAll('.sumario a');
  if (sumario.length && 'IntersectionObserver' in window) {
    var porId = {};
    sumario.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
    var ioS = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { sumario.forEach(function (a) { a.removeAttribute('aria-current'); }); var a = porId[x.target.id]; if (a) a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(porId).forEach(function (id) { var h = document.getElementById(id); if (h) ioS.observe(h); });
  }

  // ------------------------------------------------- fotos que trocam --
  // [data-troca]: as fotos passam sozinhas a cada 4,5 s. As setas trocam na mão,
  // o botão de pausa segura a troca e, no celular, vale arrastar para o lado.
  // Com "reduzir movimento" ligado no aparelho, começam paradas.
  var ICO = {
    ant: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prox: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pausa: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6v12M15 6v12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    toca: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6.5v11l8.5-5.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-troca]'), function (fig) {
    var fotos = fig.querySelectorAll('picture');
    if (fotos.length < 2) return;
    var i = 0, timer = null, dentro = false;
    var rodando = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var barra = document.createElement('div');
    barra.className = 'n-troca__barra';
    barra.innerHTML = '<button type="button" class="n-troca__btn" data-t="ant" aria-label="Foto anterior">' + ICO.ant + '</button>' +
      '<span class="n-troca__conta"></span>' +
      '<button type="button" class="n-troca__btn" data-t="prox" aria-label="Próxima foto">' + ICO.prox + '</button>' +
      '<button type="button" class="n-troca__btn" data-t="pausa"></button>';
    fig.appendChild(barra);
    var conta = barra.querySelector('.n-troca__conta'), pausa = barra.querySelector('[data-t="pausa"]');
    function mostra(n) {
      i = (n + fotos.length) % fotos.length;
      Array.prototype.forEach.call(fotos, function (p, k) { p.classList.toggle('ativa', k === i); });
      conta.textContent = (i + 1) + ' / ' + fotos.length;
    }
    function agenda() {
      clearInterval(timer); timer = null;
      if (rodando && !dentro && !document.hidden) timer = setInterval(function () { mostra(i + 1); }, 4500);
    }
    function botao() {
      pausa.innerHTML = rodando ? ICO.pausa : ICO.toca;
      pausa.setAttribute('aria-label', rodando ? 'Pausar a troca de fotos' : 'Retomar a troca de fotos');
    }
    function passo(d) { mostra(i + d); conta.setAttribute('aria-live', 'polite'); agenda(); }
    barra.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      var t = b.getAttribute('data-t');
      if (t === 'pausa') { rodando = !rodando; botao(); agenda(); } else passo(t === 'prox' ? 1 : -1);
    });
    fig.addEventListener('mouseenter', function () { dentro = true; agenda(); });
    fig.addEventListener('mouseleave', function () { dentro = false; agenda(); });
    fig.addEventListener('focusin', function () { dentro = true; agenda(); });
    fig.addEventListener('focusout', function () { dentro = false; agenda(); });
    var x0 = null;
    fig.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    fig.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) passo(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('visibilitychange', agenda);
    fig.classList.add('n-troca--viva');
    mostra(0); botao(); agenda();
  });

  window.addEventListener('scroll', topoScroll, { passive: true });
  topoScroll();
})();
