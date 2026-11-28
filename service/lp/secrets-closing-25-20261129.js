/* Match Secret 1 type size; fit only overflowing desktop closing copy.
   Reveal timing/observers remain owned by the existing content-reveal runtime. */
(() => {
  'use strict';
  const selector = '#secret :is(#secret-02,#secret-03,#secret-04,#secret-05) .secrets-closing--text';
  const boards = [...document.querySelectorAll(selector)];
  if (!boards.length) return;
  const desktop = matchMedia('(min-width:769px)');
  let frame = 0;
  function fit() {
    frame = 0;
    for (const board of boards) {
      board.classList.add('is-closing-fit-ready');
      for (const paragraph of board.querySelectorAll(':scope > p')) {
        paragraph.style.removeProperty('--closing-measured-font');
        if (!desktop.matches || !paragraph.getClientRects().length) continue;
        const available = paragraph.getBoundingClientRect().width;
        if (!available) continue;
        const copy = paragraph.querySelector('.zero-content-wipe__copy') || paragraph;
        const range = document.createRange();
        range.selectNodeContents(copy);
        const width = range.getBoundingClientRect().width;
        if (width <= available) continue;
        const base = parseFloat(getComputedStyle(paragraph).fontSize);
        // Preserve a small rounding allowance without scaling or editing copy.
        const size = Math.floor(base * (available - 2) / width * 100) / 100;
        paragraph.style.setProperty('--closing-measured-font', `${size}px`);
      }
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(fit);
  }
  fit();
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(schedule);
    boards.forEach(board => resize.observe(board));
  } else {
    addEventListener('resize', schedule, {passive:true});
  }
  document.fonts?.ready.then(schedule);
  document.fonts?.addEventListener('loadingdone', schedule);
  desktop.addEventListener('change', schedule);
})();
