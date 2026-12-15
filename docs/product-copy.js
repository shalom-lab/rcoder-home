(() => {
  const button = document.querySelector('#copy-plugin-prompt');
  const prompt = document.querySelector('#plugin-install-prompt');
  const toast = document.querySelector('#plugin-copy-toast');
  const success = document.querySelector('#plugin-copy-success');
  const error = document.querySelector('#plugin-copy-error');
  if (!button || !prompt || !toast || !success || !error) return;

  const setup = document.querySelector('#plugin-setup');
  const toggle = document.querySelector('.setup-toggle');
  function showSetup(open) {
    setup.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  showSetup(false);
  toggle.hidden = false;
  toggle.addEventListener('click', () => showSetup(setup.hidden));

  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    toast.textContent = '';
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      toast.textContent = success.textContent;
      toast.dataset.tone = 'success';
    } catch {
      showSetup(true);
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      prompt.scrollIntoView({ block: 'nearest' });
      toast.textContent = error.textContent;
      toast.dataset.tone = 'error';
    }
    timer = setTimeout(() => { toast.textContent = ''; }, 4000);
  });
})();

(() => {
  const dialog = document.querySelector('.product-viewer');
  if (!dialog?.showModal) return;
  const frame = dialog.querySelector('div');
  const close = () => dialog.close();
  dialog.querySelector('button').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    const video = frame.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    frame.replaceChildren();
  });
  for (const link of document.querySelectorAll('.product-media, .workspace-image')) {
    const title = link.closest('article').querySelector('h2').textContent.trim();
    const label = title + ' · ' + link.textContent.trim();
    link.setAttribute('aria-label', label);
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const isVideo = link.type === 'video/mp4';
      const media = document.createElement(isVideo ? 'video' : 'img');
      dialog.setAttribute('aria-label', label);
      if (isVideo) {
        media.controls = true;
        media.playsInline = true;
        media.poster = link.querySelector('img').src;
        media.setAttribute('aria-label', title);
        const track = document.createElement('track');
        const chinese = link.pathname.endsWith('-zh.mp4');
        track.kind = 'captions';
        track.srclang = chinese ? 'zh-CN' : 'en';
        track.label = chinese ? '简体中文' : 'English';
        track.src = link.href.replace(/\.mp4$/, '.vtt');
        media.append(track);
      } else {
        media.alt = title;
      }
      media.addEventListener('error', () => {
        const fallback = document.createElement('a');
        fallback.href = link.href;
        fallback.textContent = label + ' ↗';
        media.replaceWith(fallback);
      }, { once: true });
      media.src = link.href;
      frame.replaceChildren(media);
      dialog.showModal();
      if (isVideo) media.play().catch(() => { /* Native controls remain available. */ });
    });
  }
})();
