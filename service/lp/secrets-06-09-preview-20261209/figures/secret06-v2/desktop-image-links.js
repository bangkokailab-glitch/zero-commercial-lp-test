(() => {
  const section = document.getElementById('secret-06');
  if (!section) return;
  const mobile = matchMedia('(max-width:768px)');
  const links = [...section.querySelectorAll(
    ':is(.r2-case-image, .r2-device-slot, .ref-offer-pair) a.ref-zoom[href]'
  )].map(link => ({
    link,
    href: link.getAttribute('href'),
    label: link.getAttribute('aria-label')
  }));

  function syncLinks() {
    for (const { link, href, label } of links) {
      if (mobile.matches) {
        link.removeAttribute('href');
        link.removeAttribute('aria-label');
      } else {
        link.setAttribute('href', href);
        if (label !== null) link.setAttribute('aria-label', label);
      }
    }
  }

  syncLinks();
  mobile.addEventListener('change', syncLinks);
})();
