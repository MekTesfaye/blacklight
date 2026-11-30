/* Blacklight Studios: the contact band shows the time in Brisbane. */
(() => {
  const clock = document.querySelector('[data-clock]');
  if (!clock) return;
  const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', hour: 'numeric', minute: '2-digit' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 30000);
})();
