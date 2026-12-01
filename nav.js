/* Small screens: Work, Services, Blog and About fold into a Menu button beside Get in touch.
   Without scripting the links stay visible in a row under the wordmark (see html:not(.js) in styles.css). */
(() => {
  const toggle = document.querySelector('.nav__toggle');
  const menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
  if (!menu) return;
  const nav = toggle.closest('.nav');
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) { set(false); toggle.focus(); }
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target)) set(false);
  });
  window.matchMedia('(min-width: 48.01rem)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();
