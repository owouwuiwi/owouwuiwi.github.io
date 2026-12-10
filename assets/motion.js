(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  // When native CSS Scroll-Driven View Timelines handle [data-reveal], skip duplicate JS WAAPI observers.
  if (window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)')) return;

  const active = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (preference.matches || document.hidden || entry.boundingClientRect.top < 0 ||
          element.contains(document.activeElement)) continue;
      const animation = element.animate([
        { opacity: 0.78, transform: 'translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ], {
        duration: 320,
        easing: 'cubic-bezier(.22, 1, .36, 1)',
      });
      active.set(element, animation);
      const clear = () => { if (active.get(element) === animation) active.delete(element); };
      animation.addEventListener('finish', clear, { once: true });
      animation.addEventListener('cancel', clear, { once: true });
    }
  }, { rootMargin: '0px 0px -28px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));

  const settle = () => {
    for (const animation of active.values()) animation.cancel();
    active.clear();
  };
  preference.addEventListener('change', () => {
    if (preference.matches) { observer.disconnect(); settle(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
  document.addEventListener('focusin', event => {
    for (const [element, animation] of active) {
      if (element.contains(event.target)) animation.cancel();
    }
  });
})();
