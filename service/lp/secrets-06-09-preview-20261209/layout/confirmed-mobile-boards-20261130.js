/* Fit each approved mobile closing paragraph into at most two lines.
   No copy edits, clipping or horizontal text transforms are used. */
(() => {
  'use strict';
  const boards = [...document.querySelectorAll('#secret .secrets-closing--text')];
  if (!boards.length) return;
  const mobile = matchMedia('(max-width:768px)');
  let frame = 0;

  function fits(paragraph) {
    const style = getComputedStyle(paragraph);
    return paragraph.getBoundingClientRect().height <= parseFloat(style.lineHeight) * 2 + 0.5 &&
      paragraph.scrollWidth <= paragraph.clientWidth + 1;
  }

  function fit() {
    frame = 0;
    for (const board of boards) {
      for (const paragraph of board.querySelectorAll(':scope > p')) {
        if (!mobile.matches) {
          paragraph.style.removeProperty('--closing-mobile-size');
          continue;
        }
        if (!paragraph.getClientRects().length || !paragraph.clientWidth) continue;
        paragraph.style.setProperty('--closing-mobile-size', '20px');
        if (fits(paragraph)) continue;
        // The longest current copy fits above 14px at 320px. Keep the lower
        // bound available for narrower screens and font-metric differences.
        let low = 10, high = 20;
        for (let i = 0; i < 8; i++) {
          const size = (low + high) / 2;
          paragraph.style.setProperty('--closing-mobile-size', `${size}px`);
          if (fits(paragraph)) low = size;
          else high = size;
        }
        paragraph.style.setProperty('--closing-mobile-size', `${Math.floor(low * 100) / 100}px`);
      }
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(fit);
  }
  schedule();
  document.addEventListener('DOMContentLoaded', schedule, {once:true});
  document.fonts?.ready.then(schedule);
  document.fonts?.addEventListener('loadingdone', schedule);
  mobile.addEventListener('change', schedule);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    boards.forEach(board => observer.observe(board));
  } else {
    addEventListener('resize', schedule, {passive:true});
    document.querySelectorAll('#secret .secrets-toggle').forEach(button => button.addEventListener('click', schedule));
  }
})();
