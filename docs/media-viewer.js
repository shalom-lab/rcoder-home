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
  for (const link of document.querySelectorAll('.hero-video, .product-media, .workspace-image')) {
    const title = link.closest('article')?.querySelector('h2')?.textContent.trim() || 'Rcoder Web';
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
        media.width = 1280;
        media.height = 720;
        media.playsInline = true;
        const cover = link.querySelector('img');
        if (cover) media.poster = cover.src;
        media.setAttribute('aria-label', label);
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
