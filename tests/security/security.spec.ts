import { test, expect } from '../fixtures';
import { validUser } from '../fixtures/data';

// Basic, non-intrusive checks that run only against the demo app in this repo.
test.describe('Basic security checks', () => {
  test('pages send the expected security headers', async ({ request }) => {
    const res = await request.get('/index.html');
    const h = res.headers();
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['referrer-policy']).toBe('no-referrer');
    expect(h['content-security-policy']).toContain("default-src 'self'");
  });

  test('server does not advertise its framework', async ({ request }) => {
    const res = await request.get('/index.html');
    expect(res.headers()['x-powered-by']).toBeUndefined();
  });

  test('session cookie is HttpOnly and SameSite=Strict', async ({ request }) => {
    const res = await request.post('/api/register', { data: validUser });
    const setCookie = res.headers()['set-cookie'] ?? '';
    expect(setCookie).toContain('fg_session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Strict');
  });

  test('malformed JSON returns 400 without a stack trace', async ({ request }) => {
    const res = await request.post('/api/register', {
      headers: { 'Content-Type': 'application/json' },
      data: '{"name": ',
    });
    expect(res.status()).toBe(400);
    const text = await res.text();
    expect(text).not.toContain('at ');
    expect(text).not.toContain('node_modules');
  });

  test('oversized body is refused with 413', async ({ request }) => {
    const res = await request.post('/api/contact', {
      data: { name: 'a', email: 'a@example.com', message: 'x'.repeat(20000) },
    });
    expect(res.status()).toBe(413);
  });

  test('SQL-style input is treated as plain text', async ({ request }) => {
    const res = await request.post('/api/contact', {
      data: { name: "Robert'); DROP TABLE users;--", email: 'bob@example.com', message: "1' OR '1'='1" },
    });
    expect(res.status()).toBe(201);
    const list = await (await request.get('/api/messages')).json();
    expect(list[0].message).toBe("1' OR '1'='1");
  });
});
