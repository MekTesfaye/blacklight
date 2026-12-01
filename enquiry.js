/* Enquiry form: sends to Mek's inbox through FormSubmit, so no email address appears on the page.
   Each Get in touch or Talk about this button carries data-interest; it tags the email subject and starts the message.
   A visit from a blog post (?interest=...&from=blog) also swaps the contact heading for the post's ask. */
(() => {
  const ENDPOINT = 'https://formsubmit.co/ajax/9abb9cd76aea325fcc3a51e669157473';
  const LINKEDIN = 'https://www.linkedin.com/in/mekdim-tesfaye';
  const OK = 'Thanks, I’ll be in touch soon.';
  const ERR = ['Sorry, that didn’t send. Please try again in a moment, or ', 'message me on LinkedIn', '.'];
  // FormSubmit answers this way when the inbox has not confirmed the form yet: nothing reaches Mek, so say so.
  const INACTIVE = ['Sorry, this form isn’t switched on yet, so your message didn’t reach me. Please ', 'message me on LinkedIn', ' instead.'];
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const BLOG_HEADS = {
    'Marketing strategy and consulting': 'Send me your opening paragraph.',
    'Conferences and events': 'Send me your shortlist.',
    'Talent attraction': 'Send me your role ad.'
  };
  const CONTACT_HEADS = {
    'Avalon 2027': 'Tell me about your Avalon plans.'
  };
  const PRESETS = {
    'General enquiry': '',
    'Marketing strategy and consulting': 'I’d like to talk about marketing strategy.',
    'Branding for new entrants': 'I’d like to talk about branding for new entrants.',
    'Digital presence': 'I’d like to talk about our digital presence.',
    'Conferences and events': 'I’d like to talk about an upcoming conference.',
    'Talent attraction': 'I’d like to talk about attracting engineers.',
    'Avalon 2027': 'I’d like to talk about our Avalon plans.'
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
    if (Array.isArray(text)) {
      const link = document.createElement('a');
      link.href = LINKEDIN;
      link.textContent = text[1];
      status.replaceChildren(text[0], link, text[2]);
    } else {
      status.textContent = text;
    }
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

  const head = document.querySelector('[data-contact-head]');
  const defaultHead = head ? head.textContent : '';

  const applyInterest = (value, opts = {}) => {
    value = value || '';
    interest.value = value;
    subject.value = value ? `${subject.dataset.base}: ${value}` : subject.dataset.base;
    const current = message.value.trim();
    if (!current || Object.values(PRESETS).includes(current) || current === 'Here is what I would like feedback on:') {
      // from=blog keeps the interest tag but does not use the service-sheet preset,
      // so a reader asked to paste copy is not given "I'd like to book a strategy call."
      message.value = opts.from === 'blog' ? 'Here is what I would like feedback on:' : (PRESETS[value] || '');
    }
    if (head) {
      if (opts.from === 'blog' && BLOG_HEADS[value]) head.textContent = BLOG_HEADS[value];
      else if (CONTACT_HEADS[value]) head.textContent = CONTACT_HEADS[value];
      else head.textContent = defaultHead;
    }
  };

  document.querySelectorAll('a[href="#contact"][data-interest]').forEach((link) => {
    link.addEventListener('click', () => applyInterest(link.dataset.interest || ''));
  });

  const params = new URLSearchParams(location.search);
  const fromQuery = params.get('interest');
  if (fromQuery) applyInterest(fromQuery, { from: params.get('from') });
  else if (interest.value) applyInterest(interest.value);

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
      if (text.includes('activat')) {
        say(INACTIVE, false);
        send.disabled = false;
        return;
      }
      const ok = res.ok && (data.success === true || data.success === 'true' || text.includes('submitted'));
      if (!ok) throw new Error('not sent');
      done();
      if (window.blTrack && typeof window.blTrack.lead === 'function') {
        window.blTrack.lead({ interest: interest.value || '' });
      }
    } catch {
      say(ERR, false);
      send.disabled = false;
    }
  });
})();
