document.addEventListener('DOMContentLoaded', () => {
  // 1. Cursor-reactive spotlight on cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 2. Staggered scroll reveal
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

  // 3. Research project filter (supports ?filter=... query param)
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
