/* Blacklight Studios: the HUD. Brackets lock onto each translated line as it comes into view,
   work panels expand with a rotating chevron, and sections fade up on scroll.
   The contact band shows the time in Brisbane. Without script, panels stay open
   and the brackets simply sit in place. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lines = document.querySelectorAll('.now');
  if ('IntersectionObserver' in window && lines.length) {
    const lockWatch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-locked');
        lockWatch.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -15% 0px' });
    lines.forEach((el) => { el.classList.add('is-armed'); lockWatch.observe(el); });
  }

  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', hour: 'numeric', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  document.querySelectorAll('.work-toggle').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    panel.inert = true;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.classList.toggle('is-open', !open);
      panel.inert = open;
    });
  });

  const reveals = document.querySelectorAll('[data-reveal]');
  if (!reduce && 'IntersectionObserver' in window && reveals.length) {
    const revealWatch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        revealWatch.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    reveals.forEach((el) => {
      el.classList.add('reveal');
      revealWatch.observe(el);
    });
  }
})();
