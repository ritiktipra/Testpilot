import { test, expect } from '../fixtures';

test.describe('Contact API', () => {
  test('POST 201 then GET returns the saved message', async ({ request }) => {
    const post = await request.post('/api/contact', {
      data: { name: 'Ritik', email: 'r@example.com', message: 'Hi there' },
    });
    expect(post.status()).toBe(201);

    const list = await (await request.get('/api/messages')).json();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: 'Ritik', message: 'Hi there' });
  });

  test('POST 400 when the message is empty', async ({ request }) => {
    const res = await request.post('/api/contact', { data: { name: 'Ritik', email: 'r@example.com', message: '  ' } });
    expect(res.status()).toBe(400);
    expect((await res.json()).errors.message).toBe('Enter a message.');
  });

  test('POST 400 when the message is over 500 characters', async ({ request }) => {
    const res = await request.post('/api/contact', {
      data: { name: 'Ritik', email: 'r@example.com', message: 'x'.repeat(501) },
    });
    expect(res.status()).toBe(400);
  });

  test('health endpoint reports status ok', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
    expect((await res.json()).status).toBe('ok');
  });
});
