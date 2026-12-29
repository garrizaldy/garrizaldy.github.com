'use strict';

(() => {
  const root = document.documentElement;
  const header = document.getElementById('site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Theme Toggle (persisted to localStorage, synced with system preference)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'gs-theme';

  const getCurrentTheme = () =>
    root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

  const applyTheme = (theme, persist = false) => {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      const next = theme === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${next} theme`);
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (_) {
        // Ignore storage errors in private browsing modes
      }
    }
  };

  applyTheme(getCurrentTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }

  const systemScheme = window.matchMedia('(prefers-color-scheme: dark)');
  if (typeof systemScheme.addEventListener === 'function') {
    systemScheme.addEventListener('change', (event) => {
      try {
        if (!localStorage.getItem(THEME_KEY)) {
          applyTheme(event.matches ? 'dark' : 'light', false);
        }
      } catch (_) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     Smooth Anchor Scrolling (handles # and #top cleanly without selector errors)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href) return;

      if (href === '#' || href === '#top') {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
        });
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      const headerHeight = header ? header.offsetHeight : 72;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
      });
    });
  });

  /* ------------------------------------------------------------------------
     Active Navigation Indicator (deterministic single-active scroll spy)
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length > 0) {
    const setActiveLink = (activeId) => {
      navLinks.forEach((link) => {
        const isMatch = Boolean(activeId) && link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const updateActiveNav = () => {
      const scrollY = window.scrollY;
      const firstSectionTop = observedSections[0].offsetTop;
      const triggerOffset = (header ? header.offsetHeight : 72) + Math.min(window.innerHeight * 0.3, 220);

      if (scrollY + triggerOffset < firstSectionTop) {
        setActiveLink(null);
        return;
      }

      const atBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveLink(observedSections[observedSections.length - 1].id);
        return;
      }

      let currentId = null;
      for (const section of observedSections) {
        if (scrollY + triggerOffset >= section.offsetTop) {
          currentId = section.id;
        }
      }
      setActiveLink(currentId);
    };

    updateActiveNav();
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    window.addEventListener('resize', updateActiveNav, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Project Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card[data-category]'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn === button));
      });

      projectCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.category === selected;
        card.hidden = !matches;
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     Expandable Project Engineering Highlights
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.details-toggle[aria-controls]').forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const panelId = toggle.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const willExpand = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(willExpand));
      panel.hidden = !willExpand;
    });
  });

  /* ------------------------------------------------------------------------
     Progressive Scroll Reveal (only below-the-fold [data-reveal] elements)
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion.matches && revealNodes.length > 0 && 'IntersectionObserver' in window) {
    document.body.classList.add('js-enabled');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ------------------------------------------------------------------------
     Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();