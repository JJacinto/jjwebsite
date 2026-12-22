/* Working models on the case-study pages. Each one is a <figure data-model>
   (src/components/cases/models). A page can hold two copies, one on the
   password gate and one in the article, so everything is looked up from the
   figure and never by id. */
(function () {
  /* The gate and the article each include this file; set up once. */
  if (window.jjModels) return;
  window.jjModels = true;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function t(en, pt) { return window.jjT ? window.jjT(en, pt) : en; }

  /* ─── Colour maths (WCAG 2 relative luminance) ─── */
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
  function lum(c) {
    var l = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function hueSat(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (!d) return [0, 0];
    var h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d / (1 - Math.abs(2 * l - 1)) * 100];
  }

  var models = {
    /* One colour in, a registration page out. */
    colour: function (fig, say) {
      var WHITE = [255, 255, 255];
      var hex = '#1463f3';
      function paint() {
        var c = rgb(hex), onWhite = contrast(c, WHITE), light = onWhite < 3;
        var text = light ? c.map(function (v) { return Math.round(v * 0.3); }) : WHITE;
        var hs = hueSat(c);
        fig.style.setProperty('--pick', hex);
        fig.style.setProperty('--cm-btn', hex);
        fig.style.setProperty('--cm-text', 'rgb(' + text.join(',') + ')');
        fig.style.setProperty('--cm-stroke', light ? 'rgba(0,0,0,0.1)' : 'transparent');
        fig.style.setProperty('--cm-page', 'hsl(' + hs[0].toFixed(0) + ' ' + Math.min(hs[1], 64).toFixed(0) + '% 91%)');
        var before = onWhite.toFixed(1), after = contrast(c, text).toFixed(1);
        say(light
          ? t('White text would only reach {a}:1 on this colour, so the rules use dark text at {b}:1.', 'Texto branco só chegava a {a}:1 nesta cor, por isso as regras usam texto escuro a {b}:1.').replace('{a}', before).replace('{b}', after)
          : t('White text reaches {a}:1 on this colour, so it stays white.', 'O texto branco chega a {a}:1 nesta cor, por isso fica branco.').replace('{a}', before));
      }
      fig.addEventListener('input', function (e) {
        hex = e.target.value;
        if (e.target.type === 'color') fig.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; });
        paint();
      });
      return { paint: paint, demo: function () {
        var yellow = fig.querySelector('input[value="#ffd60a"]');
        yellow.checked = true; hex = yellow.value; paint();
      } };
    },

    /* A chat that is its own window gets buried; a widget stays. */
    support: function (fig, say) {
      var desk = fig.querySelector('.sp-desk');
      var tabs = desk.querySelectorAll('.sp-tabs button');
      var mode = 'window', page = 'domains', last = 'start', timer = 0;
      function paint() {
        desk.setAttribute('data-mode', mode);
        desk.setAttribute('data-page', page);
        desk.setAttribute('data-front', last === 'start' || last === 'mode' ? 'chat' : 'browser');
        tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === page)); });
        if (last === 'page') {
          say(mode === 'window'
            ? t('You changed page. The chat is behind the browser.', 'Mudaste de página. O chat ficou atrás do browser.')
            : t('You changed page. The chat came with you.', 'Mudaste de página. O chat veio contigo.'));
        } else if (last === 'same') {
          say(mode === 'window'
            ? t('You clicked the browser. The chat is behind it.', 'Clicaste no browser. O chat ficou atrás dele.')
            : t('You clicked the page. The chat is still there.', 'Clicaste na página. O chat continua lá.'));
        } else {
          say(mode === 'window'
            ? t('The chat is open in its own window, over the browser.', 'O chat está aberto numa janela própria, por cima do browser.')
            : t('The chat sits inside the page, unread message in view.', 'O chat está dentro da página, com a mensagem por ler à vista.'));
        }
      }
      function visit(next) { last = next === page ? 'same' : 'page'; page = next; paint(); }
      function choose(next) { mode = next; last = 'mode'; paint(); }
      function halt() { clearTimeout(timer); }
      fig.addEventListener('pointerdown', halt);
      fig.addEventListener('focusin', halt);
      tabs.forEach(function (b) { b.addEventListener('click', function () { halt(); visit(b.value); }); });
      fig.addEventListener('change', function (e) { halt(); choose(e.target.value); });
      return { paint: paint, demo: function () {
        visit('hosting');
        timer = setTimeout(function () {
          fig.querySelector('input[value="widget"]').checked = true;
          choose('widget');
        }, 1600);
      } };
    },

    /* Five drifted buttons into one, then one setting for the theme. */
    system: function (fig, say) {
      var board = fig.querySelector('.sm-board');
      var buttons = Array.prototype.slice.call(board.querySelectorAll('.sm-btn'));
      var theme = fig.querySelector('.sm-theme');
      var run = 0;
      /* How many different buttons are really on the stage right now. */
      function styles() {
        var seen = {};
        buttons.forEach(function (b) {
          var s = getComputedStyle(b);
          seen[[s.width, s.height, s.borderTopLeftRadius, s.backgroundColor, s.color, s.fontWeight, s.textTransform, s.boxShadow].join('|')] = true;
        });
        return Object.keys(seen).length;
      }
      function report() {
        var n = styles();
        if (n > 1) say(t('{n} different styles for the same Save button.', '{n} estilos diferentes para o mesmo botão Guardar.').replace('{n}', n));
        else if (board.getAttribute('data-theme') === 'dark') say(t('One button style, and all five panels are dark.', 'Um só estilo de botão, e os cinco painéis em modo escuro.'));
        else say(t('One button style across all five teams.', 'Um só estilo de botão nas cinco equipas.'));
      }
      /* Count once the buttons have stopped moving. */
      function paint() {
        var mine = ++run, moving = [];
        buttons.forEach(function (b) { if (b.getAnimations) moving = moving.concat(b.getAnimations()); });
        if (!moving.length) return report();
        Promise.all(moving.map(function (a) { return a.finished; })).then(
          function () { if (mine === run) report(); },
          function () { if (mine === run) paint(); }
        );
      }
      function arrange(state) {
        board.setAttribute('data-stagger', '');
        board.setAttribute('data-state', state);
        theme.disabled = state !== 'one';
        if (state !== 'one') {
          theme.querySelector('input[value="light"]').checked = true;
          board.setAttribute('data-theme', 'light');
        }
        paint();
      }
      fig.addEventListener('change', function (e) {
        var value = e.target.value;
        if (value === 'light' || value === 'dark') {
          board.removeAttribute('data-stagger');
          board.setAttribute('data-theme', value);
          paint();
        } else arrange(value);
      });
      return { paint: paint, demo: function () {
        fig.querySelector('input[value="one"]').checked = true;
        arrange('one');
      } };
    }
  };

  document.querySelectorAll('.model').forEach(function (fig) {
    var make = models[fig.getAttribute('data-model')];
    if (!make) return;
    var out = fig.querySelector('.model-readout');
    var m = make(fig, function (text) { out.textContent = text; });
    m.paint();
    document.addEventListener('jj:langchange', m.paint);

    /* Someone who only looks still gets the point: the model makes its move
       once when it is first in view. Any touch cancels it. */
    if (!m.demo || reduce.matches || !('IntersectionObserver' in window)) return;
    var timer = 0, touched = false;
    var io = new IntersectionObserver(function (entries) {
      clearTimeout(timer);
      if (entries[0].isIntersecting) timer = setTimeout(function () { stop(); m.demo(); }, 1400);
    }, { threshold: 0.6 });
    function stop() { if (touched) return; touched = true; clearTimeout(timer); io.disconnect(); }
    ['pointerdown', 'focusin', 'input'].forEach(function (type) { fig.addEventListener(type, stop, { once: true }); });
    io.observe(fig);
  });
})();
