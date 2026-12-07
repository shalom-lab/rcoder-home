(() => {
  // Use plain links even without JavaScript. With it, keep shared section IDs
  // across both localized pages; don't carry an unknown or private fragment.
  const language = document.getElementById('switch-language');
  if (!language) return;
  const sections = new Set(['#top', '#main', '#workflow', '#demo', '#faq', '#agent-preview', '#capabilities', '#models', '#footer']);
  function syncLanguageLink() {
    const section = sections.has(window.location.hash) ? window.location.hash : '';
    language.href = language.dataset.baseHref + section;
  }
  syncLanguageLink();
  for (const event of ['hashchange', 'pageshow']) window.addEventListener(event, syncLanguageLink);
})();
