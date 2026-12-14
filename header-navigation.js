/* The Wishful Thinkers — Stabilized Header Navigation */

(() => {
  const header = document.getElementById('site-header');
  if (!header) return;

  const nav = header.querySelector('#site-navigation');
  const menuButton = header.querySelector('.mobile-menu-toggle');
  const logoRow = header.querySelector('.site-header__top');

  const sections = Array.from(
    header.querySelectorAll('.nav-item')
  );

  const mobile = window.matchMedia('(max-width: 60rem)');

  const SCROLL_THRESHOLD = 12;
  const SCROLL_ANIMATION_LOCK_MS = 420;
  const HOVER_CLOSE_DELAY_MS = 300;
  const HOVER_MIN_OPEN_MS = 380;

  let menuOpen = false;
  let collapsed = false;
  let scrollAnchor = window.scrollY;
  let scrollLockedUntil = 0;
  let hoverOpenedAt = 0;
  let hoverCloseTimer = null;


  /* ======================================
     SCROLL ANIMATION GUARD
     ====================================== */

  function lockScrollTracking(
    duration = SCROLL_ANIMATION_LOCK_MS
  ) {
    scrollLockedUntil = Math.max(
      scrollLockedUntil,
      performance.now() + duration
    );

    scrollAnchor = Math.max(window.scrollY, 0);
  }


  /* ======================================
     SUBMENU CONTROLS
     ====================================== */

  function setExpanded(item, expanded) {
    item.classList.toggle('is-expanded', expanded);

    const button = item.querySelector('.nav-item__toggle');

    if (button) {
      button.setAttribute(
        'aria-expanded',
        String(expanded)
      );
    }
  }

  function closeSubmenus(except = null) {
    sections.forEach(item => {
      if (item !== except) {
        setExpanded(item, false);
      }
    });
  }


  /* ======================================
     MOBILE HAMBURGER
     ====================================== */

  function setMenuOpen(open, restoreFocus = false) {
    menuOpen = Boolean(open && mobile.matches);

    header.classList.toggle('is-mobile-open', menuOpen);

    document.body.classList.toggle(
      'mobile-navigation-open',
      menuOpen
    );

    if (menuButton) {
      menuButton.setAttribute(
        'aria-expanded',
        String(menuOpen)
      );

      menuButton.setAttribute(
        'aria-label',
        menuOpen
          ? 'Close navigation menu'
          : 'Open navigation menu'
      );

      const label = menuButton.querySelector(
        '.mobile-menu-toggle__text'
      );

      if (label) {
        label.textContent = menuOpen ? 'Close' : 'Menu';
      }

      if (restoreFocus) {
        menuButton.focus();
      }
    }

    if (!menuOpen) {
      closeSubmenus();
    }

    lockScrollTracking();
    updateHeader();
  }

  if (menuButton) {
    menuButton.addEventListener('click', () => {
      setMenuOpen(!menuOpen);
    });
  }


  /* ======================================
     DROPDOWN INTERACTIONS
     ====================================== */

  sections.forEach(item => {
    const button = item.querySelector('.nav-item__toggle');

    if (!button) return;

    button.addEventListener('click', () => {
      const expanding = !item.classList.contains(
        'is-expanded'
      );

      closeSubmenus(item);
      setExpanded(item, expanding);
    });

    item.addEventListener('pointerenter', event => {
      if (
        !mobile.matches &&
        event.pointerType !== 'touch'
      ) {
        closeSubmenus(item);
        setExpanded(item, true);
      }
    });

    item.addEventListener('pointerleave', event => {
      if (
        !mobile.matches &&
        event.pointerType !== 'touch' &&
        !item.contains(document.activeElement)
      ) {
        setExpanded(item, false);
      }
    });

    item.addEventListener('focusin', () => {
      if (!mobile.matches) {
        closeSubmenus(item);
        setExpanded(item, true);
        lockScrollTracking();
      }
    });

    item.addEventListener('focusout', () => {
      if (!mobile.matches) {
        requestAnimationFrame(() => {
          if (!item.contains(document.activeElement)) {
            setExpanded(item, false);
          }
        });
      }
    });
  });


  /* ======================================
     CLOSE MENUS
     ====================================== */

  if (nav) {
    nav.addEventListener('click', event => {
      if (
        mobile.matches &&
        event.target.closest('a')
      ) {
        setMenuOpen(false);
      }
    });
  }

  document.addEventListener('pointerdown', event => {
    if (
      mobile.matches &&
      menuOpen &&
      !header.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    if (mobile.matches && menuOpen) {
      event.preventDefault();
      setMenuOpen(false, true);
      return;
    }

    const opened = sections.find(item =>
      item.classList.contains('is-expanded')
    );

    if (opened) {
      event.preventDefault();
      setExpanded(opened, false);

      const toggle = opened.querySelector(
        '.nav-item__toggle'
      );

      if (toggle) toggle.focus();
    }
  });


  /* ======================================
     STABILIZED DESKTOP HOVER
     ====================================== */

  header.addEventListener('pointerenter', event => {
    if (
      mobile.matches ||
      event.pointerType === 'touch'
    ) {
      return;
    }

    // Prevent resizing from creating a false hover event.
    if (
      header.classList.contains('is-collapsed') &&
      !header.classList.contains('is-hover-open') &&
      logoRow &&
      event.clientY >
        logoRow.getBoundingClientRect().bottom + 6
    ) {
      return;
    }

    // Cancel any pending collapse.
    if (hoverCloseTimer !== null) {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }

    // Expand only once per hover entry.
    if (!header.classList.contains('is-hover-open')) {
      hoverOpenedAt = performance.now();

      lockScrollTracking();

      header.classList.add('is-hover-open');
    }
  });


  header.addEventListener('pointerleave', event => {
    if (
      mobile.matches ||
      event.pointerType === 'touch'
    ) {
      return;
    }

    if (hoverCloseTimer !== null) {
      clearTimeout(hoverCloseTimer);
    }

    // Prevent reverse animation before expansion finishes.
    const minimumRemaining = Math.max(
      0,
      HOVER_MIN_OPEN_MS -
        (performance.now() - hoverOpenedAt)
    );

    hoverCloseTimer = setTimeout(() => {
      hoverCloseTimer = null;

      if (
        !header.matches(':hover') &&
        !header.contains(document.activeElement)
      ) {
        lockScrollTracking();

        header.classList.remove('is-hover-open');
      }
    }, Math.max(HOVER_CLOSE_DELAY_MS, minimumRemaining));
  });


  /* ======================================
     RESPONSIVE BREAKPOINT
     ====================================== */

  function handleBreakpointChange() {
    if (hoverCloseTimer !== null) {
      clearTimeout(hoverCloseTimer);
    }

    hoverCloseTimer = null;

    header.classList.remove('is-hover-open');

    setMenuOpen(false);
    closeSubmenus();

    lockScrollTracking();
    updateHeader();
  }

  mobile.addEventListener(
    'change',
    handleBreakpointChange
  );


  /* ======================================
     SCROLL-SENSITIVE HEADER
     ====================================== */

  function updateHeader() {
    const y = Math.max(window.scrollY, 0);

    if (y < 72) {
      collapsed = false;
      scrollAnchor = y;
    }

    // Ignore scroll-position shifts during animations.
    else if (
      menuOpen ||
      header.classList.contains('is-hover-open') ||
      performance.now() < scrollLockedUntil
    ) {
      scrollAnchor = y;
    }

    else {
      const delta = y - scrollAnchor;

      if (delta > SCROLL_THRESHOLD) {
        collapsed = true;
        scrollAnchor = y;
      }

      else if (delta < -SCROLL_THRESHOLD) {
        collapsed = false;
        scrollAnchor = y;
      }
    }

    const nextCollapsed = collapsed && !menuOpen;

    if (
      header.classList.contains('is-collapsed') !==
      nextCollapsed
    ) {
      lockScrollTracking();

      header.classList.toggle(
        'is-collapsed',
        nextCollapsed
      );
    }
  }


  /* ======================================
     INITIALIZE
     ====================================== */

  window.addEventListener(
    'scroll',
    updateHeader,
    { passive: true }
  );

  updateHeader();

})();