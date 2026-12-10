(() => {
  const examples = document.getElementById('case06-tender-03');
  const dialog = document.querySelector('#secret-06 .r2-image-dialog');
  if (!examples || !dialog || typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector('img');
  const title = dialog.querySelector('#r2-image-dialog-title');
  const viewer = dialog.querySelector('.r2-image-dialog-viewer');
  const scale = dialog.querySelector('[data-image-scale]');

  function setNativeSize(active) {
    scale.setAttribute('aria-pressed', String(active));
    scale.textContent = active ? '全体' : '原寸';
    dialog.classList.toggle('is-native-size', active);
    viewer.scrollTo(0, 0);
  }

  examples.addEventListener('click', (event) => {
    const link = event.target.closest('.r2-case-visual');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const thumbnail = link.querySelector('img');
    title.textContent = link.closest('.r2-case').querySelector('h5').textContent;
    image.alt = thumbnail.alt;
    image.src = link.href;
    setNativeSize(false);
    dialog.showModal();
    event.preventDefault();
  });

  scale.addEventListener('click', () => setNativeSize(scale.getAttribute('aria-pressed') !== 'true'));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => image.removeAttribute('src'));
})();
