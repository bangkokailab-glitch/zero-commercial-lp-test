(() => {
  const demo = document.querySelector('#scroll-lp-07 .cta-phone-demo');
  const frame = demo.querySelector('.cta-phone-live');
  const mobile = matchMedia('(max-width:768px)');
  const frameWidth = 390;

  function size() {
    if (!demo.clientWidth) return;
    const scale = demo.clientWidth / frameWidth;
    frame.style.height = (demo.clientHeight / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }

  function load() {
    if (!mobile.matches || frame.hasAttribute('src')) return;
    size();
    frame.src = frame.dataset.src;
    near?.disconnect();
  }

  const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) load();
  }, {rootMargin:'520px 0px'}) : null;

  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.data !== 'zero-salon-mobile-ready') return;
    size();
    frame.hidden = false;
    demo.classList.add('is-live');
  });
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(demo);
  else window.addEventListener('resize', size);

  function activate() {
    if (!mobile.matches) return;
    if (near) near.observe(demo);
    else load();
  }

  mobile.addEventListener('change', activate);
  activate();
})();
