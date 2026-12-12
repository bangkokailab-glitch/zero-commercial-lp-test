(() => {
  const figure = document.getElementById('ad-cebu-08');
  const dialog = figure?.querySelector('dialog');
  if (!dialog?.showModal) return;

  const image = dialog.querySelector('[data-cebu-src]');
  const closeForm = dialog.querySelector('form');
  for (const button of figure.querySelectorAll('[data-cebu-open]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      if (!image.hasAttribute('src')) image.src = image.dataset.cebuSrc;
      dialog.showModal();
      dialog.scrollTop = 0;
      closeForm.querySelector('button').focus({preventScroll:true});
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
