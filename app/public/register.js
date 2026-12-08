(function () {
  const form = document.getElementById('register-form');
  const fields = ['name', 'email', 'password'];
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  // In buggy mode the client is lenient too, so bad data reaches the server.
  const buggy = window.FG_MODE === 'buggy';

  function setError(field, msg) {
    document.getElementById(field + '-error').textContent = msg || '';
    document.getElementById(field).setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function clientValidate(v) {
    const e = {};
    if (!(buggy ? v.name : v.name.trim())) e.name = 'Enter your full name.';
    else if (!buggy && v.name.trim().length > 50) e.name = 'Name must be 50 characters or fewer.';
    if (!v.email) e.email = 'Enter your email address.';
    else if (buggy ? !v.email.includes('@') : !EMAIL_RE.test(v.email)) e.email = 'Enter a valid email address.';
    if (!v.password) e.password = 'Enter a password.';
    else if (!buggy && v.password.length < 8) e.password = 'Password must be at least 8 characters.';
    return e;
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const success = document.getElementById('success');
    success.classList.add('hidden');
    const values = Object.fromEntries(fields.map((f) => [f, document.getElementById(f).value]));
    const errors = clientValidate(values);
    fields.forEach((f) => setError(f, errors[f]));
    if (Object.keys(errors).length) return;

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) {
      fields.forEach((f) => setError(f, data.errors && data.errors[f]));
      return;
    }
    success.textContent = 'Account created for ' + data.name + '.';
    success.classList.remove('hidden');
    form.reset();
  });
})();
