/**
 * WAllie - RElinked: Popup Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  const t = (key, subs, fallback) =>
    window.extI18n?.t ? window.extI18n.t(key, subs, fallback) : (fallback ?? key);

  const formatCacheCount = (count) => {
    const key = count === 1 ? 'cacheCount_one' : 'cacheCount_other';
    return t(key, [String(count)], `${count} ${count === 1 ? 'item' : 'items'} in memory`);
  };

  const toggle = document.getElementById('toggle-enabled');
  const statusBadge = document.getElementById('status-badge');
  const cacheCountEl = document.getElementById('cache-count');
  const clearBtn = document.getElementById('clear-cache-btn');

  if (cacheCountEl) {
    cacheCountEl.textContent = formatCacheCount(0);
  }

  function updateStatusUI(enabled) {
    if (statusBadge) {
      statusBadge.textContent = enabled
        ? t('statusActive', undefined, 'Active')
        : t('statusDisabled', undefined, 'Disabled');
      statusBadge.className = `badge ${enabled ? 'badge-active' : 'badge-disabled'}`;
    }
    if (toggle) toggle.checked = enabled;
  }

  chrome.storage?.local?.get?.(['enabled'], (res) => {
    updateStatusUI(res?.enabled !== false);
  });

  chrome.runtime?.sendMessage?.({ type: 'GET_CACHE_COUNT' }, (res) => {
    if (cacheCountEl && res && typeof res.count === 'number') {
      cacheCountEl.textContent = formatCacheCount(res.count);
    }
  });

  toggle?.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage?.local?.set?.({ enabled: isEnabled });
    updateStatusUI(isEnabled);
  });

  clearBtn?.addEventListener('click', () => {
    if (clearBtn.disabled) return;
    clearBtn.disabled = true;
    const originalText = clearBtn.innerHTML;
    clearBtn.innerHTML = `<span>${t('clearing', undefined, 'Clearing...')}</span>`;

    chrome.runtime?.sendMessage?.({ type: 'CLEAR_CACHE' }, () => {
      if (cacheCountEl) cacheCountEl.textContent = formatCacheCount(0);
      clearBtn.innerHTML = `<span>${t('cleared', undefined, 'Cleared!')}</span>`;
      setTimeout(() => {
        clearBtn.innerHTML = originalText;
        clearBtn.disabled = false;
      }, 1500);
    });
  });
});
