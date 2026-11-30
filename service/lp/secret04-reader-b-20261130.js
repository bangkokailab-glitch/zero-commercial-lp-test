/* Secret 04 part 02: keep each artwork and its explanation together on phones. */
(() => {
  'use strict';
  function start() {
    const story = document.querySelector('#secret-04 .megacure-story--approved.story-continuous');
    if (!story) return;
    const strip = story.querySelector(':scope > .story-continuous-artwork');
    const notes = story.querySelector(':scope > .story-continuous-notes');
    if (!strip || !notes) return;
    const figures = [...strip.children];
    const rows = [...notes.children];
    if (figures.length !== 12 || rows.length !== figures.length) return;
    const points = rows.map((row, index) => [...row.querySelectorAll('.story-note-detail')].map((detail, point) => ({
      detail,
      heading: detail.querySelector('dt'),
      marker: figures[index].querySelectorAll('.story-point-marker')[point]
    })));
    const mobile = matchMedia('(max-width:768px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
    const node = (tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      if (text) element.textContent = text;
      return element;
    };
    const shell = node('div', 'story-reader-shell');
    const toolbar = node('div', 'story-reader-toolbar');
    const hint = node('p', 'story-reader-hint', 'LPの中を上下にスクロール');
    hint.textContent = '';
    hint.append(node('span', 'story-reader-hint-line', 'LPの中を'), node('span', 'story-reader-hint-line', '上下にスクロール'));
    const notesHint = node('p', 'story-reader-notes-hint');
    notesHint.append(node('span', 'story-reader-hint-line', '解説を上下にスクロール'),
      node('span', 'story-reader-hint-line', '見出しを押すとLPに連動'));
    toolbar.append(hint, notesHint);
    const stage = node('div', 'story-reader-stage');
    const phone = node('div', 'story-reader-phone');
    const screen = node('div', 'story-reader-screen');
    screen.tabIndex = 0;
    screen.setAttribute('role', 'region');
    screen.setAttribute('aria-label', 'ホワイトニングLPの制作事例。上下にスクロールできます');
    phone.append(screen);
    stage.append(phone);
    shell.append(toolbar, stage);
    let active = -1;
    let activePoint = -1;
    let requestedPoint = null;
    let requestedStep = null;
    let pendingPosition = null;
    let offsets = [];
    let raf = 0;
    let savedPosition = {index:0, fraction:0};
    const isMobile = () => story.classList.contains('story-mobile-reader');
    function setPoint(point, revealImage = false, forceReveal = false) {
      if (active < 0 || !points[active][point]) return;
      const changed = activePoint !== point;
      activePoint = point;
      story.dataset.activeStoryPoint = `${active + 1}-${point + 1}`;
      points.forEach((group, step) => group.forEach((item, number) => {
        const current = step === active && number === point;
        item.detail.classList.toggle('is-reader-point-current', current);
        item.marker.classList.toggle('is-reader-point-current', current);
        item.button?.setAttribute('aria-pressed', String(current));
        if (current) item.marker.setAttribute('aria-current', 'true');
        else item.marker.removeAttribute('aria-current');
      }));
      if ((changed || forceReveal) && revealImage) {
        // Keep a right-hand reading choice pinned while only the phone scrolls.
        requestedStep = active;
        const marker = points[active][point].marker.getBoundingClientRect();
        const viewport = screen.getBoundingClientRect();
        if (marker.top < viewport.top + 28 || marker.bottom > viewport.bottom - 28) {
          screen.scrollTo({top:screen.scrollTop + marker.top - viewport.top - screen.clientHeight * .35,
            behavior:reducedMotion.matches ? 'auto' : 'smooth'});
        }
      }
    }
    function select(index) {
      if (index === active) return;
      active = index;
      activePoint = -1;
      requestedPoint = null;
      story.dataset.activeStoryStep = String(index + 1);
      rows.forEach((row, i) => {row.hidden = i !== index;});
      figures.forEach((figure, i) => figure.classList.toggle('is-reader-part-current', i === index));
      notes.scrollTop = 0;
      setPoint(0);
    }
    function measure() {
      if (!isMobile() || !screen.clientWidth) return;
      const start = strip.getBoundingClientRect().top;
      offsets = figures.map(figure => figure.getBoundingClientRect().top - start);
    }
    function sync() {
      raf = 0;
      if (!isMobile() || !screen.clientWidth || !screen.clientHeight) return;
      if (pendingPosition) {
        const position = pendingPosition;
        pendingPosition = null;
        measure();
        requestedStep = position.index;
        screen.scrollTop = (offsets[position.index] || 0) + position.fraction * figures[position.index].getBoundingClientRect().height;
        select(position.index);
        return;
      }
      if (!offsets.length) return;
      if (requestedStep !== null) {select(requestedStep);return;}
      let index = 0;
      const readingLine = screen.scrollTop + Math.min(60, screen.clientHeight * .15);
      offsets.forEach((top, i) => {if (top <= readingLine) index = i;});
      if (screen.scrollTop < 2) index = 0;
      else if (screen.scrollTop + screen.clientHeight >= screen.scrollHeight - .5) index = figures.length - 1;
      select(index);
    }
    function schedule() {if (!raf) raf = requestAnimationFrame(sync);}
    function goTo(index) {
      pendingPosition = null;
      requestedStep = index;
      measure();
      select(index);
      screen.scrollTo({top:offsets[index] || 0, behavior:reducedMotion.matches ? 'auto' : 'smooth'});
    }
    function remember() {
      const index = Math.max(0, active);
      return {index, fraction:Math.max(0, (screen.scrollTop - (offsets[index] || 0)) / Math.max(1, figures[index].getBoundingClientRect().height))};
    }
    function restore(position) {
      // A reopened accordion has no viewport until its layout becomes visible.
      pendingPosition = position;
      schedule();
    }
    screen.addEventListener('scroll', schedule, {passive:true});
    // Follow the explanation being read; do not move the document itself.
    notes.addEventListener('scroll', () => {
      if (!isMobile() || active < 0 || requestedPoint !== null) return;
      const readingLine = notes.getBoundingClientRect().top + Math.min(72, notes.clientHeight * .15);
      let point = 0;
      points[active].forEach((item, index) => {
        if (item.detail.getBoundingClientRect().top <= readingLine) point = index;
      });
      if (notes.scrollHeight > notes.clientHeight + 2 &&
          notes.scrollTop + notes.clientHeight >= notes.scrollHeight - .5) {
        point = points[active].length - 1;
      }
      setPoint(point, true);
    }, {passive:true});
    const resumeNotesSync = () => {requestedPoint = null;};
    ['pointerdown','touchstart','wheel'].forEach(type => notes.addEventListener(type, resumeNotesSync, {passive:true}));
    notes.addEventListener('keydown', event => {
      if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) resumeNotesSync();
    });
    points.forEach((group, step) => group.forEach((item, point) => {
      item.button = node('button', 'story-reader-note-select');
      item.button.type = 'button';
      item.button.setAttribute('aria-controls', figures[step].id);
      item.button.setAttribute('aria-pressed', 'false');
      item.button.addEventListener('click', () => {
        requestedStep = step;
        select(step);
        requestedPoint = point;
        setPoint(point, true, true);
      });
    }));
    // Keep an explicitly chosen part active even when its image is shorter than the viewport.
    const resumeScrollSync = () => {requestedStep = null;};
    ['pointerdown', 'touchstart', 'wheel'].forEach(type => screen.addEventListener(type, resumeScrollSync, {passive:true}));
    screen.addEventListener('keydown', event => {
      if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) resumeScrollSync();
    });
    // Keep the image markers connected to the currently visible explanation.
    story.addEventListener('click', event => {
      if (!isMobile()) return;
      const link = event.target.closest('a.story-point-marker,a.story-artwork-return');
      if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const figure = link.closest('.story-creative');
      if (figure) {
        requestedStep = figures.indexOf(figure);
        select(requestedStep);
        const detail = document.getElementById(link.hash.slice(1));
        if (detail) {
          requestedPoint = points[requestedStep].findIndex(item => item.detail === detail);
          setPoint(requestedPoint);
          detail.tabIndex = -1;
          detail.focus({preventScroll:true});
          notes.scrollTo({top:detail.getBoundingClientRect().top - notes.getBoundingClientRect().top + notes.scrollTop - 12, behavior:reducedMotion.matches ? 'auto' : 'smooth'});
        }
      } else {
        goTo(rows.indexOf(link.closest('.story-each')));
        screen.focus({preventScroll:true});
      }
    }, true);
    function switchMode() {
      if (mobile.matches && !isMobile()) {
        points.flat().forEach(item => {
          while (item.heading.firstChild) item.button.append(item.heading.firstChild);
          item.heading.append(item.button);
        });
        screen.append(strip);
        stage.append(notes);
        notes.tabIndex = 0;
        notes.setAttribute('role', 'region');
        notes.setAttribute('aria-label', '選択中のパートの解説。上下にスクロールできます');
        story.append(shell);
        story.classList.add('story-mobile-reader', 'story-reader-b');
        active = -1;
        select(savedPosition.index);
        restore(savedPosition);
      } else if (!mobile.matches && isMobile()) {
        savedPosition = pendingPosition || remember();
        pendingPosition = null;
        story.classList.remove('story-mobile-reader', 'story-reader-b');
        requestedStep = null;
        notes.removeAttribute('tabindex');
        notes.removeAttribute('role');
        notes.removeAttribute('aria-label');
        delete story.dataset.activeStoryStep;
        delete story.dataset.activeStoryPoint;
        figures.forEach(figure => figure.classList.remove('is-reader-part-current'));
        points.flat().forEach(item => {
          while (item.button.firstChild) item.heading.append(item.button.firstChild);
          item.button.remove();
          item.detail.classList.remove('is-reader-point-current');
          item.marker.classList.remove('is-reader-point-current');
          item.marker.removeAttribute('aria-current');
        });
        rows.forEach(row => {row.hidden = false;});
        story.append(strip, notes);
        shell.remove();
      }
    }
    mobile.addEventListener('change', switchMode);
    new ResizeObserver(() => {measure();schedule();}).observe(strip);
    new ResizeObserver(() => {measure();schedule();}).observe(screen);
    strip.querySelectorAll('img').forEach(image => image.addEventListener('load', () => {measure();schedule();}));
    document.fonts?.ready.then(() => {measure();schedule();});
    switchMode();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
