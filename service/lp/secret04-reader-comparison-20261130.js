/* Preview pages only. Keep the approved page and its initial scroll position untouched. */
(() => {
  function start() {
    const variant = document.body.dataset.storyPreview;
    const story = document.querySelector('#secret-04 .megacure-story--approved');
    if (!variant || !story) return;
    const choice = document.createElement('nav');
    choice.className = 'story-preview-choice';
    choice.setAttribute('aria-label', 'スマホ表示の比較');
    const title = document.createElement('p');
    title.textContent = 'スマホ表示を見比べる';
    choice.append(title);
    [['a','A 保存した表示','story-reader-a-saved-20261130.html'],['b','B LPと解説を左右に','story-reader-b-20261130.html']].forEach(([id,label,url]) => {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      if (variant === id) link.setAttribute('aria-current', 'page');
      choice.append(link);
    });
    story.before(choice);
    let moved = false;
    const interacted = () => {moved = true;};
    window.addEventListener('pointerdown', interacted, {once:true,passive:true});
    window.addEventListener('wheel', interacted, {once:true,passive:true});
    window.addEventListener('keydown', interacted, {once:true});
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, {once:true}));
    const fonts = Promise.race([document.fonts?.ready, new Promise(resolve => setTimeout(resolve, 1800))]);
    Promise.all([loaded, fonts]).then(() => {
      requestAnimationFrame(() => requestAnimationFrame(async () => {
        if (moved) return;
        const toggle = document.querySelector('[aria-controls="secrets-box-328-panel"]');
        if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
        const panel = document.getElementById('secrets-box-328-panel');
        await Promise.allSettled((panel?.getAnimations?.() || []).map(animation => animation.finished));
        requestAnimationFrame(() => {if (!moved) choice.scrollIntoView({block:'start'});});
      }));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
