/* IVO Advocacia · comportamento do site
   Este arquivo cuida do topo, do menu do celular, das fotos que abrem e trocam,
   do sumário dos artigos e da origem das campanhas (para a mensagem do WhatsApp
   dizer de qual anúncio a pessoa veio). Sozinha, só a foto do escritório troca,
   a cada 30 segundos; o resto do movimento responde a quem está na página. */
(function () {
  'use strict';
  var VERSAO = (document.currentScript && document.currentScript.src.split('?')[1]) || '';

  // ------------------------------------------------- origem da campanha --
  // Anúncios devem levar ?utm_source=...&utm_campaign=... e, para distinguir um anúncio
  // do outro dentro da mesma campanha, &utm_content=... (ver CAMPANHAS.md).
  // A origem vale para a visita inteira e entra no fim da mensagem do WhatsApp.
  var CHAVE = 'ivo-origem';
  var q = new URLSearchParams(location.search);
  // Tira o acento antes de filtrar ("brasília" vira "brasilia", e não "braslia") e corta logo, para texto enorme não pesar.
  function limpo(v) { return (v || '').slice(0, 300).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\-. ]/g, '').slice(0, 60); }
  var camp = limpo(q.get('utm_campaign') || q.get('c'));
  var fonte = limpo(q.get('utm_source')) || (q.get('gclid') ? 'google' : q.get('fbclid') ? 'meta' : '');
  var anuncio = limpo(q.get('utm_content'));
  // Palavra-chave do Google (utm_term={keyword} no link do anúncio, 22/12/2026): vai só para a mensagem do WhatsApp, nunca para
  // os eventos de medição. Se o Google não trocar o {keyword}, ela fica de fora.
  var palavra = q.get('utm_term') || '';
  var termo = /^\s*\{/.test(palavra) ? '' : limpo(palavra).trim();
  // Sai do endereço assim que é lida, antes de qualquer etiqueta: a visita que a Meta registra leva o endereço inteiro da página.
  // Saem também "area" e "caso", do Organize seu caso: dizem o assunto da pessoa (22/12/2026). O endereço completo fica só na
  // memória desta página, em IVO_BUSCA, para js/ferramentas.js abrir na etapa certa.
  // Os outros parâmetros (gclid, fbclid, utm_campaign...) ficam exatamente como vieram.
  try {
    // Ao recarregar ou voltar, o endereço já vem limpo: vale o que ficou no histórico desta aba (não sai do aparelho).
    var chegada = ((performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}).type;
    var guardada = history.state && history.state.ivoBusca;
    window.IVO_BUSCA = (/^(reload|back_forward)$/.test(chegada) && guardada) || location.search;
    var pares = location.search.slice(1).split('&');
    var ficam = pares.filter(function (p) {
      var n = p.split('=')[0];
      try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch (e) {}
      return !/^(utm_term|area|caso)$/i.test(n.trim());
    });
    if (guardada || ficam.length !== pares.length) history.replaceState({ ivoBusca: window.IVO_BUSCA }, '', location.origin + location.pathname + (ficam.length ? '?' + ficam.join('&') : '') + location.hash);
  } catch (e) {}
  // Só a visita paga esconde o menu nas páginas de ferramenta. O link do Perfil da Empresa no Google
  // (utm_medium=organic) e o da bio do Instagram trazem UTM, mas não são anúncio (09/12/2026).
  var meio = limpo(q.get('utm_medium'));
  var pago = /paid|cpc|ppc/i.test(meio) || !!q.get('gclid') || (!meio && /^(meta|fb|ig|facebook|instagram)$/i.test(fonte));
  try {
    if (camp || fonte) {
      // Ao recarregar ou voltar, o endereço já não traz a palavra: vale a que foi guardada na chegada, se o anúncio é o mesmo.
      var antes = lerOrigem();
      if (!termo && antes && antes.c === camp && antes.f === fonte) termo = antes.t || '';
      sessionStorage.setItem(CHAVE, JSON.stringify({ c: camp || '', f: fonte || '', a: anuncio || '', t: termo || '', m: meio || '', pago: pago, p: location.pathname }));
    }
  } catch (e) {}
  function lerOrigem() { try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  // Nomes das campanhas (preenchido pelo gerador a partir de fonte/campanhas.mjs).
  var CAMPANHAS = {"a01":"Plano de saúde: reajuste","saude-reajuste":"Plano de saúde: reajuste","a02":"Plano de saúde: demora para marcar ou autorizar","saude-prazo":"Plano de saúde: demora para marcar ou autorizar","a03":"Plano de saúde: negativa por carência","saude-carencia":"Plano de saúde: negativa por carência","a04":"Dívidas não contratadas (consignado, RMC, associação)","descontos":"Dívidas não contratadas (consignado, RMC, associação)","a05":"Benefício do INSS: descontos acima do limite","inss-margem":"Benefício do INSS: descontos acima do limite","a06":"Imóvel na planta: atraso na entrega","imovel-atraso":"Imóvel na planta: atraso na entrega","a07":"Imóvel na planta: rescisão (distrato)","imovel-distrato":"Imóvel na planta: rescisão (distrato)","a08":"Energia: conta alta ou recuperação de consumo","energia-conta":"Energia: conta alta ou recuperação de consumo","a09":"Energia: aviso de corte","energia-corte":"Energia: aviso de corte","a10":"Trabalho: o que entra na rescisão","trabalho-rescisao":"Trabalho: o que entra na rescisão","a11":"Trabalho: rescisão paga com atraso","trabalho-atraso":"Trabalho: rescisão paga com atraso","a12":"Trabalho: horas extras não pagas","trabalho-horas":"Trabalho: horas extras não pagas","a13":"Trabalho: FGTS não depositado","trabalho-fgts":"Trabalho: FGTS não depositado","a14":"Plano de saúde: negativa de cirurgia, exame ou tratamento","saude-negativa":"Plano de saúde: negativa de cirurgia, exame ou tratamento","a15":"Direito Bancário (fraudes, Pix, superendividamento)","bancario":"Direito Bancário (fraudes, Pix, superendividamento)","a16":"Direito do Consumidor (negativação, cobranças)","consumidor":"Direito do Consumidor (negativação, cobranças)","a17":"Direito Imobiliário (contratos, locação)","imobiliario":"Direito Imobiliário (contratos, locação)","a18":"Direito do Trabalho (vínculo, rescisão indireta, acidente)","trabalho":"Direito do Trabalho (vínculo, rescisão indireta, acidente)","a19":"Relato livre, por etapas","relato":"Relato livre, por etapas","a20":"Marca / institucional","institucional":"Marca / institucional","a21":"Trabalhista","trabalhista":"Trabalhista"};
  // Códigos neutros (preenchidos pelo gerador): é o que a Meta e o Google recebem, nunca o tema da campanha ou da ferramenta.
  var CODIGOS = {"saude-reajuste":"a01","a01":"a01","saude-prazo":"a02","a02":"a02","saude-carencia":"a03","a03":"a03","descontos":"a04","a04":"a04","inss-margem":"a05","a05":"a05","imovel-atraso":"a06","a06":"a06","imovel-distrato":"a07","a07":"a07","energia-conta":"a08","a08":"a08","energia-corte":"a09","a09":"a09","trabalho-rescisao":"a10","a10":"a10","trabalho-atraso":"a11","a11":"a11","trabalho-horas":"a12","a12":"a12","trabalho-fgts":"a13","a13":"a13","saude-negativa":"a14","a14":"a14","bancario":"a15","a15":"a15","consumidor":"a16","a16":"a16","imobiliario":"a17","a17":"a17","trabalho":"a18","a18":"a18","relato":"a19","a19":"a19","institucional":"a20","a20":"a20","trabalhista":"a21","a21":"a21"};
  var FERR = {"reajuste-do-plano":"f18rde","prazo-do-plano":"f1d2b7","carencia-do-plano":"f1r7se","descontos-nao-autorizados":"fq27if","margem-consignavel":"f4islx","juros-do-emprestimo":"f1p8zj","conta-de-luz":"f18zki","corte-de-energia":"f1fxj4","restituicao-em-dobro":"f1gbbv","baixa-da-negativacao":"f1pq96","entrega-do-imovel":"fmo36l","distrato-do-imovel":"ff3yea","verbas-da-rescisao":"f9bjqq","atraso-da-rescisao":"fom6fu","horas-extras":"f1ovey","fgts-nao-depositado":"fvjsim","organize-seu-caso":"ffb916"};
  window.ivoOrigem = function () {
    var o = lerOrigem();
    if (!o) return '';
    // Nas páginas de anúncio (30/12/2026) o código vai curto ("Ref.: a21 acidente"): quem vai enviar não vê a palavra que digitou no Google.
    if (document.body.classList.contains('pagina-anuncio')) { var curto = [o.c || o.f, o.a].filter(Boolean).join(' '); return curto ? 'Ref.: ' + curto : ''; }
    var nome = CAMPANHAS[o.c] ? CAMPANHAS[o.c] + ' [' + o.c + ']' : o.c;
    return 'Ref.: ' + [nome, o.f, o.a, o.t].filter(Boolean).join(' / ');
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
  // O que a pessoa faz com o aviso de cookies ainda na tela fica guardado aqui, só na memória desta página (22/12/2026).
  // Sai se ela tocar em "Aceitar"; se recusar ou sair da página, é descartado.
  var ESPERA = null;
  window.ivoEvento = function (nome, dados) {
    var d = {}; PODE_SAIR.forEach(function (k) { if (dados && dados[k] != null) d[k] = dados[k]; });
    if (d.ferramenta) d.ferramenta = FERR[d.ferramenta] || 'outra';
    if (origem) { d.campanha = CODIGOS[origem.c] || (origem.c ? 'outra' : ''); d.fonte = origem.f; if (origem.a) d.anuncio = origem.a; }
    window.dataLayer.push(Object.assign({ event: nome }, d));
    if (window.gtag || window.fbq) enviar(nome, d); else if (ESPERA && ESPERA.length < 40) ESPERA.push([nome, d]);
  };
  function enviar(nome, d) {
    // Os eventos com nome próprio só servem ao Analytics (G-). Para o Google Ads (AW-) vai só a conversão, logo abaixo.
    if (window.gtag && M && /^G-/.test(M.googleTagId || '')) window.gtag('event', nome, d);
    if (window.fbq) window.fbq('trackCustom', nome, d);
    if (nome === 'whatsapp_clique' && window.fbq) window.fbq('track', 'Contact');
    // Conversão do Google Ads "Contato pelo WhatsApp": só existe depois do aceite, quando o gtag foi carregado.
    if (nome === 'whatsapp_clique' && window.gtag && M && M.googleConversao) window.gtag('event', 'conversion', { send_to: M.googleConversao, value: 1.0, currency: 'BRL' });
    // Evento padrão da Meta para a campanha de Leads (09/12/2026): "fez a conta" em qualquer ferramenta vira um Lead.
    // Não precisa de conversão personalizada nem da análise de eventos personalizados, e não leva tema nenhum.
    // Um Lead por visita (09/12/2026): quem refaz a conta ou usa outra ferramenta na mesma visita não conta de novo.
    if (nome === 'ferramenta_resultado' && window.fbq) {
      var ja = null; try { ja = sessionStorage.getItem('ivo-lead'); } catch (e) {}
      if (!ja) { window.fbq('track', 'Lead'); try { sessionStorage.setItem('ivo-lead', '1'); } catch (e) {} }
    }
  }
  var M = window.IVO_MEDICAO;
  function carregarMedicao() {
    if (M.googleTagId) {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + M.googleTagId; document.head.appendChild(s);
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      // Sem anúncio personalizado nem lista de remarketing. O Google recebe a visita e, no toque do WhatsApp, a conversão.
      // Fonte: https://developers.google.com/tag-platform/security/guides/privacy ("Desativar a personalização de publicidade").
      window.gtag('config', M.googleTagId, { allow_ad_personalization_signals: false });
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
    // "sim-2" (22/12/2026): o aceite de agora vale para a Meta e o Google. Quem tinha aceitado antes, só com a Meta ("sim"),
    // vê o aviso de novo; quem recusou continua sem aviso.
    var aceite = null; try { aceite = localStorage.getItem('ivo-cookies'); } catch (e) {}
    if (aceite === 'sim-2') carregarMedicao();
    else if (aceite !== 'nao') {
      var barra = document.createElement('div');
      barra.className = 'cookies'; barra.setAttribute('data-tema', 'claro'); barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Cookies');
      barra.innerHTML = '<p>Usamos cookies para medir quais anúncios e páginas são úteis. <a href="/privacidade/">Privacidade</a></p><div class="acoes"><button class="botao" type="button" data-c="sim">Aceitar</button><button class="botao" type="button" data-c="nao">Recusar</button></div>';
      document.body.appendChild(barra);
      // No celular o aviso ocupa a largura toda: o botão do WhatsApp sobe a altura dele, em vez de ficar atrás (30/12/2026).
      var subir = function () {
        var r = barra.getBoundingClientRect();
        document.documentElement.style.setProperty('--aviso', barra.isConnected && r.right > window.innerWidth - 90 ? Math.ceil(r.height) + 'px' : '0px');
      };
      subir(); window.addEventListener('resize', subir);
      ESPERA = [];
      barra.addEventListener('click', function (e) {
        var b = e.target.closest('[data-c]'); if (!b) return;
        try { localStorage.setItem('ivo-cookies', b.getAttribute('data-c') === 'sim' ? 'sim-2' : 'nao'); } catch (x) {}
        var guardados = ESPERA || []; ESPERA = null;
        if (b.getAttribute('data-c') === 'sim') { carregarMedicao(); guardados.forEach(function (x) { enviar(x[0], x[1]); }); }
        barra.remove(); window.removeEventListener('resize', subir); subir();
      });
    }
  }

  // Rodapé: "Preferências de cookies" apaga a escolha e mostra o aviso de novo.
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-cookies-prefs]')) return;
    // Além da escolha, sai o que as etiquetas do Google e da Meta gravam no navegador (22/12/2026).
    try { ['ivo-cookies', '_gcl_ls', 'multiFbc', 'lastExternalReferrer', 'lastExternalReferrerTime'].forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
    // Cookies da Meta (_fbp, _fbc) e do Google Ads (_gcl_...).
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_fbp' || n === '_fbc' || n.indexOf('_gcl_') === 0) document.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
    });
    location.reload();
  });

  // Links fixos de WhatsApp: acrescenta a origem e registra o clique.
  var tituloArtigo = location.pathname.indexOf('/artigos/') === 0 && document.querySelector('.artigo-capa h1');
  // Página com mensagem própria (ferramenta, área ou atendimento, no cartão da lateral): os botões do topo, do menu e o flutuante levam essa
  // mensagem, e não a geral (22/12/2026). O nome do botão na medição não muda.
  var propria = document.querySelector('aside a[data-wa^="ferramenta-"], aside a[data-wa^="area-"], aside a[data-wa^="atendimento-"]'), textoProprio = '';
  try { if (propria) textoProprio = new URL(propria.href).searchParams.get('text') || ''; } catch (e) {}
  // O navegador troca espaço por "+" ao remontar o endereço; com %20, a mensagem chega igual em qualquer celular (22/12/2026).
  function semMais(u) { return u.toString().replace(/\+/g, '%20'); }
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    var ref = window.ivoOrigem();
    if (textoProprio && /^(topo|menu|flutuante)$/.test(a.getAttribute('data-wa'))) {
      try { var p = new URL(a.href); p.searchParams.set('text', textoProprio); a.href = semMais(p); } catch (e) {}
    }
    if (tituloArtigo) {
      try { var w = new URL(a.href), m = w.searchParams.get('text') || ''; w.searchParams.set('text', m.replace(/Vim pelo site \([^)]*\)/, 'Vim pelo artigo "' + tituloArtigo.textContent.trim() + '"')); a.href = semMais(w); } catch (e) {}
    }
    if (ref) {
      try { var u = new URL(a.href); u.searchParams.set('text', (u.searchParams.get('text') || '') + '\n\n' + ref); a.href = semMais(u); } catch (e) {}
    }
    // Página medida: o WhatsApp abre em outra aba (22/12/2026). Na mesma aba, com internet lenta, a página fechava antes de o toque
    // ser registrado. Os botões do resultado das ferramentas já abriam assim.
    if (M) a.target = '_blank';
    a.addEventListener('click', function () { window.ivoEvento('whatsapp_clique', { origem: a.getAttribute('data-wa') }); });
  });

  // ------------------------------------------------------------------ topo --
  var topo = document.querySelector('[data-topo]'), topoSolido = false;
  function topoScroll() { var s = window.scrollY > 24; if (s !== topoSolido) { topoSolido = s; topo.classList.toggle('is-solido', s); } }

  // -------------------------------------------------------------- movimento --
  // As regras estão em css/site.css, bloco "Movimento". Daqui saem só duas coisas: avisar que a foto chegou à tela e abrir uma
  // foto por cima da outra. Com "reduzir movimento" ligado no aparelho, nada disso acontece e tudo já está no lugar.
  var PARADO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CURVA = 'cubic-bezier(.22, .7, .2, 1)';
  var DE = { direita: 'inset(0 0 0 100%)', esquerda: 'inset(0 100% 0 0)' };
  // Chama f quando a foto está carregada e pronta para desenhar (ou depois de 1,5 s, para nunca ficar um vazio na página).
  function pronta(img, f) {
    var feito = false;
    function ja() { if (!feito) { feito = true; f(); } }
    if (!img) { ja(); return; }
    img.loading = 'eager';
    setTimeout(ja, 1500);
    if (img.decode) img.decode().then(ja, ja);
    else if (img.complete) ja();
    else { img.addEventListener('load', ja); img.addEventListener('error', ja); }
  }
  // Fotos empilhadas no mesmo lugar: a nova abre por cima e as de baixo só saem quando ela termina, para não aparecer vazio
  // no meio da troca. Se a pessoa mudar de ideia antes, vale a última escolha.
  function pilha(fotos) {
    var atual = 0, vez = 0, alto = 1;
    Array.prototype.forEach.call(fotos, function (f, k) { f.classList.toggle('ativa', k === 0); });
    return function (n, lado, tempo) {
      var minha = ++vez, nova = fotos[n];
      if (n === atual || !nova) return;
      pronta(nova.querySelector('img'), function () {
        if (minha !== vez) return;
        fotos[atual].classList.remove('ativa'); fotos[atual].classList.add('saindo');
        nova.classList.remove('saindo'); nova.classList.add('ativa'); nova.style.zIndex = ++alto;
        atual = n;
        function limpa() { if (atual === n) Array.prototype.forEach.call(fotos, function (f) { f.classList.remove('saindo'); }); }
        if (PARADO || !lado || !nova.animate) { limpa(); return; }
        nova.animate([{ clipPath: DE[lado] }, { clipPath: 'inset(0 0 0 0)' }], { duration: tempo, easing: CURVA }).onfinish = limpa;
        // Por dentro, a imagem vem um pouco do mesmo lado.
        nova.querySelector('img').animate([{ translate: lado === 'direita' ? '7% 0' : '-7% 0' }, { translate: '0 0' }], { duration: tempo, easing: CURVA });
      });
    };
  }
  // Fotos que abrem quando a pessoa chega nelas. Só entram as que ainda estão abaixo da tela quando a página carrega:
  // foto que a pessoa já está vendo nunca some para reaparecer.
  if (!PARADO && 'IntersectionObserver' in window) {
    var fotoDe = function (el) { return el.querySelector('.ativa img') || el.querySelector('img'); };
    // Uma tela antes: manda carregar. Na tela: abre.
    var perto = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { perto.unobserve(x.target); fotoDe(x.target).loading = 'eager'; } });
    }, { rootMargin: '0px 0px 100% 0px' });
    var chegou = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target; chegou.unobserve(el);
        pronta(fotoDe(el), function () { el.classList.remove('espera'); el.classList.add('abre'); });
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.n-foto, .n-troca, .moldura, .area-linha__foto, .pessoa__retrato').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('espera'); perto.observe(el); chegou.observe(el);
    });
  }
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
  // Índice do artigo: aberto quando fica ao lado do texto (computador), fechado quando vem antes dele (celular).
  var caixaSumario = document.querySelector('.sumario details');
  if (caixaSumario && window.matchMedia) {
    var aoLado = window.matchMedia('(min-width: 1081px)');
    var ajusta = function () { caixaSumario.open = aoLado.matches; };
    ajusta();
    if (aoLado.addEventListener) aoLado.addEventListener('change', ajusta);
  }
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
  // [data-troca]: cada foto fica 30 segundos (pedido do João, 25/12/2026). As setas trocam na mão e a foto
  // escolhida também fica os 30 segundos; o botão de pausa segura a troca e, no celular, vale arrastar para o lado.
  // O mouse em cima da foto não segura mais a troca: com 30 segundos dá tempo de olhar, e para segurar há o botão.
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
    var i = 0, timer = null, mostrar = pilha(fotos);
    var rodando = !PARADO;
    var barra = document.createElement('div');
    barra.className = 'n-troca__barra';
    barra.innerHTML = '<button type="button" class="n-troca__btn" data-t="ant" aria-label="Foto anterior">' + ICO.ant + '</button>' +
      '<span class="n-troca__conta"></span>' +
      '<button type="button" class="n-troca__btn" data-t="prox" aria-label="Próxima foto">' + ICO.prox + '</button>' +
      '<button type="button" class="n-troca__btn" data-t="pausa"></button>';
    fig.appendChild(barra);
    var conta = barra.querySelector('.n-troca__conta'), pausa = barra.querySelector('[data-t="pausa"]');
    function mostra(n) { // a foto nova vem do lado para onde a pessoa passou
      var lado = n > i ? 'direita' : 'esquerda';
      i = (n + fotos.length) % fotos.length;
      mostrar(i, lado, 1000);
      conta.textContent = (i + 1) + ' / ' + fotos.length;
    }
    function agenda() {
      clearInterval(timer); timer = null;
      if (rodando && !document.hidden) timer = setInterval(function () { mostra(i + 1); }, 30000);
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

  // Assistentes de IA que navegam pelo site (30/12/2026): as ferramentas só carregam onde há quem use (js/agentes.js).
  if (document.modelContext || navigator.modelContext) {
    var ag = document.createElement('script');
    ag.src = '/js/agentes.js' + (VERSAO ? '?' + VERSAO : '');
    document.head.appendChild(ag);
  }
})();
