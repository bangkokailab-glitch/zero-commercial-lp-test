(() => {
  const hero = document.querySelector('.exact-original-hero');
  const steps = Array.from(document.querySelectorAll('[data-hero-step]'));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  hero.querySelectorAll('[data-char]').forEach((character, index) => {
    character.style.setProperty('--char-index', index);
  });

  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    try {
      await Promise.all(Array.from(document.images, image => image.decode()));
    } catch {
      return;
    }
    if (document.hidden || reducedMotion.matches) return;

    hero.classList.replace('hero-motion-complete', 'hero-motion-running');
    document.body.classList.add('motion-ready');
    hero.getBoundingClientRect();
    // Reveal the original artwork fragments in the same order as the reference LP.
    const timing = {intro:120, headline:950, offer:2200, context:2950, credit:3750, 'care-strip':4600, price:5450};
    steps.forEach(step => {
      setTimeout(() => step.classList.add('is-visible'), timing[step.dataset.heroStep]);
    });
    setTimeout(() => {
      hero.classList.replace('hero-motion-running', 'hero-motion-complete');
    }, 6350);
  }, {threshold:0.12});
  observer.observe(document.body);
})();
