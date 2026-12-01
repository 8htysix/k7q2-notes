// ==UserScript==
// @name         GD Gacha - Loader
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Loads the GD Gacha opener from GitHub on each page load so updates apply without waiting for Tampermonkey.
// @match        https://gachagd.com/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_addElement
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/8htysix/k7q2-notes/main/loader.user.js
// @downloadURL  https://raw.githubusercontent.com/8htysix/k7q2-notes/main/loader.user.js
// @sandbox      JavaScript
// ==/UserScript==

/* gachagd.com sends Content-Security-Policy: script-src 'self' (no 'unsafe-inline', no 'unsafe-eval', no blob:).
   A normal <script>textContent</script> injection is blocked, and so is page-world eval/new Function.
   Tampermonkey's GM_addElement creates the element from the extension world and is the supported way
   to inject into the page despite that CSP — the same path that already lets a @grant none opener
   hook window.fetch at document-start. The syntax check (new Function) runs in the loader's own
   world, which is not subject to the page CSP. We never eval inside the page.

   Cached copy (GM_getValue, read synchronously at document-start):
     gdao.opener.source / gdao.opener.version / gdao.opener.checkedAt
   If GitHub is down, the cached opener still runs. */

(function () {
  'use strict';
  const SOURCE_URL = 'https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js';
  const KEY_SRC = 'gdao.opener.source';
  const KEY_VER = 'gdao.opener.version';
  const KEY_CHECKED = 'gdao.opener.checkedAt';

  function log() { try { console.log.apply(console, ['[GD Loader]'].concat([].slice.call(arguments))); } catch (_) {} }
  function warn() { try { console.warn.apply(console, ['[GD Loader]'].concat([].slice.call(arguments))); } catch (_) {} }

  function parseOpener(code) {
    if (typeof code !== 'string' || code.length < 80) return null;
    if (!/\/\/\s*==UserScript==/.test(code)) return null;
    const m = /\/\/\s*@version\s+(\S+)/i.exec(code);
    if (!m) return null;
    try { new Function(code); } catch (e) { if (e && e.name === 'SyntaxError') return null; /* EvalError = eval blocked in this world; skip check */ }
    return { version: m[1], code: code };
  }

  function gmGet(url) {
    return new Promise(function (resolve, reject) {
      if (typeof GM_xmlhttpRequest !== 'function') return reject(new Error('no GM_xmlhttpRequest'));
      GM_xmlhttpRequest({
        method: 'GET',
        url: url,
        anonymous: true,
        timeout: 20000,
        onload: function (res) {
          if (res.status >= 200 && res.status < 300) resolve(res.responseText);
          else reject(new Error('HTTP ' + res.status));
        },
        onerror: function () { reject(new Error('network')); },
        ontimeout: function () { reject(new Error('timeout')); },
      });
    });
  }

  function pageHookSource(version) {
    return (
      'window.__gdLoadedByLoader = true;\n' +
      'window.__gdOpenerVersion = ' + JSON.stringify(version) + ';\n' +
      'window.__gdLoader = {\n' +
      '  refresh: function () {\n' +
      '    return new Promise(function (resolve) {\n' +
      '      var id = Math.random().toString(36).slice(2);\n' +
      '      var done = function (e) {\n' +
      '        if (!e.detail || e.detail.id !== id) return;\n' +
      '        document.removeEventListener("gd-loader-result", done);\n' +
      '        resolve(e.detail);\n' +
      '      };\n' +
      '      document.addEventListener("gd-loader-result", done);\n' +
      '      document.dispatchEvent(new CustomEvent("gd-loader-refresh", { detail: { id: id } }));\n' +
      '    });\n' +
      '  }\n' +
      '};\n'
    );
  }

  function pageWindow() {
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow) return unsafeWindow; } catch (_) {}
    return window;
  }

  function alreadyRunning() {
    try { return !!pageWindow().__gdOpenerRunning; } catch (_) { return false; }
  }

  function injectOpener(code, version) {
    if (alreadyRunning()) { log('opener already running — not injecting a second copy'); return false; }
    const full = pageHookSource(version) + code;
    const parent = document.documentElement || document.head || document.body;
    if (typeof GM_addElement === 'function') {
      const el = parent ? GM_addElement(parent, 'script', { textContent: full }) : GM_addElement('script', { textContent: full });
      if (!el) { warn('GM_addElement returned null'); return false; }
      log('injected opener v' + version + ' via GM_addElement');
      return true;
    }
    // Fallback for environments without GM_addElement (tests). Blocked by gachagd's CSP in real Chrome.
    if (!parent) { warn('no document to inject into'); return false; }
    const s = document.createElement('script');
    s.textContent = full;
    parent.appendChild(s);
    log('injected opener v' + version + ' via script tag (no GM_addElement)');
    return true;
  }

  function rememberCheck(ts) {
    try { GM_setValue(KEY_CHECKED, ts); } catch (_) {}
    try { pageWindow().__gdLoaderLastCheck = ts; } catch (_) {}
  }

  function currentCache() {
    let src = '', ver = '';
    try { src = GM_getValue(KEY_SRC, '') || ''; ver = GM_getValue(KEY_VER, '') || ''; } catch (_) {}
    const parsed = parseOpener(src);
    if (parsed) return parsed;
    if (ver && src) return null;
    return ver ? { version: ver, code: src } : null;
  }

  function saveCache(code, version) {
    GM_setValue(KEY_SRC, code);
    GM_setValue(KEY_VER, version);
  }

  function backgroundFetch() {
    const url = SOURCE_URL + (SOURCE_URL.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
    return gmGet(url).then(function (text) {
      const parsed = parseOpener(text);
      if (!parsed) return { ok: false, error: 'rejected', version: (currentCache() || {}).version || '', updated: false };
      const now = Date.now();
      rememberCheck(now);
      const prev = currentCache();
      const prevVer = prev ? prev.version : '';
      const changed = !prevVer || prevVer !== parsed.version;
      if (changed) {
        saveCache(parsed.code, parsed.version);
        log('cache ' + (prevVer ? prevVer + ' → ' : '') + parsed.version);
      }
      return { ok: true, version: parsed.version, updated: changed, checkedAt: now, cachedVersion: parsed.version };
    }).catch(function (err) {
      warn('fetch failed', err && err.message || err);
      const prev = currentCache();
      return { ok: false, error: String(err && err.message || err), version: prev ? prev.version : '', updated: false };
    });
  }

  function bindRefresh() {
    document.addEventListener('gd-loader-refresh', function (e) {
      const id = e.detail && e.detail.id;
      backgroundFetch().then(function (r) {
        document.dispatchEvent(new CustomEvent('gd-loader-result', { detail: Object.assign({ id: id }, r) }));
        if (r && r.ok && r.updated) document.dispatchEvent(new CustomEvent('gd-loader-updated', { detail: r }));
      });
    });
  }

  function whenDom(fn) {
    if (document.documentElement) { fn(); return; }
    const kick = function () {
      if (!document.documentElement) return;
      try { obs.disconnect(); } catch (_) {}
      document.removeEventListener('readystatechange', kick);
      fn();
    };
    const obs = new MutationObserver(kick);
    try { obs.observe(document, { childList: true }); } catch (_) {}
    document.addEventListener('readystatechange', kick);
  }

  // ── document-start: run the cached opener as soon as <html> exists, then refresh in the background ──
  whenDom(function () {
    bindRefresh();
    try {
      const checked = GM_getValue(KEY_CHECKED, 0);
      if (checked) pageWindow().__gdLoaderLastCheck = checked;
    } catch (_) {}

    const cached = currentCache();
    const hadCache = !!(cached && cached.code);
    if (hadCache) injectOpener(cached.code, cached.version);

    backgroundFetch().then(function (r) {
      if (!r || !r.ok) return;
      if (!hadCache && r.version && currentCache()) {
        const fresh = currentCache();
        injectOpener(fresh.code, fresh.version);
      } else if (r.updated && hadCache) {
        document.dispatchEvent(new CustomEvent('gd-loader-updated', { detail: r }));
      }
    });
  });
})();
