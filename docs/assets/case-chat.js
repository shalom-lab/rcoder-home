const copy = document.querySelector('[data-case-copy]');
const promptText = document.querySelector('#case-prompt');
const status = document.querySelector('[data-case-copy-status]');

if (copy && promptText && status) {
  const label = copy.textContent.trim();
  let reset;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(promptText.textContent.trim());
      copy.textContent = status.textContent = copy.dataset.success;
      reset = setTimeout(() => { copy.textContent = label; status.textContent = ''; }, 1600);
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
