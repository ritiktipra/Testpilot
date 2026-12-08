import { test, expect } from '../fixtures';
import { ContactPage } from '../pages/ContactPage';
import { validUser, longMessage, xssPayloads } from '../fixtures/data';

test.describe('Contact form and messages page', () => {
  let contact: ContactPage;

  test.beforeEach(async ({ page }) => {
    contact = new ContactPage(page);
    await contact.open();
  });

  test('sends a valid message and shows it on the Messages page @smoke', async ({ page }) => {
    await contact.fillAndSubmit({ name: validUser.name, email: validUser.email, message: 'Hello, testing the form.' });
    await expect(contact.success).toBeVisible();

    await page.goto('/messages.html');
    await expect(page.getByTestId('message-item')).toContainText('Hello, testing the form.');
  });

  test('shows errors when the form is empty', async () => {
    await contact.fillAndSubmit({});
    await expect(contact.error('name')).toHaveText('Enter your name.');
    await expect(contact.error('email')).toHaveText('Enter a valid email address.');
    await expect(contact.error('message')).toHaveText('Enter a message.');
  });

  test('character counter follows what is typed', async () => {
    await contact.message.fill('twelve chars');
    await expect(contact.counter).toHaveText('12 / 500');
  });

  test('boundary: 500 characters accepted, 501 rejected', async () => {
    await contact.fillAndSubmit({ name: 'Ritik', email: validUser.email, message: 'x'.repeat(500) });
    await expect(contact.success).toBeVisible();

    await contact.open();
    await contact.fillAndSubmit({ name: 'Ritik', email: validUser.email, message: longMessage });
    await expect(contact.error('message')).toHaveText('Message must be 500 characters or fewer.');
  });

  test('HTML in a message is shown as text and never executed', async ({ page }) => {
    for (const payload of xssPayloads) {
      await request(page, payload);
    }
    await page.goto('/messages.html');
    await expect(page.getByTestId('message-item')).toHaveCount(xssPayloads.length);
    const executed = await page.evaluate(() => (window as unknown as { __xss?: number }).__xss);
    expect(executed).toBeUndefined();
    await expect(page.getByTestId('message-item').first()).toContainText('<img');
  });

  test('empty Messages page tells the user what to do next', async ({ page }) => {
    await page.goto('/messages.html');
    await expect(page.getByTestId('empty')).toHaveText('No messages yet.');
  });
});

async function request(page: import('@playwright/test').Page, message: string) {
  const res = await page.request.post('/api/contact', {
    data: { name: 'Tester', email: 'tester@example.com', message },
  });
  expect(res.status()).toBe(201);
}
