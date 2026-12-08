import { test, expect } from '../fixtures';
import { validUser, invalidEmails } from '../fixtures/data';

test.describe('POST /api/register', () => {
  test('201 and a user object without the password', async ({ request }) => {
    const res = await request.post('/api/register', { data: validUser });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toMatchObject({ name: validUser.name, email: validUser.email });
    expect(body).toHaveProperty('id');
    expect(body).not.toHaveProperty('password');
  });

  test('400 with a field error for each missing field', async ({ request }) => {
    const res = await request.post('/api/register', { data: {} });
    expect(res.status()).toBe(400);
    const { errors } = await res.json();
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'password']);
  });

  for (const bad of invalidEmails) {
    test(`400 for invalid email "${bad}"`, async ({ request }) => {
      const res = await request.post('/api/register', { data: { ...validUser, email: bad } });
      expect(res.status()).toBe(400);
      expect((await res.json()).errors.email).toBeTruthy();
    });
  }

  test('400 for a whitespace-only name', async ({ request }) => {
    const res = await request.post('/api/register', { data: { ...validUser, name: '   ' } });
    expect(res.status()).toBe(400);
  });

  test('400 for a name over 50 characters', async ({ request }) => {
    const res = await request.post('/api/register', { data: { ...validUser, name: 'A'.repeat(51) } });
    expect(res.status()).toBe(400);
  });

  test('400 for a password under 8 characters', async ({ request }) => {
    const res = await request.post('/api/register', { data: { ...validUser, password: 'short' } });
    expect(res.status()).toBe(400);
  });

  test('409 for a duplicate email, even with different letter case', async ({ request }) => {
    await request.post('/api/register', { data: validUser });
    const res = await request.post('/api/register', {
      data: { ...validUser, email: validUser.email.toUpperCase() },
    });
    expect(res.status()).toBe(409);
  });

  test('wrong data types are rejected, not crashed on', async ({ request }) => {
    const res = await request.post('/api/register', { data: { name: 123, email: ['a@b.com'], password: {} } });
    expect(res.status()).toBe(400);
  });
});
