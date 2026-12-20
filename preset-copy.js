// Keep the preset searchable as plain text even without JS or clipboard access.
document.querySelectorAll('.preset-name').forEach(name => {
  const preset = name.textContent;
  const button = document.createElement('button');
  const notice = document.createElement('span');
  button.type = 'button';
  button.className = 'copy-preset';
  button.textContent = 'Copy name';
  button.setAttribute('aria-label', 'Copy name of ' + preset);
  notice.setAttribute('role', 'status');
  notice.className = 'copy-notice';
  name.after(button, notice);
  button.addEventListener('click', async () => {
    document.querySelectorAll('.preset-tools .copy-notice').forEach(el => { el.textContent = ''; });
    try {
      await navigator.clipboard.writeText(preset);
      notice.textContent = ' Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(name);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = ' Use Copy on the selected name';
    }
  });
});
