for (const group of document.querySelectorAll('.ref-options')) {
  const choices = Array.from(group.querySelectorAll('.ref-tabs button'));
  function select(choice) {
    for (const button of choices) {
      const selected = button === choice;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
  }
  const mobileLayout = group.closest('#mobile-layout-07');
  if (mobileLayout) {
    const value = new URL(location.href).searchParams.get('mobile');
    const initial = ['a', 'b', 'c'].indexOf(value);
    if (initial >= 0) select(choices[initial]);
  }
  for (const [index, button] of choices.entries()) {
    button.addEventListener('click', () => {
      select(button);
      if (mobileLayout) {
        const url = new URL(location.href);
        url.searchParams.set('mobile', ['a', 'b', 'c'][index]);
        history.replaceState(history.state, '', url);
      }
    });
  }
}