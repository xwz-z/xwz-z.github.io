(() => {
  let nav, toggle, sections, bar, identity, menu, address;
  let language, mobileLanguage, lastActive, requested, wasAtEnd;
  const compact = matchMedia('(max-width: 63.999rem)');
  function closeMenu() {
    nav.removeAttribute('data-floating');
    menu?.setAttribute('aria-expanded', 'false');
  }
  let scheduled = false;
  function highlight() {
    scheduled = false;
    const top = Math.min(120, innerHeight * .2);
    const current = sections.findLast(({heading}) => {
      const threshold = heading.id === 'education' ? Math.max(top, innerHeight * .48) : top;
      return heading.getBoundingClientRect().top <= threshold;
    });
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    // The final headings can share the same scroll position on tall screens.
    if (wasAtEnd && !atEnd) requested = null;
    wasAtEnd = atEnd;
    const selected = atEnd && sections.find(({link, heading}) =>
      link.hash === requested && heading.getBoundingClientRect().top >= 0);
    const active = selected || (atEnd ? sections.at(-1) : current || sections[0]);
    if (bar) {
      bar.hidden = !compact.matches || identity.getBoundingClientRect().bottom > 0;
      if (bar.hidden) closeMenu();
      if (bar.hidden && address.hasAttribute('popover')) address.hidePopover?.();
      address.toggleAttribute('popover', compact.matches);
    }
    if (lastActive === active) return;
    lastActive = active;
    nav.style.setProperty('--section-index', sections.indexOf(active));
    // Both translations use the same anchors. Keep the plain URL for the introduction.
    const hash = active === sections[0] ? '' : active.link.hash;
    if (language) language.hash = hash;
    if (mobileLanguage) mobileLanguage.hash = hash;
    for (const section of sections) {
      if (section === active) section.link.setAttribute('aria-current', 'location');
      else section.link.removeAttribute('aria-current');
    }
  }
  function init() {
    requested = location.hash;
    nav = document.querySelector('.section-nav');
    bar = document.querySelector('.reading-bar');
    identity = document.querySelector('.identity');
    menu = bar?.querySelector('.reading-menu');
    address = bar?.querySelector('#reading-address');
    toggle = nav.querySelector('.nav-toggle');
    // The offline profile reuses both language trees, including the mobile menu.
    nav.querySelector('.menu-language')?.remove();
    closeMenu();
    sections = [...nav.querySelectorAll('.section-links a[href^="#"]')].map(link => ({
      link, heading: document.getElementById(link.hash.slice(1))
    }));
    nav.style.setProperty('--section-count', sections.length);
    language = document.querySelector('.language-switch a');
    lastActive = undefined;
    if (bar && language) {
      mobileLanguage = language.cloneNode(true);
      mobileLanguage.className = 'menu-language';
      nav.querySelector('.section-links').append(mobileLanguage);
    }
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
      requested = event.target.closest('a').hash;
      schedule();
      toggle.setAttribute('aria-expanded', 'false');
      closeMenu();
    } else if (bar) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (nav.hasAttribute('data-floating')) {
      closeMenu();
      menu.focus();
    } else if (toggle.getAttribute('aria-expanded') === 'true') {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(highlight);
    }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('hashchange', () => {
    requested = location.hash;
    schedule();
  });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('profilelanguagechange', init);
  init();
})();

// Keep stills for visitors using the browser's native print command.
for (const video of document.querySelectorAll('.demo-preview video[poster]')) {
  const poster = new Image();
  poster.className = 'print-poster';
  poster.alt = '';
  poster.src = video.poster;
  video.after(poster);
}
