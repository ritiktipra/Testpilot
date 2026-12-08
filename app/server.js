/**
 * FormGuard demo app (system under test).
 * Two modes:
 *   FORMGUARD_MODE=fixed  (default) -> validation and security done properly
 *   FORMGUARD_MODE=buggy            -> eight known defects (see docs/bug-reports.md)
 * The test suite is written against the CORRECT behaviour, so running it in
 * buggy mode shows exactly which defects the tests catch.
 */
const express = require('express');
const path = require('path');

const MODE = process.env.FORMGUARD_MODE === 'buggy' ? 'buggy' : 'fixed';
const PORT = Number(process.env.PORT || 4173);
const buggy = MODE === 'buggy';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

// BUG-06: security headers missing in buggy mode
app.use((req, res, next) => {
  if (!buggy) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:"
    );
  }
  next();
});

const users = new Map();      // email -> { name, email, password }
let messages = [];            // contact messages
let nextId = 1;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

function validateRegister(body) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name : '';
  const email = typeof body.email === 'string' ? body.email : '';
  const password = typeof body.password === 'string' ? body.password : '';

  // BUG-07: whitespace-only name accepted in buggy mode
  const nameCheck = buggy ? name : name.trim();
  if (!nameCheck) errors.name = 'Enter your full name.';
  // BUG-02: max length not enforced in buggy mode
  else if (!buggy && name.trim().length > 50) errors.name = 'Name must be 50 characters or fewer.';

  if (!email) errors.email = 'Enter your email address.';
  // BUG-01: weak email check in buggy mode (accepts "a@b")
  else if (buggy ? !email.includes('@') : !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Enter a password.';
  // BUG-03: password length not enforced server-side in buggy mode
  else if (!buggy && password.length < 8) errors.password = 'Password must be at least 8 characters.';

  return errors;
}

app.get('/app-config.js', (req, res) => {
  res.type('application/javascript').send(`window.FG_MODE = ${JSON.stringify(MODE)};`);
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', mode: MODE }));

app.post('/api/register', (req, res) => {
  const body = req.body || {};
  const errors = validateRegister(body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const email = body.email.trim().toLowerCase();
  // BUG-05: duplicate emails accepted in buggy mode
  if (!buggy && users.has(email)) {
    return res.status(409).json({ errors: { email: 'This email is already registered.' } });
  }
  const user = { id: nextId++, name: body.name.trim(), email };
  users.set(email, { ...user, password: body.password });

  // BUG-04: session cookie without HttpOnly / SameSite in buggy mode
  const cookieOpts = buggy ? {} : { httpOnly: true, sameSite: 'strict' };
  res.cookie('fg_session', `s-${user.id}`, cookieOpts);
  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

app.post('/api/contact', (req, res) => {
  const body = req.body || {};
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
  if (!message) errors.message = 'Enter a message.';
  else if (message.length > 500) errors.message = 'Message must be 500 characters or fewer.';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const saved = { id: nextId++, name, email, message };
  messages.push(saved);
  res.status(201).json(saved);
});

app.get('/api/messages', (req, res) => res.json(messages));

// test helper: reset state between tests
app.post('/api/reset', (req, res) => {
  users.clear();
  messages = [];
  res.json({ reset: true });
});

// Errors must not leak stack traces (fixed mode)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body too large.' });
  if (buggy) return res.status(500).json({ error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Something went wrong.' });
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`FormGuard running on http://localhost:${PORT} (mode: ${MODE})`));
