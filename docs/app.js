(() => {
  const gallery = document.getElementById('gallery');
  const choices = [...gallery.querySelectorAll('.gallery-picker a')];
  const figures = choices.map(link => document.getElementById(link.getAttribute('aria-controls')));
  const viewer = gallery.querySelector('dialog');
  const expand = gallery.querySelector('.gallery-expand');
  const canvas = viewer.querySelector('.viewer-canvas');
  const zoom = canvas.querySelector('button');
  const size = viewer.querySelector('[data-zoom]');
  let index = 0;

  function setZoom(full, x = .5, y = .5) {
    zoom.setAttribute('aria-pressed', String(full));
    size.setAttribute('aria-pressed', String(full));
    size.textContent = full ? size.dataset.fit : '1:1';
    canvas.scrollTo(full ? x * zoom.offsetWidth - canvas.clientWidth / 2 : 0,
                    full ? y * zoom.offsetHeight - canvas.clientHeight / 2 : 0);
  }

  function select(i) {
    index = (i + figures.length) % figures.length;
    figures.forEach((figure, n) => {
      figure.hidden = n !== index;
      if (n === index) choices[n].setAttribute('aria-current', 'true');
      else choices[n].removeAttribute('aria-current');
    });
    if (viewer.open) renderViewer();
  }

  function renderViewer() {
    const image = figures[index].querySelector('img').cloneNode();
    image.loading = 'eager';
    zoom.replaceChildren(image);
    setZoom(false);
    viewer.querySelector('.viewer-tools span').textContent =
      (index + 1) + ' / ' + figures.length + '  ·  ' + figures[index].querySelector('code').textContent;
  }
  function openViewer() {
    viewer.showModal();
    renderViewer();
  }
  choices.forEach((link, i) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(i);
    });
  });
  if (!viewer.showModal) return;
  expand.hidden = false;
  expand.addEventListener('click', openViewer);
  gallery.querySelectorAll('.shot-link').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      openViewer();
    });
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-prev]').addEventListener('click', () => select(index - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => select(index + 1));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (zoom.getAttribute('aria-pressed') === 'true') return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      select(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('close', () => {
    zoom.replaceChildren();
    if (document.activeElement === document.body) expand.focus({ preventScroll: true });
  });
  size.addEventListener('click', () => setZoom(size.getAttribute('aria-pressed') !== 'true'));
  zoom.addEventListener('click', event => {
    const full = zoom.getAttribute('aria-pressed') === 'true';
    const rect = zoom.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
    setZoom(!full, x, y);
  });
})();
