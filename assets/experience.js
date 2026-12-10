(() => {
  const control = document.querySelector('[data-experience-switch]');
  const container = document.querySelector('.experience-panels');
  if (!control || !container) return;
  const tabs = [...control.querySelectorAll('[data-mode]')];
  const panels = [...container.querySelectorAll('[data-panel]')];
  const pill = control.querySelector('.switch-pill');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let activeAnimation;

  control.setAttribute('role', 'tablist');
  container.dataset.enhanced = '';
  control.style.setProperty('--tab-count', String(tabs.length));

  tabs.forEach(tab => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${tab.dataset.mode}-panel`);
  });
  panels.forEach(panel => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `${panel.dataset.panel}-tab`);
    panel.tabIndex = 0;
  });

  const settle = () => {
    activeAnimation?.cancel();
    activeAnimation = undefined;
  };

  const syncPill = (index) => {
    control.style.setProperty('--active-index', String(index));
    if (pill && tabs[index]) {
      const target = tabs[index];
      if (target.offsetWidth > 0) {
        pill.style.width = `${target.offsetWidth}px`;
        pill.style.transform = `translate3d(${target.offsetLeft - 4}px, 0, 0)`;
      }
    }
  };

  const activate = (tab, animate) => {
    settle();
    const index = Math.max(0, tabs.indexOf(tab));
    control.dataset.active = tab.dataset.mode;

    const commit = () => {
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(panel => {
        panel.hidden = panel.dataset.panel !== tab.dataset.mode;
        panel.inert = panel.hidden;
      });
      syncPill(index);
    };

    commit();
    const panel = panels.find(item => !item.hidden);
    if (animate && !preference.matches && !document.hidden && panel?.animate) {
      activeAnimation = panel.animate(
        [
          { opacity: 0.72, transform: 'translate3d(0, 8px, 0) scale(0.992)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      );
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      if (tab.getAttribute('aria-selected') !== 'true') activate(tab, true);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      activate(tabs[next], true);
      tabs[next].focus();
    });
  });

  preference.addEventListener('change', () => { if (preference.matches) settle(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
  container.addEventListener('focusin', settle);

  control.hidden = false;
  activate(tabs[0], false);
  requestAnimationFrame(() => syncPill(Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'))));
  window.addEventListener('resize', () => {
    const idx = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    if (idx >= 0) syncPill(idx);
  }, { passive: true });
})();
