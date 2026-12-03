/* Event counters: count from 0 to the printed figure once the strip scrolls into view.
   The + is markup, not part of the count. Without scripting, or when the visitor
   prefers reduced motion, the final numbers are already in the HTML. */
(() => {
  const nums = document.querySelectorAll('.counter__num[data-count]');
  if (!nums.length) return;

  const duration = 1800;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const show = (el, value) => {
    el.textContent = String(value);
  };

  const run = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      show(el, Math.round(easeOut(t) * target));
      if (t < 1) requestAnimationFrame(tick);
      else show(el, target);
    };
    requestAnimationFrame(tick);
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  nums.forEach((el) => show(el, 0));

  if (!('IntersectionObserver' in window)) {
    nums.forEach(run);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      entry.target.querySelectorAll('.counter__num[data-count]').forEach(run);
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -6% 0px' });

  const strip = document.querySelector('.counters');
  if (strip) io.observe(strip);
})();
