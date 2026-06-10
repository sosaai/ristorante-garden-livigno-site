(() => {
  const ensureViewportFit = () => {
    const viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) return;

    const content = viewport.getAttribute('content') || '';
    if (!content.includes('viewport-fit=cover')) {
      viewport.setAttribute('content', `${content}, viewport-fit=cover`);
    }
  };

  const hydrateGalleryImages = () => {
    document.querySelectorAll('.e-gallery-image[data-thumbnail]').forEach((item) => {
      const thumbnail = item.getAttribute('data-thumbnail');
      if (!thumbnail) return;

      const current = getComputedStyle(item).backgroundImage;
      if (!item.style.backgroundImage || current === 'none') {
        item.style.setProperty('background-image', `url("${thumbnail}")`, 'important');
      }
    });
  };

  const enhanceNavigation = () => {
    document.querySelectorAll('.garden-pill-nav').forEach((nav, index) => {
      if (nav.dataset.gardenEnhanced === 'true') return;

      const links = nav.querySelector('.garden-pill-nav__links');
      if (!links) return;

      const cta = nav.querySelector('.garden-pill-nav__cta');
      const drawerId = `garden-nav-drawer-${index + 1}`;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'garden-nav-toggle';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', drawerId);
      button.setAttribute('aria-label', 'Apri menu');
      button.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span>';

      const drawer = document.createElement('div');
      drawer.className = 'garden-nav-drawer';
      drawer.id = drawerId;
      drawer.hidden = true;

      const drawerLinks = links.cloneNode(true);
      drawerLinks.className = 'garden-nav-drawer__links';
      drawer.appendChild(drawerLinks);

      if (cta) {
        const drawerCta = cta.cloneNode(true);
        drawerCta.className = 'garden-nav-drawer__cta garden-pill-nav__cta';
        drawer.appendChild(drawerCta);
        nav.insertBefore(button, cta);
      } else {
        nav.appendChild(button);
      }

      nav.appendChild(drawer);
      nav.classList.add('garden-pill-nav--enhanced');
      nav.dataset.gardenEnhanced = 'true';

      const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        document.body.classList.toggle('garden-nav-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
        drawer.hidden = !open;
      };

      button.addEventListener('click', () => {
        setOpen(!nav.classList.contains('is-open'));
      });

      drawer.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
      });

      document.addEventListener('click', (event) => {
        if (!nav.contains(event.target)) setOpen(false);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setOpen(false);
      });
    });
  };

  const enhanceMobileDock = () => {
    if (!document.body.classList.contains('garden-rewrite')) return;
    if (document.querySelector('.garden-mobile-dock')) return;

    const bookingLink =
      document.querySelector('.garden-pill-nav__cta') ||
      document.querySelector('.garden-btn--primary[href*="contatti"]') ||
      document.querySelector('.garden-btn--primary[href^="mailto:"]');
    const phoneLink = document.querySelector('a[href^="tel:"]');
    if (!bookingLink && !phoneLink) return;

    const dock = document.createElement('nav');
    dock.className = 'garden-mobile-dock';
    dock.setAttribute('aria-label', 'Azioni rapide');

    const reserve = document.createElement('a');
    reserve.className = 'garden-mobile-dock__item garden-mobile-dock__item--primary';
    reserve.href = bookingLink ? bookingLink.href : 'contatti/index.html';
    reserve.textContent = 'Prenota';

    const call = document.createElement('a');
    call.className = 'garden-mobile-dock__item';
    call.href = phoneLink ? phoneLink.href : 'tel:+390342996007';
    call.textContent = 'Chiama';

    dock.append(reserve, call);
    document.body.appendChild(dock);
  };

  let pending = false;
  const scheduleHydrate = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      hydrateGalleryImages();
    });
  };

  const start = () => {
    ensureViewportFit();
    enhanceNavigation();
    enhanceMobileDock();
    hydrateGalleryImages();
    setTimeout(hydrateGalleryImages, 500);
    setTimeout(hydrateGalleryImages, 1500);

    new MutationObserver(scheduleHydrate).observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'style'],
      childList: true,
      subtree: true,
    });

    document.addEventListener('scroll', scheduleHydrate, { passive: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
