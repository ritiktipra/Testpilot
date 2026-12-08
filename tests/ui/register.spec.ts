import { test, expect } from '../fixtures';
import { RegisterPage } from '../pages/RegisterPage';
import { validUser, longName, invalidEmails } from '../fixtures/data';

test.describe('Registration form', () => {
  let register: RegisterPage;

  test.beforeEach(async ({ page }) => {
    register = new RegisterPage(page);
    await register.open();
  });

  test('registers with valid details @smoke', async () => {
    await register.fillAndSubmit(validUser);
    await expect(register.success).toContainText(validUser.name);
  });

  test('shows an error for every empty required field', async () => {
    await register.fillAndSubmit({});
    await expect(register.error('name')).toHaveText('Enter your full name.');
    await expect(register.error('email')).toHaveText('Enter your email address.');
    await expect(register.error('password')).toHaveText('Enter a password.');
    await expect(register.success).toBeHidden();
  });

  for (const bad of invalidEmails) {
    test(`rejects invalid email "${bad}"`, async () => {
      await register.fillAndSubmit({ ...validUser, email: bad });
      await expect(register.error('email')).toHaveText('Enter a valid email address.');
      await expect(register.success).toBeHidden();
    });
  }

  test('rejects a whitespace-only name', async () => {
    await register.fillAndSubmit({ ...validUser, name: '   ' });
    await expect(register.error('name')).toHaveText('Enter your full name.');
  });

  test('boundary: name of 50 characters is accepted, 51 is rejected', async () => {
    await register.fillAndSubmit({ ...validUser, name: 'A'.repeat(50) });
    await expect(register.success).toBeVisible();

    await register.open();
    await register.fillAndSubmit({ ...validUser, email: 'second@example.com', name: longName });
    await expect(register.error('name')).toHaveText('Name must be 50 characters or fewer.');
  });

  test('boundary: password of 8 characters is accepted, 7 is rejected', async () => {
    await register.fillAndSubmit({ ...validUser, password: '1234567' });
    await expect(register.error('password')).toHaveText('Password must be at least 8 characters.');

    await register.fillAndSubmit({ ...validUser, password: '12345678' });
    await expect(register.success).toBeVisible();
  });

  test('blocks a second registration with the same email', async ({ page }) => {
    await register.fillAndSubmit(validUser);
    await expect(register.success).toBeVisible();

    await register.open();
    await register.fillAndSubmit(validUser);
    await expect(register.error('email')).toHaveText('This email is already registered.');
  });

  test('marks invalid fields for assistive technology (aria-invalid)', async () => {
    await register.fillAndSubmit({});
    await expect(register.email).toHaveAttribute('aria-invalid', 'true');
  });

  test('can be completed with the keyboard only', async ({ page }) => {
    await register.name.focus();
    await page.keyboard.type(validUser.name);
    await page.keyboard.press('Tab');
    await page.keyboard.type(validUser.email);
    await page.keyboard.press('Tab');
    await page.keyboard.type(validUser.password);
    await page.keyboard.press('Enter');
    await expect(register.success).toBeVisible();
  });
});
