(() => {
  let nav, toggle, sections, bar, identity, menu, address;
  const compact = matchMedia('(max-width: 63.999rem)');
  function closeMenu() {
    nav.removeAttribute('data-floating');
    menu?.setAttribute('aria-expanded', 'false');
  }
  let scheduled = false;
  function highlight() {
    scheduled = false;
    const top = Math.min(120, innerHeight * .2);
    const current = sections.filter(({heading}) => heading.getBoundingClientRect().top <= top).pop();
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atEnd ? sections[sections.length - 1] : current || sections[0];
    if (bar) {
      bar.hidden = compact.matches && identity.getBoundingClientRect().bottom > 0;
      if (bar.hidden || !compact.matches) closeMenu();
      if (bar.hidden && address.hasAttribute('popover')) address.hidePopover?.();
      address.toggleAttribute('popover', compact.matches);
    }
    for (const section of sections) {
      if (section === active) section.link.setAttribute('aria-current', 'location');
      else section.link.removeAttribute('aria-current');
    }
  }
  function init() {
    nav = document.querySelector('.section-nav');
    bar = document.querySelector('.reading-bar');
    identity = document.querySelector('.identity');
    menu = bar?.querySelector('.reading-menu');
    address = bar?.querySelector('#reading-address');
    toggle = nav.querySelector('.nav-toggle');
    sections = [...nav.querySelectorAll('.section-links a')].map(link => ({
      link, heading: document.getElementById(link.hash.slice(1))
    }));
    toggle.setAttribute('aria-expanded', 'false');
    nav.dataset.interactive = '';
    highlight();
  }
  document.addEventListener('click', event => {
    if (menu?.contains(event.target)) {
      const expanded = nav.toggleAttribute('data-floating');
      menu.setAttribute('aria-expanded', String(expanded));
    } else if (toggle.contains(event.target)) {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    } else if (nav.contains(event.target) && event.target.closest('a')) {
      toggle.setAttribute('aria-expanded', 'false');
      closeMenu();
    } else if (bar) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.hasAttribute('data-floating')) {
      closeMenu();
      menu.focus();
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
