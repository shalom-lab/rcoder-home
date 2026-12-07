(() => {
  const preferenceKey = 'rcoder-home:selected-language:v1';
  const key = tag => String(tag || '').trim().toLowerCase().replaceAll('_', '-');
  const stores = ['localStorage', 'sessionStorage'];

  function remembered(options) {
    for (const kind of stores) {
      try {
        const chosen = key(window[kind].getItem(preferenceKey));
        if (options.has(chosen)) return chosen;
      } catch { /* Storage is optional. */ }
    }
    return '';
  }

  function remember(chosen) {
    for (const kind of stores) {
      try {
        window[kind].setItem(preferenceKey, chosen);
        return true;
      } catch { /* Try session storage when persistent storage is blocked. */ }
    }
    return false;
  }

  function browserLocale(options) {
    const preferred = [...(navigator.languages || []), navigator.language];
    for (const tag of preferred) {
      const code = key(tag);
      if (!code) continue;
      if (options.has(code)) return code;
      const parts = code.split('-');
      if (parts[0] === 'zh') {
        if (parts.includes('hant')) return 'zh-hant';
        if (parts.includes('hans')) return 'zh-cn';
        return ['tw', 'hk', 'mo'].includes(parts[1]) ? 'zh-hant' : 'zh-cn';
      }
      if (options.has(parts[0])) return parts[0];
    }
    return 'en';
  }

  for (const picker of document.querySelectorAll('.locale-picker')) {
    const links = [...picker.querySelectorAll('a[hreflang]')];
    const options = new Map(links.map(a => [key(a.getAttribute('hreflang')), a]));
    const original = new Map(links.map(a => [a, a.getAttribute('href')]));
    const supported = new Set((picker.dataset.localeAnchors || '').split(' ').filter(Boolean));
    const sync = () => {
      const hash = location.hash;
      const keep = supported.has(hash.slice(1)) && document.getElementById(hash.slice(1)) ? hash : '';
      for (const a of links) a.setAttribute('href', original.get(a) + keep);
    };
    sync();
    window.addEventListener('hashchange',sync);
    document.addEventListener('click',e => { if (picker.open && !picker.contains(e.target)) picker.open=false; });
    picker.addEventListener('keydown',e => {
      if (e.key !== 'Escape' || !picker.open) return;
      e.preventDefault();
      picker.open=false;
      picker.querySelector('summary')?.focus();
    });
    for (const a of links) a.addEventListener('click',e => {
      const chosen = key(a.getAttribute('hreflang'));
      const saved = remember(chosen);
      if (!saved && chosen === 'zh-cn' && a.getAttribute('aria-current') !== 'true') {
        const target = new URL(a.getAttribute('href'), location.href);
        target.searchParams.set('lang', 'zh-CN');
        a.setAttribute('href', target.href);
      }
      if (a.getAttribute('aria-current') === 'true') {
        e.preventDefault(); picker.open=false; picker.querySelector('summary')?.focus();
      }
    });

    // The Chinese root is the neutral entry page. Leave every explicit language
    // URL, case URL, deep link and static-host fallback alone.
    if (!supported.has('agent-preview') || key(document.documentElement.lang) !== 'zh-cn' || location.hash) continue;
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    if (!canonical) continue;
    const rootPath = new URL(canonical, location.href).pathname;
    if (location.pathname !== rootPath && location.pathname !== rootPath + 'index.html') continue;
    if (key(new URL(location.href).searchParams.get('lang')) === 'zh-cn') continue;
    const chosen = remembered(options) || browserLocale(options);
    const link = options.get(chosen);
    if (!link || chosen === 'zh-cn') continue;
    const target = new URL(original.get(link), location.href);
    if (target.origin !== location.origin || target.pathname === location.pathname) continue;
    target.search = location.search;
    location.replace(target.href);
    return;
  }
})();
