/* Coloca o filme de apresentação logo abaixo da abertura do site.
   O filme completo só é baixado quando a pessoa toca em assistir. */
(function () {
  'use strict';
  var VERSAO = '?v=3';   // mudar a cada filme novo, para o navegador não mostrar o antigo
  var TEXTOS = {
    pt: {
      secao: 'Filme de apresentação', assistir: 'Assistir ao filme', som: '1min45 · com som',
      nota: 'Filmado dentro do ambiente 3D do próprio sistema. A operação mostrada é da conta demonstração (21/12/2026), com resultado em aberto; as velas são ilustrativas. Resultados simulados não garantem resultados futuros. Não é recomendação de investimento.'
    },
    en: {
      secao: 'Presentation film', assistir: 'Watch the film', som: '1:45 · with sound',
      nota: 'Filmed inside the system\'s own 3D environment, so on-screen signs are in Portuguese. The trade shown is from a demo account (Dec 21, 2026), result still open; candles are illustrative. Simulated results do not guarantee future results. This is not investment advice.'
    }
  };
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l16 9-16 9z"/></svg>';

  function montar(hero) {
    if (document.getElementById('filme')) return;
    var lingua = /^en/i.test(document.documentElement.lang) ? 'en' : 'pt', t = TEXTOS[lingua];
    var emPe = matchMedia('(max-width:760px)').matches, sufixo = emPe ? '-vertical' : '';
    var economia = matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData);

    var secao = document.createElement('section');
    secao.id = 'filme';
    secao.className = 'filme';
    secao.setAttribute('aria-label', t.secao);
    secao.innerHTML =
      '<div class="filme-quadro"><img alt="" src="/filme/capa' + sufixo + '.jpg' + VERSAO + '">' +
      '<button type="button" class="filme-abrir" aria-label="' + t.assistir + '"><span class="filme-play">' + PLAY + '</span>' +
      '<span class="filme-rotulo"><span>' + t.assistir + '</span><span>' + t.som + '</span></span></button></div>' +
      '<p class="filme-nota">' + t.nota + '</p>';
    var quadro = secao.firstChild, abrir = quadro.querySelector('.filme-abrir'), previa = null;

    // prévia curta, muda e em repetição; só toca quando está na tela
    if (!economia && 'IntersectionObserver' in window) {
      previa = document.createElement('video');
      previa.muted = previa.loop = previa.playsInline = true;
      previa.setAttribute('muted', '');
      previa.setAttribute('playsinline', '');
      previa.setAttribute('aria-hidden', 'true');
      previa.tabIndex = -1;
      previa.preload = 'none';
      previa.poster = '/filme/capa' + sufixo + '.jpg' + VERSAO;
      previa.src = '/filme/previa' + sufixo + '.mp4' + VERSAO;
      quadro.insertBefore(previa, abrir);
      new IntersectionObserver(function (es, obs) {
        if (!previa) return obs.disconnect();
        if (es[es.length - 1].isIntersecting) previa.play().catch(function () {});
        else previa.pause();
      }, {threshold: 0.15}).observe(quadro);
    }

    function assistir() {
      if (quadro.classList.contains('tocando')) return;
      var filme = document.createElement('video');
      filme.controls = true;
      filme.playsInline = true;
      filme.setAttribute('playsinline', '');
      filme.setAttribute('aria-label', t.secao);
      filme.poster = '/filme/capa' + sufixo + '.jpg' + VERSAO;
      filme.src = '/filme/filme-' + lingua + sufixo + '.mp4' + VERSAO;
      if (previa) { previa.pause(); previa.removeAttribute('src'); previa.load(); previa = null; }
      quadro.classList.add('tocando');
      quadro.replaceChildren(filme);
      filme.play().catch(function () {});
      filme.focus({preventScroll: true});
    }
    abrir.addEventListener('click', assistir);
    hero.after(secao);
    hero.classList.add('com-filme');

    var botoes = hero.querySelector('[class*="_ctas"]');
    if (botoes) {
      var b = document.createElement('a');
      b.href = '#filme';
      b.className = 'btn filme-cta';
      b.innerHTML = PLAY + t.assistir;
      b.addEventListener('click', assistir);
      botoes.prepend(b);
    }
  }

  // a página é React: espera ela terminar de assumir o HTML antes de inserir o filme
  var inicio = Date.now();
  (function esperar() {
    var hero = document.querySelector('main > section');
    var pronta = hero && Object.keys(hero).some(function (k) { return k.indexOf('__reactFiber') === 0; });
    if (pronta || (hero && Date.now() - inicio > 6000)) requestAnimationFrame(function () { montar(hero); });
    else setTimeout(esperar, 60);
  })();
})();
