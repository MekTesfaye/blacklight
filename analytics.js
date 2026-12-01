/* Site analytics. Replace the placeholder IDs below before this goes live.
   Tags do not load while the placeholders remain, so this file is safe to
   merge only after Mek sends the real IDs.

   CLARITY_ID            Microsoft Clarity project ID (short string in the tag)
   GA4_ID                Google Analytics 4 measurement ID (starts with G-)
   LINKEDIN_PARTNER_ID   LinkedIn Insight Tag partner ID (numbers only)
   LINKEDIN_CONVERSION_ID  Optional. Event-specific conversion for a successful enquiry.
*/
(() => {
  const CLARITY_ID = 'CLARITY_ID';
  const GA4_ID = 'GA4_ID';
  const LINKEDIN_PARTNER_ID = 'LINKEDIN_PARTNER_ID';
  const LINKEDIN_CONVERSION_ID = 'LINKEDIN_CONVERSION_ID';

  const STORE = 'bl-attribution';
  const OPT_KEY = 'bl-analytics-off';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'li_fat_id'];

  const isSet = (value, placeholder) =>
    typeof value === 'string' && value !== '' && value !== placeholder;

  const readOptOut = () => {
    try { return localStorage.getItem(OPT_KEY) === '1'; } catch { return false; }
  };

  const writeOptOut = (off) => {
    try {
      if (off) localStorage.setItem(OPT_KEY, '1');
      else localStorage.removeItem(OPT_KEY);
    } catch { /* private mode */ }
  };

  const loadAttribution = () => {
    try { return JSON.parse(sessionStorage.getItem(STORE) || '{}'); } catch { return {}; }
  };

  const saveAttribution = (data) => {
    try { sessionStorage.setItem(STORE, JSON.stringify(data)); } catch { /* private mode */ }
  };

  const captureAttribution = () => {
    const stored = loadAttribution();
    const params = new URLSearchParams(location.search);
    const next = { ...stored };
    let seenUtm = false;

    UTM_KEYS.forEach((key) => {
      const value = params.get(key);
      if (value) {
        next[key] = value;
        if (key !== 'li_fat_id') seenUtm = true;
      }
    });

    if (!next.landing_page) {
      next.landing_page = location.pathname + location.search;
    }
    if (!next.referrer) {
      const ref = document.referrer || '';
      if (ref && !ref.includes(location.hostname)) next.referrer = ref;
    }
    // Last-click inside the session: a new UTM set replaces the previous one.
    // li_fat_id is kept whenever present, even without a fresh UTM set.
    if (seenUtm) {
      UTM_KEYS.forEach((key) => {
        if (key === 'li_fat_id') return;
        const value = params.get(key);
        if (value) next[key] = value;
        else delete next[key];
      });
    }

    saveAttribution(next);
    return next;
  };

  const fillForm = (data) => {
    const form = document.getElementById('enquiry-form');
    if (!form) return;

    const fields = {
      utm_source: data.utm_source || '',
      utm_medium: data.utm_medium || '',
      utm_campaign: data.utm_campaign || '',
      utm_content: data.utm_content || '',
      utm_term: data.utm_term || '',
      li_fat_id: data.li_fat_id || '',
      landing_page: data.landing_page || '',
      referrer: data.referrer || '',
      page_url: location.pathname + location.search
    };

    Object.entries(fields).forEach(([name, value]) => {
      let input = form.querySelector(`input[type="hidden"][name="${name}"]`);
      if (!input) {
        input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        form.appendChild(input);
      }
      input.value = value;
    });
  };

  const pathOf = () => location.pathname.replace(/\/blacklight/, '') || '/';

  const emit = (name, params) => {
    const payload = { page_path: pathOf(), ...(params || {}) };
    if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    if (typeof window.clarity === 'function') window.clarity('event', name);
  };

  const lead = (detail) => {
    if (readOptOut()) return;
    const params = { interest: (detail && detail.interest) || '' };
    emit('generate_lead', params);
    if (typeof window.clarity === 'function') window.clarity('upgrade', 'enquiry_submit');
    if (isSet(LINKEDIN_CONVERSION_ID, 'LINKEDIN_CONVERSION_ID') && typeof window.lintrk === 'function') {
      window.lintrk('track', { conversion_id: Number(LINKEDIN_CONVERSION_ID) || LINKEDIN_CONVERSION_ID });
    }
  };

  const labelOf = (el) => (el.innerText || el.getAttribute('aria-label') || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 80);

  const ctaClick = (el) => {
    if (readOptOut()) return;
    emit('cta_click', {
      cta_text: labelOf(el),
      cta_link: el.getAttribute('href') || el.getAttribute('type') || '',
      cta_interest: el.dataset.interest || ''
    });
  };

  const isCta = (el) => {
    if (!el || el.closest('#analytics-opt-out, #analytics-opt-in')) return false;
    if (el.matches('a.btn, button.btn, a.contact__link')) return true;
    if (el.matches('a[href*="#contact"]')) return true;
    return false;
  };

  const bindCtas = () => {
    document.addEventListener('click', (event) => {
      const el = event.target.closest('a, button');
      if (!isCta(el)) return;
      ctaClick(el);
    });
  };

  const paintPrivacyControls = () => {
    const status = document.getElementById('analytics-status');
    const offBtn = document.getElementById('analytics-opt-out');
    const onBtn = document.getElementById('analytics-opt-in');
    if (!status && !offBtn && !onBtn) return;
    const off = readOptOut();
    if (status) {
      status.hidden = false;
      status.textContent = off
        ? 'Your visits on this browser are not being measured.'
        : 'Your visits on this browser are being measured.';
    }
    if (offBtn) offBtn.hidden = off;
    if (onBtn) onBtn.hidden = !off;
  };

  const bindPrivacyControls = () => {
    const offBtn = document.getElementById('analytics-opt-out');
    const onBtn = document.getElementById('analytics-opt-in');
    if (offBtn) {
      offBtn.addEventListener('click', () => {
        writeOptOut(true);
        location.reload();
      });
    }
    if (onBtn) {
      onBtn.addEventListener('click', () => {
        writeOptOut(false);
        paintPrivacyControls();
        location.reload();
      });
    }
  };

  const loadClarity = (id) => {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.clarity.ms/tag/' + id;
    document.head.appendChild(script);
  };

  const loadGa4 = (id) => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // config is still the reliable way to send a page_view on a static site.
    window.gtag('config', id, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
  };

  const loadLinkedIn = (partnerId) => {
    window._linkedin_partner_id = partnerId;
    window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    window._linkedin_data_partner_ids.push(partnerId);
    window.lintrk = window.lintrk || function () { window.lintrk.q.push(arguments); };
    window.lintrk.q = window.lintrk.q || [];
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
    document.head.appendChild(script);
  };

  const params = new URLSearchParams(location.search);
  if (params.get('analytics') === 'off') writeOptOut(true);
  if (params.get('analytics') === 'on') writeOptOut(false);

  const attribution = captureAttribution();
  const prepareForm = () => fillForm(attribution);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prepareForm);
  else prepareForm();

  window.blTrack = { lead, optOut: () => { writeOptOut(true); }, optedOut: readOptOut };

  bindCtas();
  bindPrivacyControls();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintPrivacyControls);
  else paintPrivacyControls();

  if (readOptOut()) return;

  if (isSet(CLARITY_ID, 'CLARITY_ID')) loadClarity(CLARITY_ID);
  if (isSet(GA4_ID, 'GA4_ID')) loadGa4(GA4_ID);
  if (isSet(LINKEDIN_PARTNER_ID, 'LINKEDIN_PARTNER_ID')) loadLinkedIn(LINKEDIN_PARTNER_ID);
})();
