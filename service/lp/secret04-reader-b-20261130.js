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
    toolbar.append(hint, node('p', 'story-reader-notes-hint', '解説を上下にスクロール'));
    const stage = node('div', 'story-reader-stage');
    const phone = node('div', 'story-reader-phone');
    const screen = node('div', 'story-reader-screen');
    screen.tabIndex = 0;
    screen.setAttribute('role', 'region');
    screen.setAttribute('aria-label', 'ホワイトニングLPの制作事例。上下にスクロールできます');
    const sidebar = node('nav', 'story-reader-sidebar');
    sidebar.setAttribute('aria-label', 'LPの構成と説明');
    const navTitle = node('p', 'story-reader-nav-title', '見せる順番');
    const nav = node('div', 'story-reader-nav');
    const controls = rows.map((row, index) => {
      const button = node('button', 'story-reader-step');
      button.type = 'button';
      button.dataset.storyIndex = index;
      button.setAttribute('aria-controls', row.id);
      button.append(node('span', 'story-reader-step-number', String(index + 1).padStart(2, '0')),
        node('span', 'story-reader-step-label', row.querySelector('.story-part-label').textContent));
      button.addEventListener('click', () => goTo(index));
      nav.append(button);
      return button;
    });
    sidebar.append(navTitle, nav);
    phone.append(screen);
    stage.append(phone);
    shell.append(sidebar, toolbar, stage);
    let active = -1;
    let requestedStep = null;
    let pendingPosition = null;
    let offsets = [];
    let raf = 0;
    let savedPosition = {index:0, fraction:0};
    const isMobile = () => story.classList.contains('story-mobile-reader');
    function select(index) {
      if (index === active) return;
      active = index;
      story.dataset.activeStoryStep = String(index + 1);
      rows.forEach((row, i) => {row.hidden = i !== index;});
      notes.scrollTop = 0;
      controls.forEach((button, i) => {
        if (i === index) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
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
