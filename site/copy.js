for (const button of document.querySelectorAll('.command button')) {
  const code = button.parentElement.querySelector('code');
  const label = button.getAttribute('aria-label');
  let timer;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      button.textContent = 'Copied';
      button.setAttribute('aria-label', 'Command copied');
    } catch {
      window.getSelection()?.selectAllChildren(code);
      button.textContent = 'Selected';
      button.setAttribute('aria-label', 'Command selected. Copy it manually.');
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = 'Copy';
      button.setAttribute('aria-label', label);
    }, 2200);
  });
}
