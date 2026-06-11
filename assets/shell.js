/* ============================================================
   THEMERY — gallery shell logic
   No dependencies, no build step. Reads window.UIUX_THEMES.
   ============================================================ */
(function () {
  'use strict';

  var THEMES = Array.isArray(window.UIUX_THEMES) ? window.UIUX_THEMES.slice() : [];
  var PAGE_H = 3200;            // unscaled px of each demo rendered in card previews
  var NEW_WINDOW_DAYS = 14;
  var root = document.documentElement;

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* ---------- storage ---------- */
  function store(key, val) {
    try {
      if (arguments.length === 2) { localStorage.setItem(key, JSON.stringify(val)); return val; }
      var raw = localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch (e) { return null; }
  }
  var saved = new Set(store('themery.saved') || []);
  var opens = store('themery.opens') || {};

  /* ---------- color helpers ---------- */
  function hexToHsl(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return null;
    var n = parseInt(m[1], 16);
    var r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2, d = max - min, h = 0, s = 0;
    if (d > 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
    }
    return { h: h, s: s, l: l };
  }
  function bucketOf(hex) {
    var c = hexToHsl(hex);
    if (!c) return 'neutral';
    if (c.s < 0.14 || c.l > 0.94 || c.l < 0.07) return 'neutral';
    var h = c.h;
    if (h < 20) return 'red';
    if (h < 45) return 'orange';
    if (h < 70) return 'yellow';
    if (h < 160) return 'green';
    if (h < 200) return 'teal';
    if (h < 260) return 'blue';
    if (h < 300) return 'violet';
    if (h < 340) return 'pink';
    return 'red';
  }
  function accentOf(colors) {
    var best = null, bestS = -1;
    for (var i = 0; i < colors.length; i++) {
      var c = hexToHsl(colors[i]);
      if (!c) continue;
      if (c.s >= 0.45 && c.l >= 0.25 && c.l <= 0.72) return colors[i];
      if (c.s > bestS) { bestS = c.s; best = colors[i]; }
    }
    return best || '#8B5CF6';
  }
  var BUCKET_DOTS = {
    red: '#EF4444', orange: '#F97316', yellow: '#EAB308', green: '#22C55E',
    teal: '#14B8A6', blue: '#3B82F6', violet: '#8B5CF6', pink: '#EC4899', neutral: '#9CA3AF'
  };
  var BUCKET_ORDER = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'violet', 'pink', 'neutral'];

  /* ---------- enrich data ---------- */
  var now = Date.now();
  THEMES.forEach(function (t) {
    t.accent = accentOf(t.colors || []);
    t.buckets = {};
    (t.colors || []).forEach(function (c) { t.buckets[bucketOf(c)] = true; });
    var added = Date.parse(t.dateAdded || '') || 0;
    t.isNew = (now - added) < NEW_WINDOW_DAYS * 864e5;
    t.haystack = [t.name, t.vibe, t.category, t.base, t.font, (t.tags || []).join(' ')].join(' ').toLowerCase();
  });
  var bySlug = {};
  THEMES.forEach(function (t) { bySlug[t.slug] = t; });
  function demoPath(slug) { return 'themes/' + slug + '/index.html'; }

  /* ---------- state ---------- */
  var state = { q: '', cat: '', base: '', color: '', sort: 'featured', saved: false };

  function motionOK() {
    if (root.dataset.motion === 'reduced') return false;
    return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------- DOM refs ---------- */
  var grid = $('#grid'), featuredRow = $('#featured-row'), catsEl = $('#cats'),
      chipsEl = $('#chips'), emptyEl = $('#empty'), resultCount = $('#result-count'),
      themeCount = $('#theme-count'), searchInput = $('#search'), sortSel = $('#sort'),
      colorFilter = $('#color-filter'), savedBtn = $('#saved-btn'), savedCount = $('#saved-count'),
      compareBtn = $('#compare-btn'), toast = $('#toast');

  /* ---------- card factory ---------- */
  var previewRO = ('ResizeObserver' in window) ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) { sizePreview(e.target); });
  }) : null;

  var lazyIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var f = e.target.querySelector('iframe');
      if (f && f.dataset.src) { f.src = f.dataset.src; delete f.dataset.src; }
      lazyIO.unobserve(e.target);
    });
  }, { rootMargin: '500px' }) : null;

  function sizePreview(preview) {
    var w = preview.clientWidth, h = preview.clientHeight;
    if (!w || !h) return;
    var s = w / 1280;
    /* iframe lives inside the scaled .frame, so its translateY is in UNSCALED px */
    var shift = Math.max(0, PAGE_H - h / s);
    preview.style.setProperty('--s', s.toFixed(5));
    preview.style.setProperty('--shift', (-shift).toFixed(1) + 'px');
    preview.style.setProperty('--dur', Math.max(0.8, shift / 900).toFixed(2) + 's');
  }

  function makeCard(t, variant) {
    var card = document.createElement('article');
    card.className = 'card entering';
    card.dataset.slug = t.slug;
    try { card.style.viewTransitionName = (variant === 'featured' ? 'feat-' : 'card-') + t.slug.replace(/[^a-z0-9-]/gi, ''); } catch (e) {}
    card.addEventListener('animationend', function onEnd(ev) {
      if (ev.animationName === 'card-rise') { card.classList.remove('entering'); card.removeEventListener('animationend', onEnd); }
    });

    var preview = document.createElement('div');
    preview.className = 'preview';

    var hit = document.createElement('button');
    hit.type = 'button';
    hit.className = 'preview-hit';
    hit.setAttribute('aria-label', 'Quick view: ' + t.name);
    hit.addEventListener('click', function () { openQV(t.slug, true); });

    var frame = document.createElement('div');
    frame.className = 'frame';
    var iframe = document.createElement('iframe');
    iframe.setAttribute('title', t.name + ' preview');
    iframe.setAttribute('tabindex', '-1');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('scrolling', 'no');
    iframe.dataset.src = demoPath(t.slug);
    iframe.addEventListener('load', function () { if (iframe.src) card.classList.add('loaded'); });
    frame.appendChild(iframe);

    var skeleton = document.createElement('div');
    skeleton.className = 'skeleton';
    var cs = t.colors || [];
    skeleton.style.setProperty('--c1', cs[1] || '#333');
    skeleton.style.setProperty('--c2', cs[2] || '#555');
    skeleton.style.setProperty('--c3', cs[3] || cs[0] || '#222');

    preview.appendChild(hit);
    preview.appendChild(frame);
    preview.appendChild(skeleton);

    if (t.isNew) {
      var badge = document.createElement('span');
      badge.className = 'badge-new';
      badge.textContent = 'NEW';
      preview.appendChild(badge);
    }

    var actions = document.createElement('div');
    actions.className = 'card-actions';
    var openA = document.createElement('a');
    openA.href = demoPath(t.slug);
    openA.target = '_blank';
    openA.rel = 'noopener';
    openA.textContent = 'Open ↗';
    openA.addEventListener('click', function () { bumpOpens(t.slug); });
    var spacer = document.createElement('span');
    spacer.className = 'spacer';
    var saveB = document.createElement('button');
    saveB.type = 'button';
    saveB.className = 'save-btn';
    saveB.addEventListener('click', function () { toggleSave(t.slug); });
    actions.appendChild(openA);
    actions.appendChild(spacer);
    actions.appendChild(saveB);
    preview.appendChild(actions);

    var foot = document.createElement('footer');
    foot.className = 'card-foot';
    var h3 = document.createElement('h3');
    h3.textContent = t.name;
    h3.title = t.vibe || '';
    var dots = document.createElement('span');
    dots.className = 'palette-dots';
    (t.colors || []).slice(0, 5).forEach(function (c) {
      var i = document.createElement('i');
      i.style.background = c;
      dots.appendChild(i);
    });
    var meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = t.category + ' · ' + t.base;
    foot.appendChild(h3);
    foot.appendChild(dots);
    foot.appendChild(meta);

    card.appendChild(preview);
    card.appendChild(foot);

    /* accent morph: gallery "tries on" the hovered theme */
    card.addEventListener('pointerenter', function () {
      if (motionOK()) root.style.setProperty('--accent', t.accent);
    });
    card.addEventListener('pointerleave', function () {
      root.style.removeProperty('--accent');
    });

    if (previewRO) previewRO.observe(preview);
    if (lazyIO) lazyIO.observe(preview); else { iframe.src = iframe.dataset.src; delete iframe.dataset.src; }
    refreshSaveUI(card, t.slug);
    return card;
  }

  function refreshSaveUI(scope, slug) {
    $$('.save-btn', scope).forEach(function (b) {
      var on = saved.has(slug);
      b.textContent = on ? '♥' : '♡';
      b.classList.toggle('saved', on);
      b.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' saved: ' + slug);
    });
  }

  function bumpOpens(slug) {
    opens[slug] = (opens[slug] || 0) + 1;
    store('themery.opens', opens);
  }

  function toggleSave(slug) {
    if (saved.has(slug)) saved.delete(slug); else saved.add(slug);
    store('themery.saved', Array.from(saved));
    $$('.card[data-slug="' + slug + '"]').forEach(function (c) {
      refreshSaveUI(c, slug);
      var b = $('.save-btn', c);
      if (b && motionOK()) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    });
    updateSavedUI();
    if (qv.slug === slug) syncQVSave();
    if (state.saved) applyFilters();
  }

  function updateSavedUI() {
    if (savedCount) savedCount.textContent = String(saved.size);
    if (compareBtn) compareBtn.hidden = !(state.saved && saved.size >= 2);
  }

  /* ---------- build static UI (cats, colors, cards) ---------- */
  var CATEGORIES = [];
  THEMES.forEach(function (t) { if (CATEGORIES.indexOf(t.category) < 0) CATEGORIES.push(t.category); });
  CATEGORIES.sort();

  function buildCats() {
    if (!catsEl) return;
    catsEl.innerHTML = '';
    var all = pill('All', THEMES.length, '');
    catsEl.appendChild(all);
    CATEGORIES.forEach(function (c) {
      var n = THEMES.filter(function (t) { return t.category === c; }).length;
      catsEl.appendChild(pill(c, n, c));
    });
    function pill(label, n, val) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill';
      b.dataset.cat = val;
      b.innerHTML = '<span>' + label + '</span><span class="n">' + n + '</span>';
      b.addEventListener('click', function () {
        state.cat = (state.cat === val) ? '' : val;
        if (val === '') state.cat = '';
        applyFilters();
      });
      return b;
    }
  }

  function buildColorFilter() {
    if (!colorFilter) return;
    BUCKET_ORDER.forEach(function (bk) {
      var count = THEMES.filter(function (t) { return t.buckets[bk]; }).length;
      if (!count) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cdot';
      b.dataset.color = bk;
      b.style.setProperty('--dot', BUCKET_DOTS[bk]);
      b.title = bk + ' (' + count + ')';
      b.setAttribute('aria-label', 'Filter by color: ' + bk);
      b.addEventListener('click', function () {
        state.color = (state.color === bk) ? '' : bk;
        applyFilters();
      });
      colorFilter.appendChild(b);
    });
  }

  var cardIndex = {};   // slug -> grid card node
  function buildCards() {
    if (!grid) return;
    THEMES.forEach(function (t, i) {
      var c = makeCard(t, 'grid');
      c.style.setProperty('--i', String(i % 16));
      cardIndex[t.slug] = c;
      grid.appendChild(c);
    });
    if (featuredRow) {
      THEMES.filter(function (t) { return t.featured != null; })
        .sort(function (a, b) { return a.featured - b.featured; })
        .forEach(function (t, i) {
          var c = makeCard(t, 'featured');
          c.style.setProperty('--i', String(i));
          featuredRow.appendChild(c);
        });
    }
    if (themeCount) themeCount.textContent = THEMES.length + ' THEMES';
  }

  /* ---------- filtering / sorting ---------- */
  var SORTS = {
    featured: function (a, b) {
      var fa = a.featured == null ? 99 : a.featured, fb = b.featured == null ? 99 : b.featured;
      return fa - fb || cmpDate(a, b);
    },
    newest: cmpDate,
    popular: function (a, b) { return (opens[b.slug] || 0) - (opens[a.slug] || 0) || cmpDate(a, b); },
    name: function (a, b) { return a.name.localeCompare(b.name); }
  };
  function cmpDate(a, b) { return (Date.parse(b.dateAdded || 0) || 0) - (Date.parse(a.dateAdded || 0) || 0); }

  function currentList() {
    var q = state.q.trim().toLowerCase();
    var list = THEMES.filter(function (t) {
      if (state.cat && t.category !== state.cat) return false;
      if (state.base && t.base !== state.base) return false;
      if (state.color && !t.buckets[state.color]) return false;
      if (state.saved && !saved.has(t.slug)) return false;
      if (q && t.haystack.indexOf(q) < 0) return false;
      return true;
    });
    return list.sort(SORTS[state.sort] || SORTS.featured);
  }

  function applyFilters(opts) {
    opts = opts || {};
    var list = currentList();
    var visible = {};
    list.forEach(function (t, i) { visible[t.slug] = i; });

    var mutate = function () {
      THEMES.forEach(function (t) {
        var c = cardIndex[t.slug];
        if (!c) return;
        var show = t.slug in visible;
        c.hidden = !show;
        c.style.order = show ? String(visible[t.slug]) : '';
      });
      var filtering = !!(state.q.trim() || state.cat || state.base || state.color || state.saved);
      document.body.classList.toggle('filtering', filtering);
      if (emptyEl) emptyEl.hidden = list.length > 0;
      if (grid) grid.style.display = list.length ? '' : 'none';
      if (resultCount) resultCount.textContent = list.length + ' / ' + THEMES.length;
      renderChips();
      syncControls();
    };

    if (!opts.instant && motionOK() && document.startViewTransition) {
      document.startViewTransition(mutate);
    } else {
      mutate();
    }
    writeURL();
    updateSavedUI();
  }

  function syncControls() {
    $$('.pill', catsEl).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat));
    });
    $$('#base-seg button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.base === state.base));
    });
    $$('.cdot', colorFilter).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.color === state.color));
    });
    if (sortSel) sortSel.value = state.sort;
    if (savedBtn) savedBtn.setAttribute('aria-pressed', String(state.saved));
    if (searchInput && searchInput.value !== state.q) searchInput.value = state.q;
  }

  function renderChips() {
    if (!chipsEl) return;
    chipsEl.innerHTML = '';
    var defs = [];
    if (state.q.trim()) defs.push(['“' + state.q.trim() + '”', function () { state.q = ''; }]);
    if (state.cat) defs.push(['CAT: ' + state.cat, function () { state.cat = ''; }]);
    if (state.base) defs.push(['BASE: ' + state.base, function () { state.base = ''; }]);
    if (state.color) defs.push(['COLOR: ' + state.color, function () { state.color = ''; }]);
    if (state.saved) defs.push(['SAVED ONLY', function () { state.saved = false; }]);
    chipsEl.hidden = defs.length === 0;
    defs.forEach(function (d) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.appendChild(document.createTextNode(d[0]));
      var x = document.createElement('button');
      x.type = 'button';
      x.textContent = '✕';
      x.setAttribute('aria-label', 'Remove filter ' + d[0]);
      x.addEventListener('click', function () { d[1](); applyFilters(); });
      chip.appendChild(x);
      chipsEl.appendChild(chip);
    });
    if (defs.length) {
      var clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'clear-all';
      clear.textContent = 'Clear all';
      clear.addEventListener('click', clearFilters);
      chipsEl.appendChild(clear);
    }
  }

  function clearFilters() {
    state.q = ''; state.cat = ''; state.base = ''; state.color = ''; state.saved = false;
    applyFilters();
  }

  /* ---------- URL state ---------- */
  var urlMuted = false;
  function writeURL(push) {
    if (urlMuted) return;
    var p = new URLSearchParams();
    if (state.q.trim()) p.set('q', state.q.trim());
    if (state.cat) p.set('cat', state.cat);
    if (state.base) p.set('base', state.base);
    if (state.color) p.set('color', state.color);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    if (state.saved) p.set('saved', '1');
    if (qv.slug) p.set('theme', qv.slug);
    var qs = p.toString();
    var url = location.pathname + (qs ? '?' + qs : '');
    try {
      if (push) history.pushState({ themery: 1 }, '', url);
      else history.replaceState(history.state, '', url);
    } catch (e) {}
  }
  function readURL() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    state.cat = p.get('cat') || '';
    state.base = p.get('base') || '';
    state.color = p.get('color') || '';
    state.sort = SORTS[p.get('sort')] ? p.get('sort') : 'featured';
    state.saved = p.get('saved') === '1';
    return p.get('theme') || '';
  }

  /* ---------- quick view ---------- */
  var qvDialog = $('#quickview'), qvIframe = $('#qv-iframe'), qvFrame = $('#qv-frame'),
      qvClip = $('#qv-clip'), qvUrl = $('#qv-url'), qvName = $('#qv-name'),
      qvCat = $('#qv-cat'), qvVibe = $('#qv-vibe'), qvSwatches = $('#qv-swatches'),
      qvFacts = $('#qv-facts'), qvTags = $('#qv-tags'), qvOpen = $('#qv-open'),
      qvCopy = $('#qv-copy'), qvSave = $('#qv-save');
  var qv = { slug: '', vp: 1280, list: [] };

  function openQV(slug, push) {
    var t = bySlug[slug];
    if (!t || !qvDialog) return;
    var wasOpen = qvDialog.open;
    qv.slug = slug;
    qv.list = currentList().map(function (x) { return x.slug; });
    if (qv.list.indexOf(slug) < 0) qv.list = THEMES.map(function (x) { return x.slug; });
    bumpOpens(slug);

    if (qvCat) qvCat.textContent = '[ ' + t.category.toUpperCase() + ' · ' + t.base.toUpperCase() + ' BASE ]';
    if (qvName) qvName.textContent = t.name;
    if (qvVibe) qvVibe.textContent = t.vibe || '';
    if (qvUrl) qvUrl.textContent = 'themery://' + demoPath(t.slug);
    if (qvOpen) qvOpen.href = demoPath(t.slug);

    if (qvSwatches) {
      qvSwatches.innerHTML = '';
      (t.colors || []).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch';
        b.style.setProperty('--sw', c);
        b.title = 'Copy ' + c;
        b.setAttribute('aria-label', 'Copy color ' + c);
        b.addEventListener('click', function () { copyText(c, c + ' copied'); });
        qvSwatches.appendChild(b);
      });
    }
    if (qvFacts) {
      qvFacts.innerHTML = '';
      [['FONT', t.font || '—'], ['ADDED', t.dateAdded || '—'], ['OPENS', String(opens[t.slug] || 0)]].forEach(function (f) {
        var dt = document.createElement('dt'); dt.textContent = f[0];
        var dd = document.createElement('dd'); dd.textContent = f[1];
        qvFacts.appendChild(dt); qvFacts.appendChild(dd);
      });
    }
    if (qvTags) {
      qvTags.innerHTML = '';
      (t.tags || []).forEach(function (tag) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = '#' + tag;
        b.addEventListener('click', function () {
          qvDialog.close();
          state.q = tag;
          applyFilters();
        });
        qvTags.appendChild(b);
      });
    }
    syncQVSave();

    if (qvIframe && qvIframe.getAttribute('src') !== demoPath(slug)) qvIframe.src = demoPath(slug);

    if (!wasOpen) {
      try { qvDialog.showModal(); } catch (e) { return; }
    }
    sizeQV();
    writeURL(!wasOpen && push);
  }

  function syncQVSave() {
    if (!qvSave) return;
    var on = saved.has(qv.slug);
    qvSave.textContent = on ? '♥ Saved' : '♡ Save to collection';
  }

  function sizeQV() {
    if (!qvClip || !qvFrame || !qvIframe || !qvDialog || !qvDialog.open) return;
    var w = qvClip.clientWidth, h = qvClip.clientHeight;
    if (!w || !h) return;
    var device = qv.vp;
    var scale = Math.min(1, w / device);
    qvFrame.style.transform = 'translateX(-50%) scale(' + scale.toFixed(5) + ')';
    qvIframe.style.width = device + 'px';
    qvIframe.style.height = Math.ceil(h / scale) + 'px';
  }

  function qvStep(dir) {
    if (!qv.list.length) return;
    var i = qv.list.indexOf(qv.slug);
    if (i < 0) i = 0;
    var next = qv.list[(i + dir + qv.list.length) % qv.list.length];
    openQV(next, false);
  }

  function bindQV() {
    if (!qvDialog) return;
    var closeBtn = $('#qv-close'), prev = $('#qv-prev'), next = $('#qv-next'), vpSeg = $('#qv-vp');
    if (closeBtn) closeBtn.addEventListener('click', function () { qvDialog.close(); });
    if (prev) prev.addEventListener('click', function () { qvStep(-1); });
    if (next) next.addEventListener('click', function () { qvStep(1); });
    if (vpSeg) $$('button', vpSeg).forEach(function (b) {
      b.addEventListener('click', function () {
        qv.vp = parseInt(b.dataset.vp, 10) || 1280;
        $$('button', vpSeg).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        sizeQV();
      });
    });
    if (qvCopy) qvCopy.addEventListener('click', function () {
      var t = bySlug[qv.slug];
      if (t) copyText(tokensCSS(t), 'CSS tokens copied');
    });
    if (qvSave) qvSave.addEventListener('click', function () { toggleSave(qv.slug); });
    if (qvOpen) qvOpen.addEventListener('click', function () { bumpOpens(qv.slug); });

    qvDialog.addEventListener('close', function () {
      qv.slug = '';
      if (qvIframe) qvIframe.src = 'about:blank';
      writeURL();
    });
    qvDialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); qvStep(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); qvStep(1); }
    });
    /* click on backdrop closes */
    qvDialog.addEventListener('click', function (e) {
      if (e.target === qvDialog) qvDialog.close();
    });
    window.addEventListener('resize', sizeQV);
  }

  function tokensCSS(t) {
    var lines = ['/* ' + t.name + ' — design tokens (via Themery) */', ':root {'];
    (t.colors || []).forEach(function (c, i) { lines.push('  --color-' + (i + 1) + ': ' + c + ';'); });
    lines.push('  --accent: ' + t.accent + ';');
    lines.push("  --font-display: '" + (t.font || 'Inter') + "', system-ui, sans-serif;");
    lines.push('  color-scheme: ' + t.base + ';');
    lines.push('}');
    return lines.join('\n');
  }

  /* ---------- command palette ---------- */
  var palDialog = $('#palette'), palInput = $('#pal-input'), palResults = $('#pal-results');
  var palItems = [], palActive = 0;

  function palOpen() {
    if (!palDialog) return;
    if (!palDialog.open) { try { palDialog.showModal(); } catch (e) { return; } }
    if (palInput) { palInput.value = ''; palInput.focus(); }
    palRender('');
  }

  function score(hay, q) {
    hay = hay.toLowerCase();
    if (hay.indexOf(q) === 0) return 3;
    if (hay.indexOf(q) >= 0) return 2;
    var i = 0;
    for (var j = 0; j < hay.length && i < q.length; j++) if (hay[j] === q[i]) i++;
    return i === q.length ? 1 : 0;
  }

  function palRender(q) {
    if (!palResults) return;
    q = q.trim().toLowerCase();
    palResults.innerHTML = '';
    palItems = [];
    palActive = 0;

    var groups = [];
    var themes = THEMES.map(function (t) {
      return { t: t, s: q ? Math.max(score(t.name, q), score(t.haystack, q) - 1) : 1 };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 7);
    if (themes.length) groups.push(['THEMES', themes.map(function (x) {
      return item(x.t.name, x.t.vibe, 'open ↵', function () { palDialog.close(); openQV(x.t.slug, true); }, x.t.accent);
    })]);

    var tagSet = {};
    THEMES.forEach(function (t) { (t.tags || []).forEach(function (tg) { tagSet[tg] = 1; }); });
    var tags = Object.keys(tagSet).filter(function (tg) { return !q || score(tg, q) > 0; }).slice(0, q ? 6 : 4);
    if (tags.length) groups.push(['TAGS', tags.map(function (tg) {
      return item('#' + tg, '', 'filter', function () { palDialog.close(); state.q = tg; applyFilters(); });
    })]);

    var cats = CATEGORIES.filter(function (c) { return !q || score(c, q) > 0; }).slice(0, q ? 4 : 3);
    if (cats.length) groups.push(['CATEGORIES', cats.map(function (c) {
      return item(c, '', 'filter', function () { palDialog.close(); state.cat = c; applyFilters(); });
    })]);

    var colors = BUCKET_ORDER.filter(function (c) { return q && score(c, q) > 0; });
    if (colors.length) groups.push(['COLORS', colors.map(function (c) {
      return item(c, '', 'filter', function () { palDialog.close(); state.color = c; applyFilters(); }, BUCKET_DOTS[c]);
    })]);

    if (!groups.length) {
      var none = document.createElement('div');
      none.className = 'pal-empty';
      none.textContent = 'Nothing found for “' + q + '”';
      palResults.appendChild(none);
      return;
    }
    groups.forEach(function (g) {
      var h = document.createElement('div');
      h.className = 'pal-group mono';
      h.textContent = g[0];
      palResults.appendChild(h);
      g[1].forEach(function (el) { palResults.appendChild(el); palItems.push(el); });
    });
    palHighlight();

    function item(label, sub, hint, fn, dotColor) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pal-item';
      if (dotColor) {
        var d = document.createElement('span');
        d.className = 'dot';
        d.style.background = dotColor;
        b.appendChild(d);
      }
      var s1 = document.createElement('span');
      s1.textContent = label;
      b.appendChild(s1);
      if (sub) {
        var s2 = document.createElement('span');
        s2.className = 'sub';
        s2.textContent = sub;
        b.appendChild(s2);
      }
      var h = document.createElement('span');
      h.className = 'hint';
      h.textContent = hint;
      b.appendChild(h);
      b.addEventListener('click', fn);
      return b;
    }
  }

  function palHighlight() {
    palItems.forEach(function (el, i) { el.classList.toggle('active', i === palActive); });
    var el = palItems[palActive];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  function bindPalette() {
    if (!palDialog || !palInput) return;
    palInput.addEventListener('input', function () { palRender(palInput.value); });
    palInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); palActive = Math.min(palItems.length - 1, palActive + 1); palHighlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); palActive = Math.max(0, palActive - 1); palHighlight(); }
      else if (e.key === 'Enter') { e.preventDefault(); var el = palItems[palActive]; if (el) el.click(); }
    });
    palDialog.addEventListener('click', function (e) { if (e.target === palDialog) palDialog.close(); });
  }

  /* ---------- add-theme dialog ---------- */
  var addDialog = $('#add-dialog');

  function slugify(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-theme';
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function regenAddOutput() {
    var name = ($('#af-name') || {}).value || 'My Theme';
    var vibe = ($('#af-vibe') || {}).value || 'A theme of my own.';
    var cat = ($('#af-cat') || {}).value || 'minimal';
    var base = ($('#af-base') || {}).value || 'light';
    var font = ($('#af-font') || {}).value || 'Inter';
    var tags = (($('#af-tags') || {}).value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var colors = ['#af-c1', '#af-c2', '#af-c3', '#af-c4', '#af-c5'].map(function (id) {
      var el = $(id); return el ? el.value : '#888888';
    });
    var slug = slugify(name);

    var manifest = [
      '  {',
      '    slug: "' + slug + '",',
      '    name: "' + name.replace(/"/g, '\\"') + '",',
      '    vibe: "' + vibe.replace(/"/g, '\\"') + '",',
      '    category: "' + cat + '",',
      '    base: "' + base + '",',
      '    colors: [' + colors.map(function (c) { return '"' + c + '"'; }).join(', ') + '],',
      '    font: "' + font + '",',
      '    tags: [' + tags.map(function (t) { return '"' + t + '"'; }).join(', ') + '],',
      '    dateAdded: "' + todayISO() + '",',
      '    featured: null',
      '  },'
    ].join('\n');

    var fontParam = font.trim().replace(/\s+/g, '+');
    var boiler = [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '  <meta charset="utf-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1">',
      '  <meta name="color-scheme" content="' + base + '">',
      '  <title>' + name + ' — demo</title>',
      '  <link rel="preconnect" href="https://fonts.googleapis.com">',
      '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
      '  <link href="https://fonts.googleapis.com/css2?family=' + fontParam + ':wght@400;500;700&display=swap" rel="stylesheet">',
      '  <style>',
      '    :root {',
      '      --bg: ' + colors[0] + ';',
      '      --surface: ' + colors[1] + ';',
      '      --accent: ' + colors[2] + ';',
      '      --accent-2: ' + colors[3] + ';',
      '      --ink: ' + colors[4] + ';',
      '      color-scheme: ' + base + ';',
      '    }',
      '    * { box-sizing: border-box; }',
      '    body {',
      '      margin: 0; background: var(--bg); color: var(--ink);',
      "      font-family: '" + font + "', system-ui, sans-serif; line-height: 1.6;",
      '    }',
      '    .wrap { max-width: 1080px; margin-inline: auto; padding: 24px; }',
      '    header.site { display: flex; align-items: center; gap: 24px; padding-block: 12px; }',
      '    header.site strong { font-size: 20px; }',
      '    header.site nav { margin-left: auto; display: flex; gap: 20px; }',
      '    header.site a { color: inherit; text-decoration: none; opacity: .75; }',
      '    header.site a:hover { opacity: 1; }',
      '    .hero { padding: 96px 0 72px; }',
      '    .hero h1 { font-size: clamp(2.4rem, 6vw, 4.4rem); line-height: 1.05; margin: 0 0 20px; max-width: 16ch; text-wrap: balance; }',
      '    .hero p { font-size: 18px; max-width: 55ch; opacity: .85; }',
      '    .btn {',
      '      display: inline-block; margin-top: 28px; padding: 14px 28px; border-radius: 12px;',
      '      background: var(--accent); color: var(--bg); font-weight: 700; text-decoration: none;',
      '      transition: transform .2s, box-shadow .2s;',
      '    }',
      '    .btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px color-mix(in srgb, var(--accent) 40%, transparent); }',
      '    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; padding-block: 48px; }',
      '    .card { background: var(--surface); border-radius: 16px; padding: 26px; }',
      '    .card h2 { margin: 0 0 8px; font-size: 19px; }',
      '    .card p { margin: 0; opacity: .8; font-size: 15px; }',
      '    .card span { display: inline-grid; place-items: center; width: 42px; height: 42px; border-radius: 11px; background: var(--accent-2); margin-bottom: 16px; font-size: 20px; }',
      '    .cta { text-align: center; padding: 80px 24px; background: var(--surface); border-radius: 24px; margin-block: 48px; }',
      '    footer.site { padding: 40px 0 60px; opacity: .6; font-size: 14px; }',
      '    .back {',
      '      position: fixed; left: 16px; bottom: 16px; z-index: 99; padding: 9px 16px; border-radius: 999px;',
      '      background: var(--ink); color: var(--bg); font-size: 13px; font-weight: 600; text-decoration: none; opacity: .85;',
      '    }',
      '    .back:hover { opacity: 1; }',
      '    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }',
      '  </style>',
      '</head>',
      '<body>',
      '  <div class="wrap">',
      '    <header class="site"><strong>' + name + '</strong>',
      '      <nav><a href="#features">Features</a><a href="#cta">Get started</a></nav>',
      '    </header>',
      '    <section class="hero">',
      '      <h1>' + vibe + '</h1>',
      '      <p>This is your starter page — replace everything here with your own design. The gallery renders whatever lives in this file.</p>',
      '      <a class="btn" href="#cta">Make it yours →</a>',
      '    </section>',
      '    <section class="cards" id="features">',
      '      <div class="card"><span>◆</span><h2>Your palette</h2><p>Five tokens wired up as CSS custom properties in :root.</p></div>',
      '      <div class="card"><span>✦</span><h2>Your type</h2><p>' + font + ' is already loaded from Google Fonts.</p></div>',
      '      <div class="card"><span>●</span><h2>Your rules</h2><p>No build step. Edit, save, refresh — that is the whole loop.</p></div>',
      '    </section>',
      '    <section class="cta" id="cta">',
      '      <h1 style="font-size: clamp(1.8rem, 4vw, 3rem); margin: 0 0 12px;">Start designing</h1>',
      '      <p style="opacity:.8; margin: 0;">Delete this section. Add your own. Repeat.</p>',
      '    </section>',
      '    <footer class="site">' + name + ' — added to Themery on ' + todayISO() + '</footer>',
      '  </div>',
      '  <a class="back" href="../../index.html">← Gallery</a>',
      '</body>',
      '</html>'
    ].join('\n');

    var outM = $('#out-manifest'), outB = $('#out-boilerplate'), outP = $('#out-path');
    if (outM) outM.textContent = manifest;
    if (outB) outB.textContent = boiler;
    if (outP) outP.textContent = 'themes/' + slug + '/index.html';
  }

  function bindAdd() {
    var addBtn = $('#add-btn'), form = $('#add-form');
    if (addBtn && addDialog) addBtn.addEventListener('click', function () {
      regenAddOutput();
      try { addDialog.showModal(); } catch (e) {}
    });
    if (form) {
      form.addEventListener('input', regenAddOutput);
      form.addEventListener('submit', function (e) { e.preventDefault(); });
    }
    $$('.copy-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var src = document.getElementById(b.dataset.copy || '');
        if (src) copyText(src.textContent, 'Copied to clipboard');
      });
    });
    $$('[data-close]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = document.getElementById(b.dataset.close || '');
        if (d && d.close) d.close();
      });
    });
    if (addDialog) addDialog.addEventListener('click', function (e) { if (e.target === addDialog) addDialog.close(); });
  }

  /* ---------- compare ---------- */
  var cmpDialog = $('#compare-dialog'), cmpChips = $('#cmp-chips'), cmpPanes = $('#cmp-panes');
  var cmpSel = [];

  function openCompare() {
    if (!cmpDialog) return;
    cmpSel = Array.from(saved).slice(0, 3);
    renderCompare();
    try { cmpDialog.showModal(); } catch (e) { return; }
    requestAnimationFrame(sizeComparePanes);
  }

  function renderCompare() {
    if (!cmpChips || !cmpPanes) return;
    cmpChips.innerHTML = '';
    Array.from(saved).forEach(function (slug) {
      var t = bySlug[slug];
      if (!t) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill';
      b.setAttribute('aria-pressed', String(cmpSel.indexOf(slug) >= 0));
      b.textContent = t.name;
      b.addEventListener('click', function () {
        var i = cmpSel.indexOf(slug);
        if (i >= 0) cmpSel.splice(i, 1);
        else { if (cmpSel.length >= 3) cmpSel.shift(); cmpSel.push(slug); }
        renderCompare();
      });
      cmpChips.appendChild(b);
    });

    cmpPanes.innerHTML = '';
    if (!cmpSel.length) {
      var e = document.createElement('div');
      e.className = 'cmp-empty mono';
      e.textContent = '[ PICK UP TO 3 SAVED THEMES ABOVE ]';
      cmpPanes.appendChild(e);
      return;
    }
    cmpSel.forEach(function (slug) {
      var t = bySlug[slug];
      if (!t) return;
      var pane = document.createElement('div');
      pane.className = 'cmp-pane';
      var label = document.createElement('div');
      label.className = 'pane-label';
      var dot = document.createElement('span');
      dot.style.cssText = 'width:10px;height:10px;border-radius:50%;background:' + t.accent;
      label.appendChild(dot);
      label.appendChild(document.createTextNode(t.name));
      var a = document.createElement('a');
      a.href = demoPath(slug);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'open ↗';
      label.appendChild(a);
      var clip = document.createElement('div');
      clip.className = 'cmp-clip';
      var frame = document.createElement('div');
      frame.className = 'frame';
      var ifr = document.createElement('iframe');
      ifr.src = demoPath(slug);
      ifr.title = t.name + ' compare preview';
      ifr.setAttribute('tabindex', '-1');
      ifr.setAttribute('aria-hidden', 'true');
      ifr.style.cssText = 'width:1280px;border:0;pointer-events:none;display:block;';
      frame.appendChild(ifr);
      clip.appendChild(frame);
      pane.appendChild(label);
      pane.appendChild(clip);
      cmpPanes.appendChild(pane);
    });
    requestAnimationFrame(sizeComparePanes);
  }

  function sizeComparePanes() {
    if (!cmpPanes) return;
    $$('.cmp-clip', cmpPanes).forEach(function (clip) {
      var w = clip.clientWidth, h = clip.clientHeight;
      if (!w || !h) return;
      var s = w / 1280;
      var frame = $('.frame', clip), ifr = $('iframe', clip);
      if (frame) { frame.style.transform = 'scale(' + s.toFixed(5) + ')'; frame.style.transformOrigin = '0 0'; }
      if (ifr) ifr.style.height = Math.ceil(h / s) + 'px';
    });
  }

  /* ---------- clipboard + toast ---------- */
  var toastTimer = 0;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    try {
      if (toast.hidePopover) toast.hidePopover();
      if (toast.showPopover) toast.showPopover();
      else { toast.style.display = 'block'; }
    } catch (e) { toast.style.display = 'block'; }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      try { if (toast.hidePopover) toast.hidePopover(); else toast.style.display = 'none'; } catch (e) { toast.style.display = 'none'; }
    }, 1600);
  }
  function copyText(text, msg) {
    var done = function () { showToast(msg || 'Copied!'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
    } else { legacyCopy(text); done(); }
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- top-level bindings ---------- */
  function bindTopbar() {
    var modeSeg = $('#mode-seg');
    function syncMode() {
      var cur = root.dataset.theme || 'dark';
      if (modeSeg) $$('button', modeSeg).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.mode === cur));
      });
    }
    if (modeSeg) $$('button', modeSeg).forEach(function (b) {
      b.addEventListener('click', function () {
        root.dataset.theme = b.dataset.mode;
        try { localStorage.setItem('themery.mode', b.dataset.mode); } catch (e) {}
        syncMode();
      });
    });
    syncMode();

    var motionBtn = $('#motion-btn');
    function syncMotion() {
      if (motionBtn) motionBtn.setAttribute('aria-pressed', String(root.dataset.motion !== 'reduced'));
    }
    if (motionBtn) motionBtn.addEventListener('click', function () {
      root.dataset.motion = (root.dataset.motion === 'reduced') ? 'full' : 'reduced';
      try { localStorage.setItem('themery.motion', root.dataset.motion); } catch (e) {}
      syncMotion();
    });
    syncMotion();

    if (savedBtn) savedBtn.addEventListener('click', function () {
      state.saved = !state.saved;
      applyFilters();
    });
    if (compareBtn) compareBtn.addEventListener('click', openCompare);

    if (searchInput) {
      var deb = 0;
      searchInput.addEventListener('input', function () {
        clearTimeout(deb);
        deb = setTimeout(function () {
          state.q = searchInput.value;
          applyFilters({ instant: true });
        }, 120);
      });
    }
    if (sortSel) sortSel.addEventListener('change', function () {
      state.sort = sortSel.value;
      applyFilters();
    });
    $$('#base-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.base = b.dataset.base;
        applyFilters();
      });
    });
    var homeLink = $('#home-link');
    if (homeLink) homeLink.addEventListener('click', function (e) {
      e.preventDefault();
      clearFilters();
      window.scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
    });
    var emptyClear = $('#empty-clear');
    if (emptyClear) emptyClear.addEventListener('click', clearFilters);

    window.addEventListener('keydown', function (e) {
      var inField = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (palDialog && palDialog.open) palDialog.close(); else palOpen();
      } else if (e.key === '/' && !inField && (!palDialog || !palDialog.open)) {
        e.preventDefault();
        if (searchInput) searchInput.focus();
      }
    });

    window.addEventListener('popstate', function () {
      urlMuted = true;
      var themeParam = readURL();
      applyFilters({ instant: true });
      if (themeParam && bySlug[themeParam]) openQV(themeParam, false);
      else if (qvDialog && qvDialog.open) qvDialog.close();
      urlMuted = false;
    });
  }

  /* ---------- init ---------- */
  function init() {
    /* browsers without the Popover API render [popover] as a plain visible div */
    if (toast && !('showPopover' in toast)) toast.style.display = 'none';
    if (!THEMES.length) {
      if (grid) grid.innerHTML = '<p style="color:var(--text-3)">No themes found — check assets/themes-data.js</p>';
      return;
    }
    var themeParam = readURL();
    buildCats();
    buildColorFilter();
    buildCards();
    bindQV();
    bindPalette();
    bindAdd();
    bindTopbar();
    applyFilters({ instant: true });
    updateSavedUI();
    if (themeParam && bySlug[themeParam]) openQV(themeParam, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
