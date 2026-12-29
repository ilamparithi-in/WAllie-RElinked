(function () {
  const RTL_PREFIXES = ['ar', 'dv', 'fa', 'he', 'iw', 'ku', 'ps', 'sd', 'ug', 'ur', 'yi'];

  function extT(key, substitutions, fallback) {
    try {
      if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getMessage === 'function') {
        const msg = chrome.i18n.getMessage(key, substitutions);
        if (msg) return msg;
      }
    } catch {}
    return fallback !== undefined ? fallback : key;
  }

  function applyDocumentI18n() {
    try {
      if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') {
        const uiLang = chrome.i18n.getUILanguage();
        if (uiLang) {
          document.documentElement.lang = uiLang;
          const base = uiLang.toLowerCase().split(/[-_]/)[0];
          document.documentElement.dir = RTL_PREFIXES.includes(base) ? 'rtl' : 'ltr';
        }
      }
    } catch {}

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = extT(key, undefined, el.textContent);
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = extT(key, undefined, el.innerHTML);
      if (val) el.innerHTML = val;
    });
  }

  window.extI18n = { t: extT, apply: applyDocumentI18n };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDocumentI18n, { once: true });
  } else {
    applyDocumentI18n();
  }
})();
