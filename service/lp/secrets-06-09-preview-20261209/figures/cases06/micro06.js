(() => {
  const figure = document.getElementById('case06-tender-02');
  const control = figure.querySelector('.micro06-switch');
  const options = Array.from(control.querySelectorAll('button'));
  const panels = Array.from(figure.querySelectorAll('.micro06-panel'));

  function show(requested, updateAddress) {
    const active = options.some(button => button.dataset.ctaDesign === requested) ? requested : 'a';
    panels.forEach(panel => {panel.hidden = panel.dataset.ctaPanel !== active;});
    options.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.ctaDesign === active)));
    if (updateAddress) {
      const url = new URL(location.href);
      url.searchParams.set('micro', active);
      history.replaceState(history.state, '', url);
    }
  }

  show(new URL(location.href).searchParams.get('micro'), false);
  control.hidden = false;
  options.forEach(button => button.addEventListener('click', () => show(button.dataset.ctaDesign, true)));
})();
