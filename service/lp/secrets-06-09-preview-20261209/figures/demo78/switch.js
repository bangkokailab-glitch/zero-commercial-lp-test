(() => {
  for (const demo of document.querySelectorAll('[data-layout-demo]')) {
    const switcher = demo.querySelector('[data-layout-controls]');
    const buttons = Array.from(switcher.querySelectorAll('button'));
    const layouts = Array.from(demo.querySelectorAll('[data-layout-panel]'));
    const key = demo.dataset.layoutDemo;

    function select(requested, updateAddress) {
      const id = buttons.some(button => button.dataset.layoutChoice === requested) ? requested : 'a';
      for (const layout of layouts) layout.hidden = layout.dataset.layoutPanel !== id;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.layoutChoice === id));
      if (updateAddress) {
        const url = new URL(location.href);
        url.searchParams.set(key, id);
        history.replaceState(history.state, '', url);
      }
    }

    select(new URL(location.href).searchParams.get(key), false);
    switcher.hidden = false;
    for (const button of buttons) button.addEventListener('click', () => select(button.dataset.layoutChoice, true));
  }
})();
