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
  function posterSm(t) { return 'assets/posters/' + t.slug + '-sm.jpg'; }
  function posterLg(t) { return 'assets/posters/' + t.slug + '.jpg'; }
  function cardImg(t, side, small) { return 'assets/cards/' + t.slug + '-' + side + (small ? '-sm' : '') + '.jpg'; }
  function cardRatio(t) { return t.card ? t.card[0] + ' / ' + t.card[1] : '100 / 148'; }
  function linkKind(t) { return t.link && t.link.url ? (t.link.kind || 'mvp') : null; }
  function prettyUrl(u) { return u.replace(/^https?:\/\//, '').replace(/\/$/, ''); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ICON_ZOOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"></circle><path d="M15 15l5 5M10.5 8v5M8 10.5h5"></path></svg>';
  var ICON_QR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 18v3"></path></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>';
  var ICON_MONITOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="1.5"></rect><path d="M12 16.5v3.5M8 20.5h8M9 10.5h6"></path></svg>';

  /* ---------- render ---------- */
  function bannerHTML(t) {
    var name = t.sub ? esc(t.name) + '<small>(' + esc(t.sub) + ')</small>' : esc(t.name);
    return '<div class="banner banner--' + t.sky + '" aria-hidden="true">' +
      '<div class="banner-top"><i></i><span>아주 창업인 페스타<small> (ajou founder festa)</small></span><i></i></div>' +
      '<div class="banner-name">' + name + '</div>' +
      '<div class="banner-tag">' + esc(t.tagline) + '</div>' +
      '</div>';
  }

  function boothHTML(t, i) {
    var kind = linkKind(t);
    var screen = kind === 'instagram' ? ['인스타그램 QR', '눌러서 보기']
      : kind ? ['MVP 체험 QR', '눌러서 보기']
      : ['MVP', '링크 준비 중'];
    var monitorLabel = kind === 'instagram' ? '인스타그램 QR 보기' : kind ? 'MVP 체험 QR 보기' : 'MVP 안내 보기';
    return '<article class="booth" id="booth-' + t.no + '" data-i="' + i + '" aria-labelledby="booth-' + t.no + '-name" style="--card-ratio:' + cardRatio(t) + '">' +
      '<div class="board">' +
        bannerHTML(t) +
        '<button class="poster-btn" type="button" data-act="poster" data-i="' + i + '" aria-label="' + esc(t.name) + ' 포스터 크게 보기">' +
          '<img src="' + posterSm(t) + '" alt="' + esc(t.posterAlt) + '" width="800" height="1133" loading="lazy" decoding="async">' +
          '<span class="zoom-badge">' + ICON_ZOOM + '</span>' +
        '</button>' +
      '</div>' +
      '<div class="desk">' +
        '<div class="desk-items">' +
          '<button class="monitor" type="button" data-act="mvp" data-i="' + i + '" aria-label="' + esc(t.name) + ' 모니터, ' + monitorLabel + '">' +
            '<span class="monitor-screen"><img src="' + posterSm(t) + '" alt="" loading="lazy" decoding="async">' +
              '<span class="screen-label">' + ICON_QR + '<span>' + screen[0] + '</span><small>' + screen[1] + '</small></span>' +
              '<span class="tap-dot"></span></span>' +
            '<span class="monitor-neck"></span><span class="monitor-base"></span>' +
          '</button>' +
          '<button class="cards" type="button" data-act="card" data-i="' + i + '" aria-label="' + esc(t.name) + ' 엽서 앞뒷면 자세히 보기">' +
            '<span class="cards-tag">엽서</span>' +
            '<img class="card card-back" src="' + cardImg(t, 'back', true) + '" alt="" loading="lazy" decoding="async">' +
            '<img class="card card-front" src="' + cardImg(t, 'front', true) + '" alt="" loading="lazy" decoding="async">' +
            '<span class="card-stand"></span>' +
          '</button>' +
        '</div>' +
        '<div class="desk-top"></div>' +
        '<div class="desk-skirt" aria-hidden="true"><span>BOOTH</span><strong>' + t.no + '</strong></div>' +
      '</div>' +
      '<div class="booth-cap">' +
        '<h3 id="booth-' + t.no + '-name"><span class="cap-no">' + t.no + '</span><span class="cap-name">' + esc(t.name) + '</span>' +
          (t.sub ? '<span class="cap-sub">' + esc(t.sub) + '</span>' : '') + '</h3>' +
        '<p class="cap-owner">' + esc(t.owner) + '</p>' +
        '<p class="cap-tag">' + esc(t.tagline) + '</p>' +
      '</div>' +
    '</article>';
  }

  var track = $('#hall-track');
  var index = $('#booth-index');
  var hall = $('#hall');
  track.innerHTML = T.map(boothHTML).join('');
  index.innerHTML = T.map(function (t, i) {
    return '<a href="#booth-' + t.no + '" data-goto="' + i + '"><span>' + t.no + '</span>' + esc(t.name) + '</a>';
  }).join('');
  $('#team-list').innerHTML = T.map(function (t, i) {
    var kind = linkKind(t);
    var chip = kind === 'mvp' ? '<span class="team-chip">MVP</span>' : kind === 'instagram' ? '<span class="team-chip">INSTA</span>' : '';
    return '<li><a class="team-row" href="#booth-' + t.no + '" data-goto="' + i + '" data-page="1">' +
      '<span class="team-no">' + t.no + '</span>' +
      '<span class="team-main"><span class="team-name">' + esc(t.name) + (t.sub ? '<small>' + esc(t.sub) + '</small>' : '') + '</span>' +
      '<span class="team-meta">' + esc(t.owner) + ' · ' + esc(t.tagline) + '</span></span>' +
      '<span class="team-side">' + chip + ICON_ARROW + '</span></a></li>';
  }).join('');

  var hint = $('.hall-swipe-hint');
  if (hint && window.matchMedia && !window.matchMedia('(pointer: coarse)').matches) {
    hint.textContent = '양옆 화살표나 위의 부스 번호를 눌러 이동해요';
  }

  /* ---------- hall navigation ---------- */
  var booths = $$('.booth', track);
  var chips = $$('a', index);
  var prevBtn = $('#hall-prev');
  var nextBtn = $('#hall-next');
  var counter = $('#hall-counter');
  var current = -1;

  function setCurrent(i) {
    if (i === current) return;
    current = i;
    chips.forEach(function (c, k) { c.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    counter.textContent = T[i].no + ' / ' + T.length;
    var chip = chips[i];
    if (chip) {
      var left = chip.offsetLeft - (index.clientWidth - chip.offsetWidth) / 2;
      index.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }
  function updateArrows() {
    var max = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= max - 4;
  }
  function nearest() {
    var c = track.scrollLeft + track.clientWidth / 2;
    var best = 0, bd = Infinity;
    booths.forEach(function (b, i) {
      var d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - c);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }
  var ticking = false;
  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; setCurrent(nearest()); updateArrows(); });
  }, { passive: true });

  function goToBooth(i, opts) {
    opts = opts || {};
    i = clamp(i, 0, booths.length - 1);
    var b = booths[i];
    var left = b.offsetLeft - (track.clientWidth - b.offsetWidth) / 2;
    if (opts.instant || reduceMotion) {
      // 'auto' would follow the CSS scroll-behavior (smooth), so switch it off for a real jump.
      var root = document.documentElement;
      track.style.scrollBehavior = 'auto';
      root.style.scrollBehavior = 'auto';
      track.scrollLeft = left;
      if (opts.page) hall.scrollIntoView({ block: 'start' });
      track.style.scrollBehavior = '';
      root.style.scrollBehavior = '';
    } else {
      track.scrollTo({ left: left, behavior: 'smooth' });
      if (opts.page) hall.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setCurrent(i);
    if (!opts.keepHash) {
      try { history.replaceState(null, '', '#booth-' + T[i].no); } catch (e) { /* ignore */ }
    }
  }
  prevBtn.addEventListener('click', function () { goToBooth(nearest() - 1); });
  nextBtn.addEventListener('click', function () { goToBooth(nearest() + 1); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-goto]');
    if (!a) return;
    e.preventDefault();
    goToBooth(+a.getAttribute('data-goto'), { page: a.hasAttribute('data-page') });
  });

  function fromHash() {
    var m = /^#booth-(\d{2})$/.exec(location.hash);
    if (!m) return false;
    var i = T.findIndex(function (t) { return t.no === m[1]; });
    if (i < 0) return false;
    goToBooth(i, { instant: true, page: true });
    return true;
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('resize', function () { if (current >= 0) goToBooth(current, { instant: true, keepHash: true }); });
  if (!fromHash()) { setCurrent(0); }
  updateArrows();

  /* ---------- dialogs: shared ---------- */
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg && !dlg.classList.contains('viewer')) dlg.close();
      if (e.target.closest('[data-close]')) dlg.close();
    });
  });

  track.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var i = +btn.getAttribute('data-i');
    var act = btn.getAttribute('data-act');
    if (act === 'poster') openViewer(posterItems, i);
    else if (act === 'mvp') openMvp(i);
    else if (act === 'card') openCard(i);
  });

  /* ---------- viewer (zoom + pan) ---------- */
  var viewer = $('#viewer');
  var stage = $('#viewer-stage');
  var vimg = $('#viewer-img');
  var V = { items: [], index: 0, s: 1, x: 0, y: 0, fitW: 0, fitH: 0, left: 0, top: 0, natW: 1, natH: 1, token: 0 };
  var MAX_S = 6;

  var posterItems = T.map(function (t) {
    return { sm: posterSm(t), lg: posterLg(t), kicker: 'BOOTH ' + t.no + ' · 포스터', title: displayName(t), alt: t.posterAlt };
  });
  var singleImages = {
    festa: [{ sm: 'assets/img/festa-poster.jpg', lg: 'assets/img/festa-poster.jpg', kicker: 'AJOU START · 포스터', title: '2026 아주 창업인 페스타', alt: '2026 아주 창업인 페스타 with START 포스터' }],
    guide: [{ sm: 'assets/img/guide-poster.jpg', lg: 'assets/img/guide-poster.jpg', kicker: 'EVENT GUIDE', title: '현장 안내 포스터', alt: '창업인 페스타 전시 안내 포스터: 다산관 1층과 지하 1층 조감도' }]
  };
  $$('[data-open-image]').forEach(function (b) {
    b.addEventListener('click', function () { openViewer(singleImages[b.getAttribute('data-open-image')], 0); });
  });

  function openViewer(items, i) {
    V.items = items;
    viewer.dataset.mode = items.length > 1 ? 'multi' : 'single';
    if (!viewer.open) viewer.showModal();
    showItem(i);
  }
  function showItem(i) {
    var n = V.items.length;
    V.index = (i + n) % n;
    var it = V.items[V.index];
    $('#viewer-kicker').textContent = it.kicker;
    $('#viewer-title').textContent = it.title;
    vimg.alt = it.alt || '';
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
    var sw = stage.clientWidth, sh = stage.clientHeight, pad = 10;
    var r = V.natW / V.natH;
    var w = sw - pad * 2, h = w / r;
    if (h > sh - pad * 2) { h = sh - pad * 2; w = h * r; }
    V.fitW = w; V.fitH = h; V.left = (sw - w) / 2; V.top = (sh - h) / 2;
    vimg.style.width = w + 'px';
    vimg.style.height = h + 'px';
    vimg.style.left = V.left + 'px';
    vimg.style.top = V.top + 'px';
    V.s = 1; V.x = 0; V.y = 0;
    apply();
  }
  function apply() { vimg.style.transform = 'translate(' + V.x + 'px,' + V.y + 'px) scale(' + V.s + ')'; }
  function clampPan() {
    var sw = stage.clientWidth, sh = stage.clientHeight;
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
    var r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function animateTo(fn) {
    if (reduceMotion) { fn(); return; }
    vimg.style.transition = 'transform .25s ease';
    fn();
    setTimeout(function () { vimg.style.transition = ''; }, 260);
  }

  var ptrs = new Map();
  var g = null;
  var lastTap = { t: 0, x: 0, y: 0 };
  stage.addEventListener('pointerdown', function (e) {
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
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
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', function (e) {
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
      stage.classList.remove('is-dragging');
    }
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    var p = stagePoint(e);
    zoomAt(V.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), p.x, p.y);
  }, { passive: false });

  $$('[data-zoom]', viewer).forEach(function (b) {
    b.addEventListener('click', function () {
      var cx = stage.clientWidth / 2, cy = stage.clientHeight / 2;
      var z = b.getAttribute('data-zoom');
      animateTo(function () {
        if (z === 'in') zoomAt(V.s * 1.6, cx, cy);
        else if (z === 'out') zoomAt(V.s / 1.6, cx, cy);
        else { V.s = 1; V.x = 0; V.y = 0; apply(); }
      });
    });
  });
  $('#viewer-prev').addEventListener('click', function () { showItem(V.index - 1); });
  $('#viewer-next').addEventListener('click', function () { showItem(V.index + 1); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' && V.items.length > 1) { showItem(V.index + 1); }
    else if (e.key === 'ArrowLeft' && V.items.length > 1) { showItem(V.index - 1); }
    else if (e.key === '+' || e.key === '=') { zoomAt(V.s * 1.4, stage.clientWidth / 2, stage.clientHeight / 2); }
    else if (e.key === '-') { zoomAt(V.s / 1.4, stage.clientWidth / 2, stage.clientHeight / 2); }
  });
  window.addEventListener('resize', function () { if (viewer.open) layoutFit(); });
  viewer.addEventListener('close', function () {
    ptrs.clear(); g = null;
    // Poster viewer opened from a booth: keep the hall on that booth.
    if (V.items === posterItems) goToBooth(V.index, { instant: true, keepHash: true });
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
      return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" role="img" aria-label="' + esc(label) + ' QR 코드" shape-rendering="crispEdges"><path d="' + d + '" fill="#1A1009"></path></svg>';
    } catch (err) { return null; }
  }
  function openMvp(i) {
    var t = T[i], kind = linkKind(t);
    var box = $('#mvp-qr'), help = $('#mvp-help'), url = $('#mvp-url'), actions = $('#mvp-actions'), open = $('#mvp-open');
    $('#mvp-kicker').textContent = 'BOOTH ' + t.no + ' · ' + (kind === 'instagram' ? 'INSTAGRAM' : 'MVP');
    $('#mvp-title').textContent = displayName(t);
    $('#mvp-copy').textContent = '링크 복사';
    if (kind) {
      mvpUrl = t.link.url;
      var svg = qrSvg(mvpUrl, t.name);
      box.classList.remove('is-empty');
      box.innerHTML = svg || '<div class="qr-empty">' + ICON_QR + '<span>QR을 불러오지 못했어요.<br>아래 버튼으로 바로 열어 보세요.</span></div>';
      help.textContent = (kind === 'instagram'
        ? '휴대폰 카메라로 QR을 비추면 인스타그램으로 이동해요.'
        : '휴대폰 카메라로 QR을 비추면 바로 체험할 수 있어요.') + (t.link.note ? ' ' + t.link.note + '.' : '');
      url.textContent = prettyUrl(mvpUrl);
      url.hidden = false;
      open.href = mvpUrl;
      open.textContent = kind === 'instagram' ? '인스타그램 열기' : '바로 열기';
      actions.hidden = false;
    } else {
      mvpUrl = '';
      box.classList.add('is-empty');
      box.innerHTML = '<div class="qr-empty">' + ICON_MONITOR + '<span>MVP 링크 준비 중</span></div>';
      help.textContent = '이 팀의 온라인 체험 링크는 아직 등록되지 않았어요. 현장 부스에서 직접 체험해 보세요.';
      url.hidden = true;
      actions.hidden = true;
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
      btn.textContent = '주소를 선택했어요';
    }
    try {
      navigator.clipboard.writeText(mvpUrl).then(function () { btn.textContent = '복사했어요'; }, selectText);
    } catch (err) { selectText(); }
    setTimeout(function () { btn.textContent = '링크 복사'; }, 2200);
  });

  /* ---------- postcard ---------- */
  var postcard = $('#postcard');
  var flip = $('#pc-flip');
  var pcFront = $('#pc-front'), pcBack = $('#pc-back');
  var pc = { i: 0, side: 'front' };
  function setSide(side) {
    pc.side = side;
    flip.classList.toggle('is-back', side === 'back');
    flip.setAttribute('aria-label', side === 'back' ? '엽서 앞면으로 뒤집기' : '엽서 뒷면으로 뒤집기');
    $$('.seg button', postcard).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-side') === side ? 'true' : 'false'); });
  }
  function openCard(i) {
    var t = T[i];
    pc.i = i;
    $('#pc-kicker').textContent = 'BOOTH ' + t.no + ' · 엽서';
    $('#pc-title').textContent = displayName(t);
    pcFront.src = cardImg(t, 'front');
    pcFront.alt = t.name + ' 엽서 앞면';
    pcBack.src = cardImg(t, 'back');
    pcBack.alt = t.name + ' 엽서 뒷면';
    flip.style.setProperty('--card-ratio', cardRatio(t));
    setSide('front');
    postcard.showModal();
  }
  flip.addEventListener('click', function () { setSide(pc.side === 'front' ? 'back' : 'front'); });
  $$('.seg button', postcard).forEach(function (b) {
    b.addEventListener('click', function () { setSide(b.getAttribute('data-side')); });
  });
  $('#pc-zoom').addEventListener('click', function () {
    var t = T[pc.i];
    openViewer([
      { sm: cardImg(t, 'front'), lg: cardImg(t, 'front'), kicker: 'BOOTH ' + t.no + ' · 엽서 앞면', title: displayName(t), alt: t.name + ' 엽서 앞면' },
      { sm: cardImg(t, 'back'), lg: cardImg(t, 'back'), kicker: 'BOOTH ' + t.no + ' · 엽서 뒷면', title: displayName(t), alt: t.name + ' 엽서 뒷면' }
    ], pc.side === 'front' ? 0 : 1);
  });
})();
