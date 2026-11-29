/* Keep the approved LP artwork continuous; the editorial notes occupy their own column. */
(() => {
  const start = () => {
    const story = document.querySelector('#secret-04 .megacure-story--approved');
    if (!story || story.dataset.continuousReady) return;
    const rows = Array.from(story.querySelectorAll(':scope > .story-each'));
    if (!rows.length) return;
    story.dataset.continuousReady = 'true';
    story.classList.add('story-continuous');
    const strip = document.createElement('div');
    strip.className = 'story-continuous-artwork';
    const notes = document.createElement('div');
    notes.className = 'story-continuous-notes';
    const pieces = [];
    for (const row of rows) {
      const step = row.dataset.storyStep;
      const figure = row.querySelector(':scope > .story-creative');
      const header = row.querySelector(':scope > .story-part-heading');
      const note = row.querySelector('.story-note');
      if (!figure || !header || !note) continue;
      figure.id = `secret04-lp-part-${step}`;
      row.id = `secret04-story-note-${step}`;
      const caption = figure.querySelector('.story-figure-caption');
      if (caption) {
        const p = document.createElement('p');
        p.className = caption.className;
        p.innerHTML = caption.innerHTML;
        note.append(p);
        caption.remove();
      }
      // The same heading also provides a return path to its artwork on a phone.
      const heading = header.querySelector('.story-note-heading');
      if (heading) {
        const back = document.createElement('a');
        back.href = `#${figure.id}`;
        back.className = 'story-artwork-return';
        while (heading.firstChild) back.append(heading.firstChild);
        heading.append(back);
      }
      const details = Array.from(note.querySelectorAll('.story-note-detail'));
      const markers = Array.from(figure.querySelectorAll('.story-point-marker'));
      markers.forEach((marker, index) => {
        const detail = details[index];
        if (!detail) return;
        detail.id = `secret04-note-${step}-${index + 1}`;
        const link = document.createElement('a');
        link.className = marker.className;
        link.setAttribute('style', marker.getAttribute('style') || '');
        link.href = `#${detail.id}`;
        link.textContent = marker.textContent;
        link.dataset.pointOrigin = parseFloat(marker.style.getPropertyValue('--point-y'));
        link.setAttribute('aria-label', `${heading?.textContent || ''} ${detail.querySelector('dt')?.textContent || ''}`);
        marker.replaceWith(link);
      });
      strip.append(figure);
      notes.append(row);
      pieces.push({figure, row, details, markers: Array.from(figure.querySelectorAll('.story-point-marker'))});
    }
    story.append(strip, notes);
    // The legacy page binds smooth scrolling directly to every anchor. Handle these
    // figure-local links before that handler so the fixed header cannot cover the note.
    story.addEventListener('click', event => {
      if (story.classList.contains('story-mobile-reader')) return;
      const link = event.target.closest('a.story-point-marker,a.story-artwork-return');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      history.pushState(null, '', link.hash);
      window.scrollTo({top: target.getBoundingClientRect().top + window.scrollY - 100,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }, true);
    let pending = false;
    const layout = () => {
      pending = false;
      if (matchMedia('(max-width: 768px)').matches) {
        notes.style.removeProperty('height');
        pieces.forEach(({row, details, markers}) => {
          row.style.removeProperty('top');row.style.removeProperty('min-height');
          details.forEach(detail => detail.style.removeProperty('margin-top'));
          markers.forEach(marker => marker.style.setProperty('--point-y', `${marker.dataset.pointOrigin}%`));
        });
        return;
      }
      const stripBounds = strip.getBoundingClientRect();
      if (!stripBounds.width || !stripBounds.height) return;
      const top = stripBounds.top;
      let bottom = 0;
      pieces.forEach(({figure, row, details, markers}) => {
        row.style.minHeight = '0';
        details.forEach(detail => detail.style.removeProperty('margin-top'));
        const bounds = figure.getBoundingClientRect();
        const y = Math.max(bounds.top - top, bottom);
        row.style.top = `${Math.round(y * 100) / 100}px`;
        // Fit each explanation alongside its subject, reserving enough room for
        // the remaining copy and the next part. Never stretch text with space-evenly.
        const rowTop = row.getBoundingClientRect().top;
        const sizes = details.map(detail => detail.getBoundingClientRect().height);
        const firstTop = details[0].getBoundingClientRect().top - rowTop;
        const tail = row.getBoundingClientRect().bottom - details.at(-1).getBoundingClientRect().bottom;
        const available = Math.max(row.getBoundingClientRect().height, bounds.bottom - rowTop - 28);
        let nextTop = firstTop;
        details.forEach((detail, index) => {
          const origin = Number(markers[index].dataset.pointOrigin);
          const intended = bounds.top - rowTop + bounds.height * origin / 100 - 14;
          const remaining = sizes.slice(index).reduce((sum, height) => sum + height, 0) + 24 * (sizes.length - index - 1);
          const desired = Math.max(nextTop, Math.min(intended, available - tail - remaining));
          const natural = detail.getBoundingClientRect().top - rowTop;
          const gap = index ? 24 : 0;
          detail.style.marginTop = `${Math.max(gap, gap + desired - natural)}px`;
          const actual = detail.getBoundingClientRect().top - rowTop;
          const aligned = (rowTop + actual + 14 - bounds.top) / bounds.height * 100;
          // Small shifts are allowed within the same visual subject; do not move
          // a label into an unrelated part of the LP just to force alignment.
          markers[index].style.setProperty('--point-y', `${Math.max(origin - 6, Math.min(origin + 6, aligned))}%`);
          nextTop = actual + sizes[index] + 24;
        });
        bottom = y + row.getBoundingClientRect().height + 28;
      });
      notes.style.height = `${Math.ceil(Math.max(0, bottom - 28))}px`;
    };
    const schedule = () => {if (!pending) {pending = true; requestAnimationFrame(layout);}};
    const observer = new ResizeObserver(schedule);
    observer.observe(strip);
    pieces.forEach(({row}) => observer.observe(row));
    strip.querySelectorAll('img').forEach(img => img.addEventListener('load', schedule));
    window.addEventListener('resize', schedule, {passive:true});
    document.fonts?.ready.then(schedule);
    schedule();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
