/* Enquiry form: sends to Mek's inbox through FormSubmit, so no email address appears on the page.
   Each Book a call button carries data-interest; it tags the email subject and starts the message. */
(() => {
  const ENDPOINT = 'https://formsubmit.co/ajax/9abb9cd76aea325fcc3a51e669157473';
  const OK = 'Thanks, we’ll be in touch soon.';
  const ERR = 'Sorry, that didn’t send. Please try again in a moment.';
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PRESETS = {
    'Intro call': 'I’d like to book an intro call.',
    'Marketing strategy and consulting': 'I’d like to book a strategy call.',
    'Branding for new entrants': 'I’d like to talk about branding for new entrants.',
    'Digital presence': 'I’d like to talk about our digital presence.',
    'Conferences and events': 'I’d like to talk about an upcoming conference.',
    'Talent attraction': 'I’d like to talk about attracting engineers.'
  };

  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const honey = form.querySelector('[name=_honey]');
  const subject = form.querySelector('[name=_subject]');
  const interest = form.querySelector('[name=interest]');
  const message = form.querySelector('[name=message]');
  const contact = form.querySelector('[name=email_or_phone]');
  const status = form.querySelector('.enquiry-msg');
  const send = form.querySelector('[type=submit]');

  const say = (text, ok) => {
    status.hidden = false;
    status.textContent = text;
    status.classList.toggle('is-ok', ok);
    status.classList.toggle('is-err', !ok);
  };

  const done = () => {
    say(OK, true);
    send.hidden = true;
    form.querySelectorAll('input:not([type=hidden]), textarea, button').forEach((el) => { el.disabled = true; });
  };

  const kindOf = (value) => {
    if (EMAIL.test(value)) return 'email';
    const digits = value.replace(/\D/g, '');
    if (digits.length >= 8 && digits.length <= 15 && /^[+]?[\d\s().-]+$/.test(value)) return 'phone';
    return null;
  };

  const applyInterest = (value, opts = {}) => {
    value = value || '';
    interest.value = value;
    subject.value = value ? `${subject.dataset.base}: ${value}` : subject.dataset.base;
    const current = message.value.trim();
    if (!current || Object.values(PRESETS).includes(current)) {
      // from=blog keeps the interest tag but does not use the service-sheet preset,
      // so a reader asked to paste copy is not given "I'd like to book a strategy call."
      message.value = opts.from === 'blog' ? 'Here is what I would like feedback on:' : (PRESETS[value] || '');
    }
  };

  document.querySelectorAll('a[href="#contact"][data-interest]').forEach((link) => {
    link.addEventListener('click', () => applyInterest(link.dataset.interest || ''));
  });

  const params = new URLSearchParams(location.search);
  const fromQuery = params.get('interest');
  if (fromQuery) applyInterest(fromQuery, { from: params.get('from') });

  form.querySelectorAll('[required]').forEach((field) => {
    field.addEventListener('input', () => field.setCustomValidity(''));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.disabled) return;

    for (const field of form.querySelectorAll('[required]')) {
      field.value = field.value.trim();
      if (!field.value) {
        field.setCustomValidity('Please fill in this field.');
        field.reportValidity();
        say('Please fill in the required fields.', false);
        field.focus();
        return;
      }
      field.setCustomValidity('');
    }

    const reach = contact.value.trim();
    const kind = kindOf(reach);
    if (!kind) {
      contact.setCustomValidity('Please enter an email address or a phone number.');
      contact.reportValidity();
      say('Please enter an email address or a phone number.', false);
      contact.focus();
      return;
    }

    // A bot filled the hidden field: look sent, send nothing.
    if (honey.value) { done(); return; }

    send.disabled = true;
    const body = {};
    new FormData(form).forEach((value, key) => { if (key !== '_honey') body[key] = value; });
    if (kind === 'email') { body.email = reach; body._replyto = reach; }

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      const text = String(data.message || '').toLowerCase();
      const ok = res.ok && (data.success === true || data.success === 'true' || text.includes('submitted') || text.includes('activat'));
      if (!ok) throw new Error('not sent');
      done();
    } catch {
      say(ERR, false);
      send.disabled = false;
    }
  });
})();
