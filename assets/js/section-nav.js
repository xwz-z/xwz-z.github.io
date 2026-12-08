(() => {
  let nav, toggle, sections;
  let scheduled = false;
  function highlight() {
    scheduled = false;
    const top = Math.min(120, innerHeight * .2);
    const current = sections.filter(({heading}) => heading.getBoundingClientRect().top <= top).pop();
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atEnd ? sections[sections.length - 1] : current || sections[0];
    for (const section of sections) {
      if (section === active) section.link.setAttribute('aria-current', 'location');
      else section.link.removeAttribute('aria-current');
    }
  }
  function init() {
    nav = document.querySelector('.section-nav');
    toggle = nav.querySelector('.nav-toggle');
    sections = [...nav.querySelectorAll('.section-links a')].map(link => ({
      link, heading: document.getElementById(link.hash.slice(1))
    }));
    toggle.setAttribute('aria-expanded', 'false');
    nav.dataset.interactive = '';
    highlight();
  }
  document.addEventListener('click', event => {
    if (toggle.contains(event.target)) {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    } else if (nav.contains(event.target) && event.target.closest('a')) {
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(highlight);
    }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('profilelanguagechange', init);
  init();
})();
