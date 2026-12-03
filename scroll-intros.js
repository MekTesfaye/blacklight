/* Homepage scroll intros: lock-on, line draw, staggered rise, photo reveal,
   and heading emphasis. Start states are gated by html.scroll-intros, set in
   the document head only when motion is allowed. Each intro fires once.
   The hero and the event counters are left alone. */
(() => {
  const root = document.documentElement;

  const fallback = () => {
    root.classList.remove('scroll-intros');
    root.classList.add('intros-static');
    root.setAttribute('data-intros-ready', '');
  };

  /* Brackets are part of the settled state, so reduced-motion visitors get them too. */
  const lockTargets = document.querySelectorAll('.work-item > .shot, .case > .shot, .about .portrait');
  lockTargets.forEach((el) => el.classList.add('intro-lock'));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fallback();
    return;
  }

  if (!('IntersectionObserver' in window)) {
    fallback();
    return;
  }

  root.classList.add('scroll-intros');
  root.classList.remove('intros-static');

  const once = (elements, callback, options) => {
    const list = [...elements].filter(Boolean);
    if (!list.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        callback(entry.target);
      });
    }, options);
    list.forEach((el) => io.observe(el));
  };

  /* Thin seams need a looser threshold; larger blocks use ~35% in view,
     with a little bottom margin so the intro is not still waiting at the fold. */
  const blockOpts = { threshold: 0.35, rootMargin: '0px 0px -8% 0px' };
  const thinOpts = { threshold: 0.01, rootMargin: '0px 0px -12% 0px' };
  /* threshold 0: clip-path on the figure can shrink the observed intersection ratio. */
  const photoOpts = { threshold: 0, rootMargin: '0px 0px -10% 0px' };

  const seams = document.querySelectorAll('.section > .container > .seam, .band > .container > .seam, .case > .seam');
  seams.forEach((el) => el.classList.add('seam-intro'));
  once(seams, (el) => el.classList.add('is-drawn'), thinOpts);

  const photos = document.querySelectorAll('.work-item > .shot, .case > .shot, .about .portrait');
  photos.forEach((el) => {
    el.classList.add('intro-photo', 'intro-lock');
  });
  once(photos, (el) => {
    el.classList.add('is-revealed', 'is-locked');
  }, photoOpts);

  const heads = document.querySelectorAll('#work-head, #blog-head');
  heads.forEach((el) => el.classList.add('intro-head'));
  once(heads, (el) => el.classList.add('is-in'), blockOpts);

  const markRise = (els) => {
    [...els].forEach((el, i) => {
      el.classList.add('intro-rise');
      el.style.setProperty('--intro-delay', `${i * 90}ms`);
    });
  };

  /* Rise the copy under each summit photo, not the photo itself (that has
     its own reveal). The Mark Rocket text column is a single unit. */
  const summitItems = document.querySelectorAll('.summits > li');
  summitItems.forEach((li) => {
    const parts = [...li.children].filter((child) => !child.classList.contains('shot') && child.tagName !== 'DIALOG');
    markRise(parts);
    once([li], () => parts.forEach((el) => el.classList.add('is-in')), { threshold: 0.28, rootMargin: '0px 0px -8% 0px' });
  });

  const caseText = document.querySelector('.case__text');
  if (caseText) {
    markRise([caseText]);
    once([caseText], (el) => el.classList.add('is-in'), blockOpts);
  }

  const offers = [...document.querySelectorAll('.offers > .offer')];
  const lead = offers.find((el) => el.classList.contains('offer--lead'));
  const rest = offers.filter((el) => el !== lead);
  if (lead) {
    markRise([lead]);
    once([lead], (el) => el.classList.add('is-in'), { threshold: 0.28, rootMargin: '0px 0px -8% 0px' });
  }
  if (rest.length) {
    markRise(rest);
    once([rest[0]], () => rest.forEach((el) => el.classList.add('is-in')), { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  }

  const posts = document.querySelectorAll('.blog .post');
  markRise(posts);
  once(posts.length ? [posts[0].closest('.posts') || posts[0]] : [], (group) => {
    const items = group.classList.contains('intro-rise') ? [group] : group.querySelectorAll('.intro-rise');
    items.forEach((el) => el.classList.add('is-in'));
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  root.setAttribute('data-intros-ready', '');
})();
