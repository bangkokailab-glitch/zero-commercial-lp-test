(() => {
  const chapter = document.getElementById('secret-06');
  const control = chapter && chapter.querySelector('.case06-control');
  if (!control) return;
  const buttons = Array.from(control.querySelectorAll('button[data-case]'));

  function selectCase(selected, updateAddress = false) {
    const current = selected === 'megacure' ? 'megacure' : 'tender';
    chapter.dataset.case = current;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.case === current));
    }
    if (updateAddress) {
      const url = new URL(location.href);
      url.searchParams.set('case', current);
      history.replaceState(history.state, '', url);
    }
  }

  selectCase(new URL(location.href).searchParams.get('case'));
  control.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => selectCase(button.dataset.case, true));
  }
})();
