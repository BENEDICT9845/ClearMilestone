/* ClearMilestone shared helpers: language switch (German and English) and small DOM utilities.
   Loaded in <head> without defer so the language is set before the page paints. No tracking, no network calls. */
(function () {
  'use strict';
  var KEY = 'cm-lang';

  function detect() {
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'de' || fromUrl === 'en') return fromUrl;
    try {
      var stored = window.localStorage.getItem(KEY);
      if (stored === 'de' || stored === 'en') return stored;
    } catch (e) { /* storage can be unavailable */ }
    return /^de\b/i.test(navigator.language || 'de') ? 'de' : 'en';
  }

  var lang = detect();
  document.documentElement.lang = lang;

  var ATTRS = ['placeholder', 'aria-label', 'title', 'content'];
  function swap(el, name, read, write) {
    var en = el.getAttribute('data-en' + (name ? '-' + name : ''));
    var deKey = 'data-de' + (name ? '-' + name : '');
    if (!el.hasAttribute(deKey)) el.setAttribute(deKey, read());
    write(lang === 'en' ? en : el.getAttribute(deKey));
  }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach(function (el) {
      swap(el, '', function () { return el.textContent; }, function (v) { el.textContent = v; });
    });
    ATTRS.forEach(function (name) {
      document.querySelectorAll('[data-en-' + name + ']').forEach(function (el) {
        swap(el, name, function () { return el.getAttribute(name) || ''; }, function (v) { el.setAttribute(name, v); });
      });
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === lang));
    });
  }

  function setLang(next) {
    if (next !== 'de' && next !== 'en' || next === lang) return;
    lang = next;
    try { window.localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    apply();
    document.dispatchEvent(new CustomEvent('cm:lang'));
  }

  /* t('Deutsch', 'English') or t({ de: ..., en: ... }) */
  function t(de, en) {
    if (de && typeof de === 'object') return lang === 'en' ? de.en : de.de;
    return lang === 'en' && en !== undefined ? en : de;
  }

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') el.className = value;
        else if (key === 'text') el.textContent = value;
        else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? '' : value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (k) { append(el, k); });
    else el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function num(n) { return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'de-DE').format(n); }
  function eur(n) { return lang === 'en' ? '€' + num(Math.round(n)) : num(Math.round(n)) + ' €'; }
  function pct(n) { return lang === 'en' ? num(n) + '%' : num(n) + ' %'; }

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Animate a number in an element. format(value) returns the text. */
  function tween(el, to, format, ms) {
    var from = Number(el.getAttribute('data-value') || 0);
    el.setAttribute('data-value', String(to));
    if (reducedMotion || from === to) { el.textContent = format(to); return; }
    var start = null, duration = ms || 600;
    function frame(now) {
      if (start === null) start = now;
      var k = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = format(from + (to - from) * eased);
      if (k < 1 && Number(el.getAttribute('data-value')) === to) window.requestAnimationFrame(frame);
      else if (k >= 1) el.textContent = format(to);
    }
    window.requestAnimationFrame(frame);
  }

  /* Run fn once when el scrolls into view. */
  function onVisible(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) { observer.disconnect(); fn(); }
    }, { threshold: 0.35 });
    observer.observe(el);
  }

  window.CM = {
    t: t, h: h, clear: clear, num: num, eur: eur, pct: pct, tween: tween, onVisible: onVisible, setLang: setLang,
    reducedMotion: reducedMotion
  };
  Object.defineProperty(window.CM, 'lang', { get: function () { return lang; } });

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    document.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-set-lang]') : null;
      if (button) setLang(button.getAttribute('data-set-lang'));
    });
  });
})();
