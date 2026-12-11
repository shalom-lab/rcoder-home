(() => {
  const button = document.querySelector('#copy-plugin-prompt');
  const prompt = document.querySelector('#plugin-install-prompt');
  const toast = document.querySelector('#plugin-copy-toast');
  const success = document.querySelector('#plugin-copy-success');
  const error = document.querySelector('#plugin-copy-error');
  if (!button || !prompt || !toast || !success || !error) return;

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
      toast.textContent = error.textContent;
      toast.dataset.tone = 'error';
    }
    timer = setTimeout(() => { toast.textContent = ''; }, 4000);
  });
})();
