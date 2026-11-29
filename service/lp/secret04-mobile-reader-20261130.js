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
    const expand = node('button', 'story-reader-expand', '大きく見る');
    expand.type = 'button';
    toolbar.append(hint, expand);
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
    stage.append(phone, sidebar);
    shell.append(toolbar, stage);
    const dialog = node('dialog', 'story-reader-dialog');
    dialog.setAttribute('aria-label', 'LPの制作事例と解説を拡大表示');
    const close = node('button', 'story-reader-close', '閉じる');
    close.type = 'button';
    dialog.append(close);
    let active = -1;
    let offsets = [];
    let raf = 0;
    let savedPosition = {index:0, fraction:0};
    let previousOverflow = '';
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
      const button = controls[index];
      const b = button.getBoundingClientRect(), n = nav.getBoundingClientRect();
      if (b.top < n.top) nav.scrollTop += b.top - n.top;
      else if (b.bottom > n.bottom) nav.scrollTop += b.bottom - n.bottom;
    }
    function measure() {
      if (!isMobile() || !screen.clientWidth) return;
      const start = strip.getBoundingClientRect().top;
      offsets = figures.map(figure => figure.getBoundingClientRect().top - start);
    }
    function sync() {
      raf = 0;
      if (!isMobile() || !screen.clientWidth || !offsets.length) return;
      let index = 0;
      const readingLine = screen.scrollTop + Math.min(60, screen.clientHeight * .15);
      offsets.forEach((top, i) => {if (top <= readingLine) index = i;});
      if (screen.scrollTop < 2) index = 0;
      else if (screen.scrollTop + screen.clientHeight >= screen.scrollHeight - 2) index = figures.length - 1;
      select(index);
    }
    function schedule() {if (!raf) raf = requestAnimationFrame(sync);}
    function goTo(index) {
      measure();
      select(index);
      screen.scrollTo({top:offsets[index] || 0, behavior:reducedMotion.matches ? 'auto' : 'smooth'});
    }
    function remember() {
      const index = Math.max(0, active);
      return {index, fraction:Math.max(0, (screen.scrollTop - (offsets[index] || 0)) / Math.max(1, figures[index].getBoundingClientRect().height))};
    }
    function restore(position) {
      requestAnimationFrame(() => {
        if (!isMobile()) return;
        measure();
        screen.scrollTop = (offsets[position.index] || 0) + position.fraction * figures[position.index].getBoundingClientRect().height;
        sync();
      });
    }
    function restoreDialog() {
      if (!isMobile()) return;
      const position = remember();
      story.insertBefore(shell, dialog);
      document.body.style.overflow = previousOverflow;
      restore(position);
    }
    expand.addEventListener('click', () => {
      if (!isMobile() || typeof dialog.showModal !== 'function') return;
      const position = remember();
      previousOverflow = document.body.style.overflow;
      dialog.append(shell);
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      restore(position);
      close.focus();
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      restoreDialog();
      if (isMobile()) expand.focus({preventScroll:true});
    });
    if (typeof dialog.showModal !== 'function') expand.hidden = true;
    screen.addEventListener('scroll', schedule, {passive:true});
    // Keep the image markers connected to the currently visible explanation.
    story.addEventListener('click', event => {
      if (!isMobile()) return;
      const link = event.target.closest('a.story-point-marker,a.story-artwork-return');
      if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const figure = link.closest('.story-creative');
      if (figure) {
        select(figures.indexOf(figure));
        const detail = document.getElementById(link.hash.slice(1));
        if (detail) {
          detail.tabIndex = -1;
          detail.focus({preventScroll:true});
          if (dialog.open) notes.scrollTop = detail.getBoundingClientRect().top - notes.getBoundingClientRect().top + notes.scrollTop - 12;
          else window.scrollTo({top:detail.getBoundingClientRect().top + scrollY - 80, behavior:reducedMotion.matches ? 'auto' : 'smooth'});
        }
      } else {
        goTo(rows.indexOf(link.closest('.story-each')));
        screen.focus({preventScroll:true});
      }
    }, true);
    function switchMode() {
      if (mobile.matches && !isMobile()) {
        screen.append(strip);
        shell.append(notes);
        story.append(shell, dialog);
        story.classList.add('story-mobile-reader');
        active = -1;
        select(savedPosition.index);
        restore(savedPosition);
      } else if (!mobile.matches && isMobile()) {
        savedPosition = remember();
        if (dialog.open) {
          dialog.close();
          document.body.style.overflow = previousOverflow;
        }
        story.classList.remove('story-mobile-reader');
        delete story.dataset.activeStoryStep;
        rows.forEach(row => {row.hidden = false;});
        story.append(strip, notes);
        shell.remove();
        dialog.remove();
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
