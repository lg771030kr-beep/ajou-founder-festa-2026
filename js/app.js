(function () {
  'use strict';

  var D = window.FESTA;
  var T = D.teams;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function displayName(t) { return t.sub ? t.name + ' (' + t.sub + ')' : t.name; }
  function posterXs(t) { return 'assets/posters/' + t.slug + '-xs.jpg'; }
  function posterSm(t) { return 'assets/posters/' + t.slug + '-sm.jpg'; }
  function posterLg(t) { return 'assets/posters/' + t.slug + '.jpg'; }
  function cardImg(t, side, small) { return 'assets/cards/' + t.slug + '-' + side + (small ? '-sm' : '') + '.jpg'; }
  function cardRatio(t) { return t.card ? t.card[0] + ' / ' + t.card[1] : '100 / 148'; }
  // Landscape pamphlets (wider than tall) sit one above the other on the desk instead of side by side.
  function cardWide(t) { return !!(t.card && t.card[0] > t.card[1]); }
  function hasCards(t) { return t.cards !== false; }
  // a team's links: `link` (one) or `links` (several, shown as tabs in the QR pop-up)
  function linksOf(t) { return t.links && t.links.length ? t.links : (t.link && t.link.url ? [t.link] : []); }
  // product photos stand in for the monitor's link when a team has none (e.g. a physical product)
  function photosOf(t) { return !linksOf(t).length && t.photos && t.photos.length ? t.photos : []; }
  function photoImg(p, small) { return 'assets/photos/' + p.src + (small ? '-sm' : '') + '.jpg'; }
  function linkKind(t) { var l = linksOf(t)[0]; return l ? (l.kind || 'mvp') : null; }
  // what each kind of link is called: kicker, booth screen, help text, open button (i18n keys)
  var KINDS = {
    mvp: { kicker: 'MVP', screen: 'screenMvp', help: 'mvpHelp', open: 'open' },
    instagram: { kicker: 'INSTAGRAM', screen: 'screenInsta', help: 'instaHelp', open: 'openInsta' },
    site: { kicker: 'WEBSITE', screen: 'screenSite', help: 'siteHelp', open: 'openSite' }
  };
  function kindOf(k) { return KINDS[k] || KINDS.mvp; }
  function prettyUrl(u) { return u.replace(/^https?:\/\//, '').replace(/[?#].*$/, '').replace(/\/$/, ''); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Inside an embedded viewer the page cannot rely on its own history entries.
  var inFrame = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ---------- language ---------- */
  var I18N = window.I18N || { languages: [], strings: { ko: {} } };
  var TAGLINES = window.FESTA_TAGLINES || {};
  var LANG_KEY = 'festa-lang';
  var langByCode = {};
  I18N.languages.forEach(function (l) { langByCode[l.code] = l; });
  var lang = 'ko';

  function tr(key, vars) {
    var s = (I18N.strings[lang] && I18N.strings[lang][key]) || I18N.strings.en[key] || I18N.strings.ko[key] || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function isRtl() { return !!(langByCode[lang] && langByCode[lang].dir === 'rtl'); }
  function tagline(team) {
    if (lang === 'ko') return team.tagline;
    var own = TAGLINES[team.slug] || {};
    return own[lang] || (lang === 'zh-Hant' && own['zh-Hans']) || own.en || team.tagline;
  }
  // First visit: follow the phone's language when we have it, otherwise Korean.
  function pickInitialLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved && langByCode[saved]) return saved;
    } catch (e) { /* storage unavailable */ }
    var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'ko']);
    for (var k = 0; k < prefs.length; k++) {
      var p = String(prefs[k] || '').toLowerCase();
      if (/^zh-(hant|tw|hk|mo)/.test(p)) return 'zh-Hant';
      if (/^zh/.test(p)) return 'zh-Hans';
      if (/^(tl|fil)/.test(p)) return 'fil';
      if (/^in(-|$)/.test(p)) return 'id';
      var base = p.split('-')[0];
      if (langByCode[base]) return base;
    }
    return 'ko';
  }

  var ICON_ZOOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"></circle><path d="M15 15l5 5M10.5 8v5M8 10.5h5"></path></svg>';
  var ICON_QR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 18v3"></path></svg>';
  var ICON_MONITOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="1.5"></rect><path d="M12 16.5v3.5M8 20.5h8M9 10.5h6"></path></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';

  /* ---------- render ---------- */
  function bannerHTML(team) {
    var name = team.sub ? esc(team.name) + '<small>(' + esc(team.sub) + ')</small>' : esc(team.name);
    return '<div class="banner banner--' + team.sky + '" aria-hidden="true">' +
      '<div class="banner-top"><i></i><span>아주 창업인 페스타<small> (ajou founder festa)</small></span><i></i></div>' +
      '<div class="banner-name">' + name + '</div>' +
      '<div class="banner-tag"></div>' +
      '</div>';
  }

  // Booth markup carries no words of its own; localizeBooths() fills them for the chosen language.
  function boothHTML(team, i, pos, clone) {
    // Copies on either side of the real row make the hall loop; they stay out of the tab order.
    var tab = clone ? ' tabindex="-1"' : '';
    var attrs = clone ? ' aria-hidden="true"' : ' id="b-' + team.no + '" aria-label="' + esc(team.no + ' ' + displayName(team)) + '"';
    return '<article class="booth"' + attrs + ' data-i="' + i + '" data-pos="' + pos + '" style="--card-ratio:' + cardRatio(team) + '">' +
      '<div class="board">' +
        bannerHTML(team) +
        '<button class="poster-btn" type="button" data-act="poster" data-i="' + i + '"' + tab + '>' +
          '<img src="' + posterSm(team) + '" alt="' + esc(team.posterAlt) + '" width="800" height="1133" loading="lazy" decoding="async">' +
          '<span class="ovl" data-key="' + team.slug + '" aria-hidden="true"></span>' +
          '<span class="zoom-badge">' + ICON_ZOOM + '</span>' +
        '</button>' +
      '</div>' +
      '<div class="desk">' +
        '<div class="desk-items' + (hasCards(team) ? '' : ' desk-items--solo') + '">' +
          '<button class="monitor" type="button" data-act="mvp" data-i="' + i + '"' + tab + '>' +
            '<span class="monitor-screen">' + (photosOf(team).length
              ? '<img class="is-photo" src="' + photoImg(photosOf(team)[0], true) + '" alt="" loading="lazy" decoding="async">'
              : '<img src="' + posterSm(team) + '" alt="" loading="lazy" decoding="async">') +
              '<span class="screen-label">' + ICON_QR + '<span class="sl-main"></span><small class="sl-sub"></small></span>' +
              '<span class="tap-dot"></span></span>' +
            '<span class="monitor-neck"></span><span class="monitor-base"></span>' +
          '</button>' +
          (hasCards(team) ?
          '<button class="cards' + (cardWide(team) ? ' cards-wide' : '') + '" type="button" data-act="card" data-i="' + i + '"' + tab + '>' +
            '<span class="cards-tag"></span>' +
            '<img class="card card-back" src="' + cardImg(team, 'back', true) + '" alt="" loading="lazy" decoding="async">' +
            '<img class="card card-front" src="' + cardImg(team, 'front', true) + '" alt="" loading="lazy" decoding="async">' +
            '<span class="card-stand"></span>' +
          '</button>' : '') +
        '</div>' +
        '<div class="desk-top"></div>' +
        '<div class="desk-skirt" aria-hidden="true"></div>' +
      '</div>' +
    '</article>';
  }

  var app = $('#app');
  var track = $('#hall-track');
  var stage = $('#hall-stage');
  var hallEl = $('#screen-hall');

  // Three copies of the row: [copy][real][copy]. The view always settles back on the real
  // middle row, so swiping past the last booth lands on 01 and past 01 lands on the last.
  var N = T.length, SETS = 3;
  var rows = '';
  for (var s = 0; s < SETS; s++) {
    rows += T.map(function (team, i) { return boothHTML(team, i, s * N + i, s !== 1); }).join('');
  }
  track.innerHTML = rows;

  function wallSet(hidden) {
    return '<div class="wall-set"' + (hidden ? ' aria-hidden="true"' : '') + '>' + T.map(function (team, i) {
      return '<a class="wall-item" href="#booth-' + team.no + '" data-i="' + i + '"' + (hidden ? ' tabindex="-1"' : '') + '>' +
        '<img src="' + posterXs(team) + '" alt="" width="320" height="453" decoding="async"><span>' + team.no + '</span></a>';
    }).join('') + '</div>';
  }
  $('#wall-track').innerHTML = wallSet(false) + wallSet(true);

  function localizeBooths() {
    var dir = isRtl() ? 'rtl' : 'ltr';
    $$('.booth', track).forEach(function (b) {
      var team = T[+b.getAttribute('data-i')];
      var kind = linkKind(team), photos = photosOf(team).length > 0;
      var tag = b.querySelector('.banner-tag');
      tag.textContent = tagline(team);
      tag.setAttribute('dir', dir);
      b.querySelector('.sl-main').textContent = kind ? tr(kindOf(kind).screen) : photos ? tr('screenPhotos') : 'MVP';
      b.querySelector('.sl-sub').textContent = kind || photos ? tr('screenTap') : tr('screenSoon');
      var cards = b.querySelector('.cards');
      if (cards) {
        cards.querySelector('.cards-tag').textContent = tr('postcard');
        cards.setAttribute('aria-label', tr('cardsAria', { name: team.name }));
      }
      b.querySelector('.poster-btn').setAttribute('aria-label', tr('posterAria', { name: team.name }));
      b.querySelector('.monitor').setAttribute('aria-label', tr(photos ? 'photosAria' : 'monitorAria', { name: team.name }));
    });
    $$('.wall-set:not([aria-hidden]) .wall-item').forEach(function (a) {
      var team = T[+a.getAttribute('data-i')];
      a.setAttribute('aria-label', tr('enterBooth', { name: team.no + ' ' + team.name }));
    });
  }

  function applyLang(code) {
    lang = langByCode[code] ? code : 'ko';
    var info = langByCode[lang];
    var rtl = isRtl();
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      el.textContent = tr(el.getAttribute('data-i18n'));
      if (rtl) el.setAttribute('dir', 'rtl'); else el.removeAttribute('dir');
    });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', tr(el.getAttribute('data-i18n-aria'))); });
    $('#lang-now').textContent = info ? info.native : '한국어';
    $('#lang-word').hidden = lang === 'en';
    $('#lang-btn').setAttribute('aria-label', tr('langTitle') + ' · Language: ' + (info ? info.native : ''));
    $$('#lang-grid .lang-tile').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    localizeBooths();
    refreshOverlays();
    posterItems = buildPosterItems();
    singleImages = buildSingleImages();
    fitLobby();
  }

  // On a short screen a long language can push the poster wall below the edge.
  // First tighten the spacing; if it still doesn't fit, drop the long lead paragraph
  // (the guest note and the buttons always stay).
  function fitLobby() {
    var el = $('#screen-lobby');
    if (!el || el.hidden) return;
    var over = function () { return el.scrollHeight > el.clientHeight + 1; };
    el.classList.remove('is-snug', 'is-tight');
    if (!over()) return;
    el.classList.add('is-snug');
    if (!over()) return;
    el.classList.replace('is-snug', 'is-tight');
  }
  window.addEventListener('resize', fitLobby);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLobby);

  // Language sheet: big tiles, alphabetical by English name, made for fingers.
  $('#lang-grid').innerHTML = I18N.languages.map(function (l) {
    return '<button type="button" class="lang-tile" data-lang="' + l.code + '" lang="' + l.code + '"' + (l.dir ? ' dir="' + l.dir + '"' : '') + ' aria-pressed="false">' +
      '<span class="lt-text"><span class="lt-native">' + esc(l.native) + '</span><span class="lt-en" lang="en" dir="ltr">' + esc(l.english) + '</span></span>' +
      '<span class="lt-check">' + ICON_CHECK + '</span></button>';
  }).join('');
  var langSheet = $('#lang-sheet');
  $('#lang-btn').addEventListener('click', function () {
    langSheet.showModal();
    var on = $('#lang-grid .lang-tile[aria-pressed="true"]');
    if (on) on.scrollIntoView({ block: 'center' });
  });
  $('#lang-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.lang-tile');
    if (!b) return;
    var code = b.getAttribute('data-lang');
    try { localStorage.setItem(LANG_KEY, code); } catch (err) { /* storage unavailable */ }
    applyLang(code);
    setTimeout(function () { langSheet.close(); }, 140);
  });

  /* ---------- hall: booth navigation ---------- */
  var booths = $$('.booth', track);
  var prevBtn = $('#hall-prev');
  var nextBtn = $('#hall-next');
  var currentBooth = -1;

  function setCurrent(i) {
    if (i === currentBooth) return;
    currentBooth = i;
  }
  function updateArrows() { /* the row loops, so both arrows always work */ }
  var currentPos = -1;
  // The booth in the middle stays sharp; the ones beside it are blurred (see .is-center).
  var centerEl = null;
  function markCenter(pos) {
    var el = booths[pos];
    if (!el || el === centerEl) return;
    if (centerEl) centerEl.classList.remove('is-center');
    el.classList.add('is-center');
    centerEl = el;
  }
  function teamOf(pos) { return ((pos % N) + N) % N; }
  function nearestPos() {
    var c = track.scrollLeft + track.clientWidth / 2;
    var best = 0, bd = Infinity;
    booths.forEach(function (b, p) {
      var d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - c);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }
  function jumpTo(left) {
    // 'auto' would follow the CSS smooth scrolling, so switch it off for a real jump.
    track.style.scrollBehavior = 'auto';
    track.scrollLeft = left;
    track.style.scrollBehavior = '';
  }
  function scrollToPos(pos, instant) {
    pos = clamp(pos, 0, booths.length - 1);
    var b = booths[pos];
    var left = b.offsetLeft - (track.clientWidth - b.offsetWidth) / 2;
    if (instant || reduceMotion) jumpTo(left);
    else track.scrollTo({ left: left, behavior: 'smooth' });
    currentPos = pos;
    markCenter(pos);
    return pos;
  }
  // Once the row stops moving, swap a copy in view for the same booth in the real row.
  var touching = false, idleTimer = null;
  function recenter() {
    if (touching) { scheduleRecenter(); return; }
    var p = nearestPos();
    if (p >= N && p < 2 * N) return;
    var np = p < N ? p + N : p - N;
    var prevTransition = booths[np].style.transition;
    booths[np].style.transition = 'none';   // the copy swap must not replay the focus fade
    jumpTo(track.scrollLeft + booths[np].offsetLeft - booths[p].offsetLeft);
    currentPos = np;
    markCenter(np);
    void booths[np].offsetWidth;
    booths[np].style.transition = prevTransition;
  }
  function scheduleRecenter() { clearTimeout(idleTimer); idleTimer = setTimeout(recenter, 180); }
  track.addEventListener('touchstart', function () { touching = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (ev) {
    track.addEventListener(ev, function () { touching = false; scheduleRecenter(); }, { passive: true });
  });
  if ('onscrollend' in window) track.addEventListener('scrollend', function () { if (!touching) recenter(); });

  var ticking = false;
  track.addEventListener('scroll', function () {
    scheduleRecenter();
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      currentPos = nearestPos();
      markCenter(currentPos);
      setCurrent(teamOf(currentPos));
    });
  }, { passive: true });

  function setHash(h) {
    try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) { /* ignore */ }
  }
  // Show team i. A smooth move takes the copy of that booth closest to where the view is,
  // so the last → 01 goes one step right instead of thirteen steps left.
  function goToBooth(i, opts) {
    opts = opts || {};
    i = teamOf(i);
    var pos = N + i;
    if (!opts.instant && currentPos >= 0) {
      var bd = Infinity;
      for (var s = 0; s < SETS; s++) {
        var p = s * N + i, d = Math.abs(p - currentPos);
        if (d < bd) { bd = d; pos = p; }
      }
    }
    scrollToPos(pos, opts.instant);
    setCurrent(i);
    if (!opts.keepHash && currentScreen === 'hall') setHash('#booth-' + T[i].no);
  }
  function step(d) {
    var p = scrollToPos(nearestPos() + d);
    setCurrent(teamOf(p));
    if (currentScreen === 'hall') setHash('#booth-' + T[teamOf(p)].no);
  }
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });

  // Fit one whole booth (banner, poster, desk) into the space the hall has, as big as it goes.
  function sizeHall() {
    var W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    var minPad = 18, below = 18;
    // leave room on phones for the blurred neighbours to show at both edges
    var bw = Math.min(440, W * (W < 600 ? 0.68 : 0.78), (H - minPad - 10 - below) / 2.305);
    bw = Math.max(150, bw);
    var pad = Math.max(minPad, Math.round((H - (2.305 * bw + 10 + below)) * 0.5));
    hallEl.style.setProperty('--bw', bw.toFixed(1) + 'px');
    hallEl.style.setProperty('--pad-top', pad + 'px');
  }
  function refit() {
    if (currentScreen !== 'hall') return;
    sizeHall();
    goToBooth(currentBooth < 0 ? 0 : currentBooth, { instant: true, keepHash: true });
    updateArrows();
  }
  if ('ResizeObserver' in window) new ResizeObserver(refit).observe(stage);
  else window.addEventListener('resize', refit);

  function lightsOn() {
    if (reduceMotion) return;
    booths.forEach(function (b, k) { b.style.setProperty('--k', Math.min(8, Math.abs(k - currentPos))); });
    hallEl.classList.remove('is-entering');
    void hallEl.offsetWidth;
    hallEl.classList.add('is-entering');
    setTimeout(function () { hallEl.classList.remove('is-entering'); }, 2200);
  }

  /* ---------- screens + doors ---------- */
  var screens = { lobby: $('#screen-lobby'), hall: hallEl };
  var currentScreen = null;
  var enteredByPush = false;
  var gate = $('#gate'), gateL = $('#gate-l'), gateR = $('#gate-r'), gateLabel = $('#gate-label');
  var gateBusy = false;

  function settle(anims, ms) {
    return Promise.race([Promise.all(anims.map(function (a) { return a.finished; })), wait(ms)])
      .then(function () { anims.forEach(function (a) { try { a.finish(); } catch (e) { /* ignore */ } }); });
  }
  function playGate(kind, mid, afterMid) {
    if (reduceMotion || gateBusy || !gate.animate) { mid(); if (afterMid) afterMid(); return; }
    gateBusy = true;
    $('#gate-pill').textContent = kind === 'enter' ? 'ONLINE EXHIBITION' : 'AJOU START';
    $('#gate-title').textContent = kind === 'enter' ? tr('hallTitle') : tr('lobby');
    $('#gate-sub').textContent = kind === 'enter' ? N + ' BOOTHS · 2026 AJOU FOUNDER FESTA' : '2026 AJOU FOUNDER FESTA';
    $('#gate-title').setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
    gate.hidden = false;
    var shut = 'cubic-bezier(.7,0,.3,1)', open = 'cubic-bezier(.2,.75,.2,1)';
    var closing = [
      gateL.animate([{ transform: 'translateX(-101%)' }, { transform: 'translateX(0)' }], { duration: 460, easing: shut, fill: 'forwards' }),
      gateR.animate([{ transform: 'translateX(101%)' }, { transform: 'translateX(0)' }], { duration: 460, easing: shut, fill: 'forwards' }),
      gateLabel.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 300, easing: 'ease-out', fill: 'forwards' })
    ];
    settle(closing, 1400).then(function () {
      mid();
      return wait(kind === 'enter' ? 380 : 180);
    }).then(function () {
      if (afterMid) afterMid();
      return settle([
        gateL.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-101%)' }], { duration: 760, easing: open, fill: 'forwards' }),
        gateR.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(101%)' }], { duration: 760, easing: open, fill: 'forwards' }),
        gateLabel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' })
      ], 1800);
    }).then(function () {
      gate.hidden = true;
      [gateL, gateR, gateLabel].forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); });
      gateBusy = false;
    });
  }

  function show(name, o) {
    o = o || {};
    var from = currentScreen;
    if (from === name) return;
    function swap() {
      Object.keys(screens).forEach(function (k) {
        var on = k === name;
        screens[k].hidden = !on;
        if ('inert' in screens[k]) screens[k].inert = !on;
      });
      app.setAttribute('data-screen', name);
      currentScreen = name;
      if (name === 'hall') {
        sizeHall();
        goToBooth(o.booth || 0, { instant: true, keepHash: true });
        updateArrows();
      } else if (name === 'lobby') {
        fitLobby();
      }
      var head = screens[name].querySelector('[data-focus]');
      if (head && from) head.focus({ preventScroll: true });
    }
    if (!from || !o.animate) {
      swap();
      if (name === 'hall') lightsOn();
      return;
    }
    playGate(name === 'hall' ? 'enter' : 'exit', swap, name === 'hall' ? lightsOn : null);
  }

  function parseHash() {
    var h = location.hash;
    if (h === '#hall') return { s: 'hall', i: null };
    var m = /^#booth-(\d{2})$/.exec(h);
    if (m) {
      var i = T.findIndex(function (t) { return t.no === m[1]; });
      if (i >= 0) return { s: 'hall', i: i };
    }
    return { s: 'lobby' };
  }
  function route(initial) {
    var r = parseHash();
    if (r.s === 'hall') {
      var i = r.i == null ? Math.max(0, currentBooth) : r.i;
      if (currentScreen === 'hall') { goToBooth(i, { keepHash: true }); return; }
      enteredByPush = !initial && !inFrame;
      show('hall', { animate: !initial, booth: i });
    } else {
      show('lobby', { animate: !initial });
    }
  }
  function navigate(hash) {
    if (inFrame || location.hash === hash) { setHash(hash); route(false); }
    else { location.hash = hash; }
  }
  window.addEventListener('hashchange', function () { route(false); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (/^#(lobby|hall|booth-\d{2})$/.test(h) && inFrame) {
      e.preventDefault();
      navigate(h);
    }
  });

  $('#hall-exit').addEventListener('click', function () {
    if (enteredByPush) { history.back(); return; }
    if (inFrame) { setHash(''); route(false); }
    else { location.hash = '#lobby'; }
  });


  /* ---------- dialogs: shared ---------- */
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg && !dlg.classList.contains('viewer')) dlg.close();
      if (e.target.closest('[data-close]')) dlg.close();
    });
  });

  track.addEventListener('click', function (e) {
    var booth = e.target.closest('.booth');
    if (booth && !booth.classList.contains('is-center')) {
      // A blurred side booth comes to the middle first.
      var p = +booth.getAttribute('data-pos');
      scrollToPos(p);
      setCurrent(teamOf(p));
      if (currentScreen === 'hall') setHash('#booth-' + T[teamOf(p)].no);
      return;
    }
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var i = +btn.getAttribute('data-i');
    var act = btn.getAttribute('data-act');
    if (act === 'poster') openViewer(posterItems, i);
    else if (act === 'mvp') openMvp(i);
    else if (act === 'card') openCard(i);
  });


  /* ---------- translated text over posters and postcards ---------- */
  // Text read from each image (positions + colours in assets/i18n/blocks.json) is covered by
  // boxes holding the translation for the chosen language (assets/i18n/<code>.json).
  var OVL = { geo: null, tr: {} };
  var showOriginal = false;
  // rough glyph width per script, in em, to size the text so it fits its box
  var GLYPH = { 'zh-Hans': 1.08, 'zh-Hant': 1.08, ja: 1.08, th: 0.6, km: 0.66, my: 0.72, ar: 0.6, fa: 0.6, ur: 0.6, hi: 0.62, ne: 0.62, bn: 0.62 };
  // scripts written without spaces between words can wrap anywhere
  var NO_SPACES = { 'zh-Hans': 1, 'zh-Hant': 1, ja: 1, th: 1, km: 1, my: 1 };
  function loadJSON(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function ensureOverlay(code) {
    if (code === 'ko') return Promise.resolve(false);
    var g = OVL.geo ? Promise.resolve(OVL.geo) : loadJSON('assets/i18n/blocks.json').then(function (d) { OVL.geo = d; return d; });
    var t = OVL.tr[code] ? Promise.resolve(OVL.tr[code]) : loadJSON('assets/i18n/' + code + '.json').then(function (d) { OVL.tr[code] = d; return d; });
    return Promise.all([g, t]).then(function () { return true; }, function () { return false; });
  }
  function overlayHTML(key) {
    if (lang === 'ko' || !key || !OVL.geo || !OVL.tr[lang]) return '';
    var g = OVL.geo[key], words = OVL.tr[lang][key];
    if (!g || !words) return '';
    var base = GLYPH[lang] || 0.56, dir = isRtl() ? ' dir="rtl"' : '';
    return g.b.map(function (b, n) {
      var text = words[n];
      if (!text) return '';
      var flags = b[8] || '', vert = flags.indexOf('v') >= 0;   // h = heavy display type, v = vertical (e.g. a tall name plate), r = set against the right edge
      var latin = /^[\x20-\x7e]+$/.test(text);            // e.g. a brand name kept in Latin letters
      var heavy = flags.indexOf('h') >= 0, em = (latin ? 0.56 : base) * (heavy ? 1.12 : 1);   // heavy glyphs run wider
      var w = b[2] * 100, h = b[3] * g.a * 100;            // box size in cqw (percent of image width)
      var bw = vert ? h : w, bh = vert ? w : h;            // measured along / across the line
      var fit = Math.sqrt((bw * bh) / (Math.max(1, text.length) * em * 1.22)) * 0.86;
      if (!NO_SPACES[lang]) {
        // a single word must fit on one line, or it would break mid-word
        var longest = text.split(/\s+/).reduce(function (m, w) { return Math.max(m, w.length); }, 1);
        fit = Math.min(fit, (bw * 0.94) / (longest * em * 1.08));
      }
      var one = bh < b[4] * 1.9;                           // the original was a single line
      if (one) fit = (bw * 0.95) / (Math.max(1, text.length) * em);
      var fs = Math.max(0.5, Math.min(fit, b[4]));
      // text kept in Latin letters (a brand name) reads left to right even in an RTL language
      return '<b' + (latin ? '' : dir) + ' class="' + (b[5] ? 'c' : '') + (one ? ' one' : '') + (vert ? ' v' : '') + (heavy ? ' h' : '') + (flags.indexOf('r') >= 0 ? ' r' : '') +
        '" style="left:' + (b[0] * 100) + '%;top:' + (b[1] * 100) + '%;width:' + w + '%;height:' + (b[3] * 100) +
        '%;font-size:' + fs.toFixed(2) + 'cqw;background:' + b[6] + ';color:' + b[7] + '">' + esc(text) + '</b>';
    }).join('');
  }
  // The size estimate above is rough, so each image's boxes are laid out once off screen at a
  // fixed width and any text that still spills out is scaled down until it fits (cached per language).
  var FITTED = {}, fitBox = null;
  function fittedHTML(key) {
    var html = overlayHTML(key);
    if (!html) return '';
    var id = lang + '|' + key;
    if (FITTED[id]) return FITTED[id];
    if (!fitBox) {
      fitBox = document.createElement('div');
      fitBox.className = 'ovl ovl-fit';
      fitBox.setAttribute('aria-hidden', 'true');
      document.body.appendChild(fitBox);
    }
    fitBox.style.height = (1600 * OVL.geo[key].a) + 'px';
    fitBox.innerHTML = html;
    $$('b', fitBox).forEach(function (b) {
      var one = b.classList.contains('one');
      for (var k = 0; k < 6; k++) {
        if (b.scrollWidth <= b.clientWidth && b.scrollHeight <= b.clientHeight) break;
        var sx = b.scrollWidth / Math.max(1, b.clientWidth), sy = b.scrollHeight / Math.max(1, b.clientHeight);
        // one line: shrink by the overflow; wrapped text: by its square root (it re-wraps as it shrinks)
        var f = one ? Math.max(sx, sy) : Math.max(sx, Math.sqrt(sy));
        b.style.fontSize = (parseFloat(b.style.fontSize) / f * 0.97).toFixed(2) + 'cqw';
      }
    });
    FITTED[id] = fitBox.innerHTML;
    fitBox.innerHTML = '';
    return FITTED[id];
  }
  if (document.fonts && document.fonts.addEventListener) {
    // a web font arriving changes text widths: measure again
    document.fonts.addEventListener('loadingdone', function () {
      FITTED = {};
      if (lang !== 'ko' && OVL.geo) refreshOverlays();
    });
  }
  function paintOverlay(el, key) { if (el) el.innerHTML = fittedHTML(key); }
  function hasOverlay() { return lang !== 'ko' && !!OVL.tr[lang]; }
  function syncToggles() {
    var on = hasOverlay();
    document.documentElement.classList.toggle('show-original', on && showOriginal);
    $$('[data-ovl-toggle]').forEach(function (b) {
      b.hidden = !on;
      b.textContent = showOriginal ? tr('translated') : tr('original');
      b.setAttribute('aria-pressed', showOriginal ? 'true' : 'false');
    });
    var hint = $('#viewer-hint');
    if (hint) hint.classList.toggle('hide-sm', on);
  }
  function refreshOverlays() {
    var want = lang;
    ensureOverlay(want).then(function () {
      if (want !== lang) return;              // language changed again meanwhile
      $$('.poster-btn .ovl', track).forEach(function (el) { paintOverlay(el, el.getAttribute('data-key')); });
      if ($('#viewer').open) paintOverlay($('#viewer-ovl'), V.key);
      syncToggles();
    });
    syncToggles();
  }
  $$('[data-ovl-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { showOriginal = !showOriginal; syncToggles(); });
  });

  /* ---------- viewer (zoom + pan) ---------- */
  var viewer = $('#viewer');
  var vstage = $('#viewer-stage');
  var vimg = $('#viewer-img');
  var vwrap = $('#viewer-wrap');
  var V = { items: [], index: 0, s: 1, x: 0, y: 0, fitW: 0, fitH: 0, left: 0, top: 0, natW: 1, natH: 1, token: 0 };
  var MAX_S = 6;

  function buildPosterItems() {
    return T.map(function (t) {
      return { sm: posterSm(t), lg: posterLg(t), key: t.slug, kicker: 'BOOTH ' + t.no + ' · ' + tr('poster'), title: displayName(t), alt: t.posterAlt };
    });
  }
  function buildSingleImages() {
    return {
      festa: [{ sm: 'assets/img/festa-poster.jpg', lg: 'assets/img/festa-poster.jpg', kicker: 'AJOU START · ' + tr('poster'), title: '2026 아주 창업인 페스타', alt: '2026 아주 창업인 페스타 with START 포스터' }]
    };
  }
  var posterItems = buildPosterItems();
  var singleImages = buildSingleImages();
  $$('[data-open-image]').forEach(function (b) {
    b.addEventListener('click', function () { openViewer(singleImages[b.getAttribute('data-open-image')], 0); });
  });

  var vPrev = $('#viewer-prev'), vNext = $('#viewer-next');
  function openViewer(items, i, mode) {
    V.items = items;
    V.mode = mode || (items.length > 1 ? 'multi' : 'single');
    viewer.dataset.mode = V.mode;
    // A postcard's two pages get front/back buttons; posters keep previous/next.
    vPrev.textContent = V.mode === 'card' ? tr('front') : tr('prev');
    vNext.textContent = V.mode === 'card' ? tr('back') : tr('next');
    if (!viewer.open) viewer.showModal();
    showItem(i);
  }
  function showItem(i) {
    var n = V.items.length;
    V.index = (i + n) % n;
    var it = V.items[V.index];
    var card = V.mode === 'card';
    vPrev.setAttribute('aria-pressed', card && V.index === 0 ? 'true' : 'false');
    vNext.setAttribute('aria-pressed', card && V.index === 1 ? 'true' : 'false');
    $('#viewer-kicker').textContent = it.kicker;
    $('#viewer-title').textContent = it.title;
    vimg.alt = it.alt || '';
    V.key = it.key || null;
    paintOverlay($('#viewer-ovl'), V.key);
    var token = ++V.token;
    var ready = function () {
      if (token !== V.token) return;
      V.natW = vimg.naturalWidth || 1;
      V.natH = vimg.naturalHeight || 1;
      layoutFit();
      if (it.lg && it.lg !== it.sm) {
        var pre = new Image();
        pre.onload = function () { if (token === V.token) { vimg.onload = null; vimg.src = it.lg; } };
        pre.src = it.lg;
      }
    };
    vimg.onload = ready;
    vimg.src = it.sm;
    if (vimg.complete && vimg.naturalWidth) { vimg.onload = null; ready(); }
  }
  function layoutFit() {
    var sw = vstage.clientWidth, sh = vstage.clientHeight, pad = 10;
    var r = V.natW / V.natH;
    var w = sw - pad * 2, h = w / r;
    if (h > sh - pad * 2) { h = sh - pad * 2; w = h * r; }
    V.fitW = w; V.fitH = h; V.left = (sw - w) / 2; V.top = (sh - h) / 2;
    vwrap.style.width = w + 'px';
    vwrap.style.height = h + 'px';
    vwrap.style.left = V.left + 'px';
    vwrap.style.top = V.top + 'px';
    V.s = 1; V.x = 0; V.y = 0;
    apply();
  }
  function apply() { vwrap.style.transform = 'translate(' + V.x + 'px,' + V.y + 'px) scale(' + V.s + ')'; }
  function clampPan() {
    var sw = vstage.clientWidth, sh = vstage.clientHeight;
    var w = V.fitW * V.s, h = V.fitH * V.s;
    V.x = w <= sw ? (V.fitW - w) / 2 : clamp(V.x, sw - V.left - w, -V.left);
    V.y = h <= sh ? (V.fitH - h) / 2 : clamp(V.y, sh - V.top - h, -V.top);
  }
  function zoomAt(ns, cx, cy) {
    ns = clamp(ns, 1, MAX_S);
    var px = (cx - V.left - V.x) / V.s, py = (cy - V.top - V.y) / V.s;
    V.s = ns;
    V.x = cx - V.left - ns * px;
    V.y = cy - V.top - ns * py;
    clampPan();
    apply();
  }
  function stagePoint(e) {
    var r = vstage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function animateTo(fn) {
    if (reduceMotion) { fn(); return; }
    vwrap.style.transition = 'transform .25s ease';
    fn();
    setTimeout(function () { vwrap.style.transition = ''; }, 260);
  }

  var ptrs = new Map();
  var g = null;
  var lastTap = { t: 0, x: 0, y: 0 };
  vstage.addEventListener('pointerdown', function (e) {
    try { vstage.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    ptrs.set(e.pointerId, stagePoint(e));
    if (ptrs.size === 1) {
      var p = stagePoint(e);
      g = { type: 'pan', sx: p.x, sy: p.y, ox: V.x, oy: V.y, t: performance.now(), moved: false };
    } else if (ptrs.size === 2) {
      var pts = Array.from(ptrs.values());
      var mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      g = {
        type: 'pinch', d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1, s: V.s,
        px: (mid.x - V.left - V.x) / V.s, py: (mid.y - V.top - V.y) / V.s
      };
    }
    vstage.classList.add('is-dragging');
  });
  vstage.addEventListener('pointermove', function (e) {
    if (!ptrs.has(e.pointerId) || !g) return;
    var p = stagePoint(e);
    ptrs.set(e.pointerId, p);
    if (g.type === 'pan') {
      var dx = p.x - g.sx, dy = p.y - g.sy;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) g.moved = true;
      if (V.s > 1.001) { V.x = g.ox + dx; V.y = g.oy + dy; clampPan(); apply(); }
    } else if (g.type === 'pinch' && ptrs.size >= 2) {
      var pts = Array.from(ptrs.values());
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      var mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      V.s = clamp(g.s * d / g.d, 1, MAX_S);
      V.x = mid.x - V.left - V.s * g.px;
      V.y = mid.y - V.top - V.s * g.py;
      clampPan();
      apply();
    }
  });
  function endPointer(e) {
    if (!ptrs.has(e.pointerId)) return;
    var p = stagePoint(e);
    ptrs.delete(e.pointerId);
    if (g && g.type === 'pan' && ptrs.size === 0) {
      var dx = p.x - g.sx, dy = p.y - g.sy;
      var now = performance.now();
      if (!g.moved && now - g.t < 300) {
        if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
          animateTo(function () {
            if (V.s > 1.2) { V.s = 1; V.x = 0; V.y = 0; apply(); } else { zoomAt(2.5, p.x, p.y); }
          });
          lastTap.t = 0;
        } else {
          lastTap = { t: now, x: p.x, y: p.y };
        }
      } else if (g.moved && V.s <= 1.001 && V.items.length > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        showItem(V.index + (dx < 0 ? 1 : -1));
      }
    }
    if (ptrs.size === 1) {
      var rest = Array.from(ptrs.values())[0];
      g = { type: 'pan', sx: rest.x, sy: rest.y, ox: V.x, oy: V.y, t: 0, moved: true };
    } else if (ptrs.size === 0) {
      g = null;
      vstage.classList.remove('is-dragging');
    }
  }
  vstage.addEventListener('pointerup', endPointer);
  vstage.addEventListener('pointercancel', endPointer);
  vstage.addEventListener('wheel', function (e) {
    e.preventDefault();
    var p = stagePoint(e);
    zoomAt(V.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), p.x, p.y);
  }, { passive: false });

  $$('[data-zoom]', viewer).forEach(function (b) {
    b.addEventListener('click', function () {
      var cx = vstage.clientWidth / 2, cy = vstage.clientHeight / 2;
      var z = b.getAttribute('data-zoom');
      animateTo(function () {
        if (z === 'in') zoomAt(V.s * 1.6, cx, cy);
        else if (z === 'out') zoomAt(V.s / 1.6, cx, cy);
        else { V.s = 1; V.x = 0; V.y = 0; apply(); }
      });
    });
  });
  vPrev.addEventListener('click', function () { showItem(V.mode === 'card' ? 0 : V.index - 1); });
  vNext.addEventListener('click', function () { showItem(V.mode === 'card' ? 1 : V.index + 1); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' && V.items.length > 1) { showItem(V.index + 1); }
    else if (e.key === 'ArrowLeft' && V.items.length > 1) { showItem(V.index - 1); }
    else if (e.key === '+' || e.key === '=') { zoomAt(V.s * 1.4, vstage.clientWidth / 2, vstage.clientHeight / 2); }
    else if (e.key === '-') { zoomAt(V.s / 1.4, vstage.clientWidth / 2, vstage.clientHeight / 2); }
  });
  window.addEventListener('resize', function () { if (viewer.open) layoutFit(); });
  viewer.addEventListener('close', function () {
    ptrs.clear(); g = null;
    // Poster viewer opened from a booth: keep the hall on that booth.
    if (V.items === posterItems && currentScreen === 'hall') goToBooth(V.index, { instant: true });
  });

  /* ---------- monitor: MVP QR ---------- */
  var mvp = $('#mvp');
  var mvpUrl = '';
  function qrSvg(text, label) {
    if (typeof window.qrcode !== 'function') return null;
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      var n = qr.getModuleCount(), d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" role="img" aria-label="' + esc(label) + ' QR" shape-rendering="crispEdges"><path d="' + d + '" fill="#1A1009"></path></svg>';
    } catch (err) { return null; }
  }
  // one link of a team: QR (tappable), help text, address and buttons
  function showLink(t, l) {
    var kind = kindOf(l.kind);
    var box = $('#mvp-qr'), help = $('#mvp-help'), url = $('#mvp-url'), actions = $('#mvp-actions'), open = $('#mvp-open');
    $('#mvp-kicker').textContent = 'BOOTH ' + t.no + ' · ' + kind.kicker;
    mvpUrl = l.url;
    var label = displayName(t) + (l.label ? ' · ' + tr(l.label) : '');
    var svg = l.qr
      ? '<img src="' + esc(l.qr) + '" alt="' + esc(label) + ' QR" width="1000" height="1000">'
      : qrSvg(mvpUrl, label);
    var openLabel = tr(kind.open);
    box.classList.remove('is-empty');
    // the QR itself is a link too: visitors on a phone can't scan their own screen
    box.innerHTML = svg
      ? '<a class="qr-link" href="' + esc(mvpUrl) + '" target="_blank" rel="noopener" aria-label="' + esc(openLabel + ' · ' + label) + '">' + svg +
        '<span class="qr-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"></path></svg></span></a>'
      : '<div class="qr-empty">' + ICON_QR + '<span>' + esc(tr('qrFail')) + '</span></div>';
    help.textContent = tr(kind.help) + (l.note ? ' ' + tr(l.note) : '');
    help.setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
    // let a long address break after a slash, not in the middle of a word
    url.innerHTML = esc(prettyUrl(mvpUrl)).replace(/\//g, '/<wbr>');
    url.hidden = false;
    open.href = mvpUrl;
    open.textContent = openLabel;
    actions.hidden = false;
    $('#mvp-copy').textContent = tr('copy');
  }
  // a team with several links gets tabs above the QR (e.g. landing page / example page)
  var mvpTabs = $('#mvp-tabs'), mvpTeam = null, mvpLinks = [];
  function pickLink(k, focus) {
    $$('.mvp-tab', mvpTabs).forEach(function (b, j) {
      b.setAttribute('aria-selected', j === k ? 'true' : 'false');
      b.tabIndex = j === k ? 0 : -1;
      if (j === k && focus) b.focus();
    });
    showLink(mvpTeam, mvpLinks[k]);
  }
  mvpTabs.addEventListener('click', function (e) {
    var b = e.target.closest('.mvp-tab');
    if (b) pickLink(+b.getAttribute('data-k'));
  });
  mvpTabs.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var cur = $$('.mvp-tab', mvpTabs).findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
    var step = (e.key === 'ArrowRight') !== isRtl() ? 1 : -1, n = mvpLinks.length;
    pickLink((cur + step + n) % n, true);
    e.preventDefault();
  });
  function openPhotos(t) {
    var ps = photosOf(t), n = ps.length;
    openViewer(ps.map(function (p, k) {
      return { sm: photoImg(p, true), lg: photoImg(p), kicker: 'BOOTH ' + t.no + ' · ' + tr('screenPhotos') + (n > 1 ? ' ' + (k + 1) + '/' + n : ''), title: displayName(t), alt: p.alt || t.name };
    }), 0);
  }
  function openMvp(i) {
    var t = T[i];
    if (photosOf(t).length) { openPhotos(t); return; }
    mvpTeam = t;
    mvpLinks = linksOf(t);
    $('#mvp-title').textContent = displayName(t);
    mvpTabs.hidden = mvpLinks.length < 2;
    mvpTabs.setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
    mvpTabs.setAttribute('aria-label', displayName(t));
    mvpTabs.innerHTML = mvpLinks.length < 2 ? '' : mvpLinks.map(function (l, k) {
      return '<button type="button" role="tab" class="mvp-tab" data-k="' + k + '" aria-controls="mvp-qr" aria-selected="' + (k === 0) + '" tabindex="' + (k === 0 ? 0 : -1) + '">' +
        esc(l.label ? tr(l.label) : prettyUrl(l.url)) + '</button>';
    }).join('');
    if (mvpLinks.length) {
      showLink(t, mvpLinks[0]);
    } else {
      var box = $('#mvp-qr'), help = $('#mvp-help');
      mvpUrl = '';
      $('#mvp-kicker').textContent = 'BOOTH ' + t.no + ' · MVP';
      box.classList.add('is-empty');
      box.innerHTML = '<div class="qr-empty">' + ICON_MONITOR + '<span>' + esc(tr('noLinkBadge')) + '</span></div>';
      help.textContent = tr('noLink');
      help.setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
      $('#mvp-url').hidden = true;
      $('#mvp-actions').hidden = true;
    }
    mvp.showModal();
  }
  $('#mvp-copy').addEventListener('click', function () {
    var btn = this, url = $('#mvp-url');
    function selectText() {
      var range = document.createRange();
      range.selectNodeContents(url);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = tr('selected');
    }
    try {
      navigator.clipboard.writeText(mvpUrl).then(function () { btn.textContent = tr('copied'); }, selectText);
    } catch (err) { selectText(); }
    setTimeout(function () { btn.textContent = tr('copy'); }, 2200);
  });

  /* ---------- postcard: opens straight into the full-screen viewer ---------- */
  // Front and back are the viewer's two pages: swipe left/right, or tap 앞면 / 뒷면 at the bottom.
  function openCard(i) {
    var t = T[i];
    openViewer([
      { sm: cardImg(t, 'front'), lg: cardImg(t, 'front'), key: t.slug + '-front', kicker: 'BOOTH ' + t.no + ' · ' + tr('postcard') + ' · ' + tr('front'), title: displayName(t), alt: t.name + ' · ' + tr('postcard') + ' · ' + tr('front') },
      { sm: cardImg(t, 'back'), lg: cardImg(t, 'back'), key: t.slug + '-back', kicker: 'BOOTH ' + t.no + ' · ' + tr('postcard') + ' · ' + tr('back'), title: displayName(t), alt: t.name + ' · ' + tr('postcard') + ' · ' + tr('back') }
    ], 0, 'card');
  }
  /* ---------- start ---------- */
  applyLang(pickInitialLang());
  route(true);
})();
