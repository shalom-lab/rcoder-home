(() => {
  for (const picker of document.querySelectorAll('.locale-picker')) {
    const links = [...picker.querySelectorAll('a[hreflang]')];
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
      picker.open=false;
      picker.querySelector('summary')?.focus();
    });
    for (const a of links) a.addEventListener('click',e => {
      if (a.getAttribute('aria-current') === 'true') { e.preventDefault(); picker.open=false; picker.querySelector('summary')?.focus(); }
    });
  }
})();
