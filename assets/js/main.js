/* Unique Angle — shared behaviour: reveals, reel, map facade, form.
   All progressive enhancement. Content works with JS disabled. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Scroll reveals (staggered) --- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
          setTimeout(function () { el.classList.add('in'); }, delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* --- Click-to-play reel (swap poster for video) --- */
  document.querySelectorAll('[data-reel]').forEach(function (frame) {
    var btn = frame.querySelector('.reel__play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var src = frame.getAttribute('data-reel');
      var v = document.createElement('video');
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('preload', 'auto');
      v.style.width = '100%'; v.style.height = '100%'; v.style.objectFit = 'cover';
      frame.innerHTML = '';
      frame.appendChild(v);
      track('video_play', { reel: src });
    });
  });

  /* --- Lazy Google map facade (load iframe only on interaction) --- */
  document.querySelectorAll('[data-map]').forEach(function (fac) {
    var loaded = false;
    function loadMap() {
      if (loaded) return; loaded = true;
      var q = fac.getAttribute('data-map');
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed';
      f.loading = 'lazy'; f.title = 'Map to Unique Angle studio, Anna Nagar';
      f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      fac.innerHTML = '';
      fac.appendChild(f);
      fac.style.cursor = 'default';
      fac.removeAttribute('role'); fac.removeAttribute('tabindex');
    }
    fac.addEventListener('click', loadMap);
    fac.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadMap(); }
    });
  });

  /* --- Enquiry form: validation + async submit --- */
  var form = document.getElementById('enquiry');
  if (form) {
    var success = document.getElementById('enquiry-success');
    var fields = {
      name: { el: form.querySelector('[name="name"]'), msg: 'Please tell us your name.' },
      phone: { el: form.querySelector('[name="phone"]'), msg: 'A valid phone number, so we can call back.' }
    };
    function setError(wrap, on) { wrap.classList.toggle('field--error', on); }
    function validPhone(v) { return (v.replace(/[^0-9]/g, '').length >= 8); }

    function validate() {
      var ok = true, firstBad = null;
      var nWrap = fields.name.el.closest('.field');
      var nameOk = fields.name.el.value.trim().length >= 2;
      setError(nWrap, !nameOk); if (!nameOk) { ok = false; firstBad = firstBad || fields.name.el; }
      var pWrap = fields.phone.el.closest('.field');
      var phoneOk = validPhone(fields.phone.el.value);
      setError(pWrap, !phoneOk); if (!phoneOk) { ok = false; firstBad = firstBad || fields.phone.el; }
      return { ok: ok, firstBad: firstBad };
    }
    // validate on blur
    [fields.name.el, fields.phone.el].forEach(function (el) {
      el.addEventListener('blur', validate);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('[name="company"]').value) return; // honeypot
      var res = validate();
      if (!res.ok) { if (res.firstBad) res.firstBad.focus(); return; }

      var submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Sending…';

      var data = new FormData(form);
      var key = form.getAttribute('data-access-key') || '';
      var endpoint = 'https://api.web3forms.com/submit';

      function showSuccess() {
        form.hidden = true;
        success.style.display = 'block';
        success.setAttribute('tabindex', '-1');
        success.focus();
        track('form_submit', {});
      }

      if (!key || key.indexOf('YOUR_') === 0) {
        // No key configured yet — still confirm to the user (client to wire key before launch).
        setTimeout(showSuccess, 500);
        return;
      }
      data.append('access_key', key);
      fetch(endpoint, { method: 'POST', body: data })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.success) { showSuccess(); }
          else { throw new Error('fail'); }
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = original;
          var pWrap = fields.phone.el.closest('.field');
          var err = pWrap.querySelector('.field__err');
          if (err) err.textContent = 'Could not send — please call or WhatsApp us instead.';
          setError(pWrap, true);
        });
    });
  }

  /* --- lightweight event tracking hook (safe no-op if no analytics) --- */
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
      if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, params || {}));
    } catch (e) {}
  }
  window.__uaTrack = track;

  // wire call / whatsapp taps
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="https://wa.me"]');
    if (!a) return;
    track(a.getAttribute('href').indexOf('wa.me') > -1 ? 'whatsapp_tap' : 'call_tap', {});
  });
})();
