/* Unique Angle — Projects page: data render, filter (hash), lightbox.
   Enhances a server-rendered grid; if JS fails the static grid still shows. */
(function () {
  'use strict';
  var IMG = 'assets/images/projects/';
  var VID = 'assets/video/';
  var gridEl = document.getElementById('project-grid');
  var filterEls = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var emptyEl = document.getElementById('empty');
  var countEl = document.getElementById('project-count');
  if (!gridEl) return;

  var projects = [];
  var current = 'all';

  fetch('assets/data/projects.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      projects = data;
      render();
      // counts on filters
      filterEls.forEach(function (b) {
        var cat = b.getAttribute('data-filter');
        var n = cat === 'all' ? projects.length : projects.filter(function (p) { return p.category === cat; }).length;
        var span = b.querySelector('.n'); if (span) span.textContent = n;
      });
      if (countEl) countEl.textContent = projects.length;
      applyHash();
    })
    .catch(function () { gridEl.setAttribute('data-error', '1'); });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function render() {
    gridEl.innerHTML = '';
    projects.forEach(function (p, i) {
      var a = document.createElement('button');
      a.className = 'tile';
      a.type = 'button';
      a.setAttribute('data-category', p.category);
      a.setAttribute('data-index', i);
      a.setAttribute('aria-label', 'Open ' + p.name + ' — ' + p.typology);
      a.innerHTML =
        '<img src="' + IMG + p.slug + '/' + p.cover + '" alt="' + esc(p.alt) + '" loading="lazy" width="1200" height="900">' +
        '<span class="tile__grad"></span>' +
        '<span class="tile__body">' +
          '<span class="tile__name">' + esc(p.name) + '</span>' +
          '<span class="tile__annot">' +
            '<span><b>' + esc(p.typology) + '</b></span>' +
            '<span>' + esc(p.location) + '</span>' +
            '<span>' + p.area_sqft.toLocaleString('en-IN') + ' SQ FT</span>' +
            '<span>' + p.year + '</span>' +
          '</span>' +
        '</span>';
      a.addEventListener('click', function () { openLightbox(i); });
      gridEl.appendChild(a);
    });
    filter(current, true);
  }

  function filter(cat, silent) {
    current = cat;
    var shown = 0;
    Array.prototype.forEach.call(gridEl.children, function (tile) {
      var match = cat === 'all' || tile.getAttribute('data-category') === cat;
      tile.hidden = !match;
      if (match) shown++;
    });
    filterEls.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false');
    });
    if (emptyEl) emptyEl.classList.toggle('show', shown === 0);
    if (!silent) {
      history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
      if (window.__uaTrack) window.__uaTrack('filter_use', { category: cat });
    }
  }

  filterEls.forEach(function (b) {
    b.addEventListener('click', function () { filter(b.getAttribute('data-filter')); });
  });

  function applyHash() {
    var h = (location.hash || '').replace('#', '');
    var valid = ['residential', 'commercial', 'interiors', 'renovation'];
    if (valid.indexOf(h) > -1) filter(h, true);
    else filter('all', true);
  }
  window.addEventListener('hashchange', applyHash);

  /* ---------------- Lightbox ---------------- */
  var lb = document.getElementById('lightbox');
  var lbTitle = lb.querySelector('.lb__title');
  var lbMedia = lb.querySelector('.lb__media');
  var lbNote = lb.querySelector('.lb__note');
  var lbSpec = lb.querySelector('.lb__spec');
  var lbDots = lb.querySelector('.lb__dots');
  var btnClose = lb.querySelector('.lb__close');
  var btnPrev = lb.querySelector('.lb__prev');
  var btnNext = lb.querySelector('.lb__next');
  var activeProject = null, mediaIndex = 0, lastFocus = null;

  function mediaList(p) {
    var list = p.images.map(function (img) { return { type: 'image', src: IMG + p.slug + '/' + img, alt: p.alt }; });
    if (p.video) list.push({ type: 'video', src: VID + p.video, poster: VID + (p.video.indexOf('reel-2') > -1 ? 'reel-2-poster.jpg' : 'reel-1-poster.jpg') });
    return list;
  }

  function openLightbox(i) {
    activeProject = projects[i];
    mediaIndex = 0;
    lastFocus = document.activeElement;
    lbTitle.textContent = activeProject.name;
    lbNote.textContent = activeProject.note;
    lbSpec.innerHTML =
      '<span><b>' + esc(activeProject.typology) + '</b></span>' +
      '<span>' + esc(activeProject.location) + '</span>' +
      '<span>' + activeProject.area_sqft.toLocaleString('en-IN') + ' SQ FT</span>' +
      '<span>SCOPE ' + esc(activeProject.scope.join(' · ')) + '</span>' +
      '<span>' + activeProject.duration_months + ' MONTHS</span>' +
      '<span>' + activeProject.year + '</span>';
    var list = mediaList(activeProject);
    lbDots.innerHTML = list.length > 1 ? list.map(function (_, k) {
      return '<button type="button" aria-label="Go to media ' + (k + 1) + '"></button>';
    }).join('') : '';
    Array.prototype.forEach.call(lbDots.children, function (d, k) {
      d.addEventListener('click', function () { showMedia(k); });
    });
    var multi = list.length > 1;
    btnPrev.style.display = btnNext.style.display = multi ? '' : 'none';
    showMedia(0);
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
    if (window.__uaTrack) window.__uaTrack('project_open', { slug: activeProject.slug });
  }

  function showMedia(k) {
    var list = mediaList(activeProject);
    mediaIndex = (k + list.length) % list.length;
    var m = list[mediaIndex];
    lbMedia.innerHTML = m.type === 'image'
      ? '<img src="' + m.src + '" alt="' + esc(m.alt) + '">'
      : '<video src="' + m.src + '" poster="' + m.poster + '" controls autoplay playsinline></video>';
    Array.prototype.forEach.call(lbDots.children, function (d, idx) {
      d.setAttribute('aria-current', idx === mediaIndex ? 'true' : 'false');
    });
  }

  function closeLightbox() {
    lb.classList.remove('open');
    lbMedia.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  btnClose.addEventListener('click', closeLightbox);
  btnPrev.addEventListener('click', function () { showMedia(mediaIndex - 1); });
  btnNext.addEventListener('click', function () { showMedia(mediaIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') showMedia(mediaIndex + 1);
    else if (e.key === 'ArrowLeft') showMedia(mediaIndex - 1);
    else if (e.key === 'Tab') {
      // focus trap
      var f = lb.querySelectorAll('button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
