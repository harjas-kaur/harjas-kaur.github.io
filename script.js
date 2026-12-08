document.addEventListener('DOMContentLoaded', () => {
  // 1. Theme toggle (dark wafer default, light paper optional)
  const themeBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const sunIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const syncThemeBtn = () => {
    if (!themeBtn) return;
    const isLight = root.getAttribute('data-theme') === 'light';
    themeBtn.innerHTML = isLight ? `${moonIcon}<span>Dark</span>` : `${sunIcon}<span>Light</span>`;
    themeBtn.setAttribute('aria-pressed', String(isLight));
  };

  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextIsLight = root.getAttribute('data-theme') !== 'light';
      if (nextIsLight) {
        root.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      } else {
        root.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
      }
      syncThemeBtn();
    });
  }

  // 2. Cursor-reactive spotlight on cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 3. Staggered scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 45, 220)}ms`;
      observer.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Research project filter (supports ?filter=... query param)
  const buttons = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('[data-category]');

  const applyFilter = (filter) => {
    if (!buttons.length || !items.length) return;
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
    items.forEach((item) => {
      const categories = (item.dataset.category || '').split(/\s+/);
      const match = filter === 'all' || categories.includes(filter);
      item.classList.toggle('is-hidden', !match);
    });
  };

  if (buttons.length && items.length) {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('filter');
    if (initial && ['all', 'security', 'architecture', 'asic'].includes(initial)) {
      applyFilter(initial);
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });
  }
});
