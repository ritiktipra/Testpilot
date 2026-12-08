(function () {
  const form = document.getElementById('contact-form');
  const msg = document.getElementById('c-message');
  const counter = document.getElementById('counter');
  const map = { name: 'c-name', email: 'c-email', message: 'c-message' };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

  msg.addEventListener('input', () => { counter.textContent = msg.value.length + ' / 500'; });

  function setError(key, text) {
    document.getElementById(map[key] + '-error').textContent = text || '';
    document.getElementById(map[key]).setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    document.getElementById('c-success').classList.add('hidden');
    const body = {
      name: document.getElementById('c-name').value,
      email: document.getElementById('c-email').value,
      message: msg.value,
    };
    const errors = {};
    if (!body.name.trim()) errors.name = 'Enter your name.';
    if (!EMAIL_RE.test(body.email.trim())) errors.email = 'Enter a valid email address.';
    if (!body.message.trim()) errors.message = 'Enter a message.';
    else if (body.message.trim().length > 500) errors.message = 'Message must be 500 characters or fewer.';
    Object.keys(map).forEach((k) => setError(k, errors[k]));
    if (Object.keys(errors).length) return;

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      document.getElementById('c-success').classList.remove('hidden');
      form.reset();
      counter.textContent = '0 / 500';
    } else {
      const data = await res.json();
      Object.keys(map).forEach((k) => setError(k, data.errors && data.errors[k]));
    }
  });
})();
