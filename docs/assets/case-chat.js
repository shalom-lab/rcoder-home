const directory = document.querySelector('.case-directory');
if (directory) {
  const toggle = directory.querySelector('button');
  const list = directory.querySelector('ol');
  const current = list.querySelector('[aria-current="page"]');
  const narrow = matchMedia('(max-width: 900px)');

  function showList(open) {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    // Adjust only the list so links to results and downloads keep their position.
    if (open && current) {
      const row = current.parentElement;
      if (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
      }
    }
  }
  function setLayout() {
    toggle.hidden = !narrow.matches;
    showList(!narrow.matches);
  }
  toggle.addEventListener('click', () => showList(list.hidden));
  directory.addEventListener('keydown', event => {
    if (event.key === 'Escape' && narrow.matches && !list.hidden) {
      showList(false);
      toggle.focus();
    }
  });
  narrow.addEventListener?.('change', setLayout);
  setLayout();
}

for (const copy of document.querySelectorAll('[data-case-copy]')) {
  const turn = copy.closest('.case-chat-turn');
  const promptText = turn?.querySelector('.case-chat-prompt p');
  const status = turn?.querySelector('[data-case-copy-status]');
  if (!promptText || !status) continue;
  const label = copy.getAttribute('aria-label');
  let reset;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(promptText.textContent.trim());
      copy.dataset.copied = 'true';
      copy.title = copy.dataset.success;
      status.textContent = copy.dataset.success;
      reset = setTimeout(() => { delete copy.dataset.copied; copy.title = label; status.textContent = ''; }, 1600);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(promptText);
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = copy.dataset.failure;
    }
  });
}

const links = [...document.querySelectorAll('a[data-file-preview]')];
if (links.length && typeof HTMLDialogElement === 'function') {
  const zh = document.documentElement.lang.startsWith('zh');
  const strings = document.documentElement.dataset;
  const dialog = document.createElement('dialog');
  dialog.className = 'case-preview';
  dialog.setAttribute('aria-labelledby','case-preview-title');
  const head = document.createElement('div');
  head.className = 'case-preview-head';
  const title = document.createElement('h2');
  title.id = 'case-preview-title';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'case-preview-close';
  close.textContent = '×';
  close.setAttribute('aria-label',strings.previewClose || (zh ? '关闭预览' : 'Close preview'));
  close.addEventListener('click',() => dialog.close());
  head.append(title, close);
  const body = document.createElement('div');
  body.className = 'case-preview-body';
  dialog.append(head, body);
  document.body.append(dialog);
  let active, task;
  dialog.addEventListener('close',() => { task?.abort(); body.replaceChildren(); active?.focus(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  const put = (tag, message) => {
    const item = document.createElement(tag);
    item.textContent = message;
    body.replaceChildren(item);
    return item;
  };
  function csvTable(source) {
    let row=[], rows=[], value='', quoted=false;
    for (let i=0; i<source.length; i++) {
      const c=source[i];
      if (c==='"') {
        if (quoted && source[i+1]==='"') { value+='"'; i++; }
        else quoted=!quoted;
      } else if (!quoted && (c===',' || c==='\n' || c==='\r')) {
        row.push(value); value='';
        if (c!==',') { rows.push(row); row=[]; if(c==='\r'&&source[i+1]==='\n') i++; }
      } else { value+=c; }
    }
    if (row.length || value) { row.push(value); rows.push(row); }
    if (!rows.length) { put('p',strings.previewEmpty || (zh?'空文件':'Empty file')); return; }
    const table=document.createElement('table'), header=table.createTHead().insertRow(), records=table.createTBody();
    for (const label of rows.shift()) { const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th); }
    for (const row of rows) { const tr=records.insertRow();for(const value of row) tr.insertCell().textContent=value; }
    body.replaceChildren(table);
  }
  for (const link of links) link.addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !['http:','https:'].includes(url.protocol)) return;
    e.preventDefault();
    active = link;
    task?.abort();
    const controller = new AbortController();
    task = controller;
    title.textContent = link.querySelector('.case-file-name')?.textContent.trim() || url.pathname.split('/').at(-1);
    body.replaceChildren();
    if (!dialog.open) dialog.showModal();
    close.focus();
    const kind=link.dataset.filePreview;
    if (kind==='svg') {
      const img=document.createElement('img');
      img.alt=title.textContent;
      img.src=url.href;
      img.addEventListener('error', () => { if (!controller.signal.aborted) put('p',strings.previewChartError || (zh?'无法加载图表。':'The chart could not load.')); });
      body.append(img);
      return;
    }
    if (kind==='html') {
      const frame=document.createElement('iframe');
      frame.title=title.textContent;
      frame.setAttribute('sandbox','');
      frame.src=url.href;
      body.append(frame);
      return;
    }
    put('p',strings.previewOpening || (zh?'正在打开…':'Opening…')).setAttribute('role','status');
    try {
      const response=await fetch(url,{signal:controller.signal});
      if (!response.ok) throw new Error('Preview unavailable');
      const source=(await response.text()).replace(/^\uFEFF/,'');
      if (controller.signal.aborted) return;
      if (kind==='csv') csvTable(source);
      else put('pre',source);
    } catch {
      if (!controller.signal.aborted) put('p',strings.previewError || (zh?'预览没能打开，请关闭后重试。':'The preview could not open. Close it and try again.'));
    }
  });
}
