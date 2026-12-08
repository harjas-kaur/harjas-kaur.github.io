document.addEventListener('DOMContentLoaded', () => {
  // 1. Accessible 3-Tab Switcher with URL hash syncing & Arrow-key support
  const tabs = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));

  const activateTab = (tabName, updateHash = true) => {
    const valid = tabs.some((t) => t.dataset.tab === tabName);
    const target = valid ? tabName : 'overview';

    tabs.forEach((t) => {
      const active = t.dataset.tab === target;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });

    panels.forEach((p) => {
      const match = p.id === `panel-${target}`;
      if (match) {
        p.removeAttribute('hidden');
      } else {
        p.setAttribute('hidden', '');
      }
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
  };

  const hashTab = window.location.hash.replace('#', '');
  activateTab(hashTab || 'overview', false);

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));

    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(index + dir + tabs.length) % tabs.length];
        next.focus();
        activateTab(next.dataset.tab);
      }
    });
  });

  window.addEventListener('hashchange', () => {
    const next = window.location.hash.replace('#', '');
    if (next) activateTab(next, false);
  });

  // CV [PDF] button opens Experience tab and triggers print dialog
  const cvBtn = document.getElementById('cv-btn');
  if (cvBtn) {
    cvBtn.addEventListener('click', (e) => {
      e.preventDefault();
      activateTab('experience');
      window.print();
    });
  }

  // 2. One-click copyable email
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied Email';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Email';
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // 3. Quick Dossier Hamburger Sidebar
  const openBtn = document.getElementById('open-sidebar-btn');
  const closeBtn = document.getElementById('close-sidebar-btn');
  const sidebar = document.getElementById('dossier-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');

  const setSidebar = (open) => {
    if (!sidebar || !backdrop || !openBtn) return;
    if (open) {
      sidebar.removeAttribute('hidden');
      backdrop.removeAttribute('hidden');
      openBtn.setAttribute('aria-expanded', 'true');
      closeBtn?.focus();
    } else {
      sidebar.setAttribute('hidden', '');
      backdrop.setAttribute('hidden', '');
      openBtn.setAttribute('aria-expanded', 'false');
    }
  };

  openBtn?.addEventListener('click', () => setSidebar(true));
  closeBtn?.addEventListener('click', () => setSidebar(false));
  backdrop?.addEventListener('click', () => setSidebar(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar && !sidebar.hasAttribute('hidden')) {
      setSidebar(false);
    }
  });

  document.querySelectorAll('[data-sidebar-tab]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      activateTab(link.dataset.sidebarTab);
      setSidebar(false);
    });
  });
});
