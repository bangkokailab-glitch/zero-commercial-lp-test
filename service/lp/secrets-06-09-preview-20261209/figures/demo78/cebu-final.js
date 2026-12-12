(() => {
  const figure = document.getElementById('ad-cebu-08');
  const dialog = figure?.querySelector('dialog');
  if (!dialog?.showModal) return;

  const image = dialog.querySelector('[data-cebu-src]');
  const closeButton = dialog.querySelector('form button');
  for (const link of figure.querySelectorAll('[data-cebu-open]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!image.hasAttribute('src')) image.src = image.dataset.cebuSrc;
      dialog.showModal();
      closeButton.focus({preventScroll:true});
      dialog.scrollTop = link.hasAttribute('data-cebu-request') ? dialog.scrollHeight : 0;
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
