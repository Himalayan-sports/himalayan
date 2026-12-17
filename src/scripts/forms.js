// Join request form: validation, age check, honeypot, double-submit guard, POST to Apps Script.
const form = document.querySelector('#join-form');

if (form) {
  const scriptUrl = form.dataset.appsScriptUrl || '';
  const minAge = Number(form.dataset.minAge) || 18;
  const button = form.querySelector('button[type="submit"]');
  const live = form.querySelector('[data-form-status]');
  let sending = false;
  form.noValidate = true; // our own messages replace the browser's pop-ups (without JavaScript the form cannot send anyway)

  const messages = {};
  form.querySelectorAll('[data-message]').forEach((el) => (messages[el.dataset.message] = el));
  const showMessage = (name) => {
    Object.values(messages).forEach((el) => (el.hidden = true));
    if (name && messages[name]) messages[name].hidden = false;
  };

  const errorFor = (field) => {
    const v = field.validity;
    if (v.valueMissing) {
      if (field.type === 'checkbox') return 'Please agree to continue.';
      return field.tagName === 'SELECT' ? 'Please choose an option.' : 'Please fill in this field.';
    }
    if (v.typeMismatch) return field.type === 'email' ? 'Please enter a valid email address.' : 'Please check this value.';
    if (v.rangeUnderflow || v.rangeOverflow || v.badInput) return 'Please enter a valid number.';
    if (field.name === 'age' && field.value !== '' && Number(field.value) < minAge) return `Under ${minAge}? Please contact the club officials.`;
    return '';
  };

  const setError = (field, text) => {
    const wrap = field.closest('.field, .check');
    let note = wrap.querySelector('.field__error');
    if (!text) {
      note?.remove();
      field.removeAttribute('aria-invalid');
      return;
    }
    if (!note) {
      note = document.createElement('p');
      note.className = 'field__error';
      note.id = `${field.id}-error`;
      wrap.appendChild(note);
    }
    note.textContent = text;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), note.id].filter((v, i, a) => v && a.indexOf(v) === i).join(' '));
  };

  const fields = [...form.querySelectorAll('input, select, textarea')].filter((f) => !f.closest('.hp'));
  fields.forEach((f) => {
    // The age message shows as soon as a number under the minimum is typed.
    f.addEventListener('input', () => (f.hasAttribute('aria-invalid') || f.name === 'age') && setError(f, errorFor(f)));
    f.addEventListener('change', () => f.hasAttribute('aria-invalid') && setError(f, errorFor(f)));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return; // double-submit prevention
    showMessage(null);

    // Honeypot: bots fill the hidden field. Pretend it worked and send nothing.
    if (form.elements.website && form.elements.website.value) {
      showMessage('success');
      return;
    }

    // Field validation, with messages next to each field.
    let firstBad = null;
    let bad = 0;
    fields.forEach((f) => {
      const text = errorFor(f);
      setError(f, text);
      if (text) {
        bad += 1;
        firstBad ||= f;
      }
    });
    if (bad) {
      if (live) live.textContent = `${bad} ${bad === 1 ? 'field needs' : 'fields need'} your attention.`;
      firstBad.focus();
      return;
    }

    // Under-18 requests stop above (errorFor, age field). The server repeats the check.
    const age = Number(form.elements.age.value);

    if (!scriptUrl) {
      showMessage('notconnected');
      return;
    }

    const data = new FormData(form);
    const payload = {
      action: 'joinRequest',
      name: data.get('name').trim(),
      age,
      email: data.get('email').trim(),
      phone: data.get('phone').trim(),
      sport: data.get('sport'),
      team: data.get('team'),
      yearsPlayed: Number(data.get('yearsPlayed')),
      level: data.get('level'),
      consent: true,
      website: '',
    };

    sending = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) throw new Error('request failed');
      form.reset();
      showMessage('success');
    } catch {
      showMessage('error');
    } finally {
      sending = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  });
}
