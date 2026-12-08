import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly success: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('name');
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('submit');
    this.success = page.getByTestId('success');
  }

  async open() {
    await this.page.goto('/register.html');
  }

  error(field: 'name' | 'email' | 'password'): Locator {
    return this.page.getByTestId(`${field}-error`);
  }

  async fillAndSubmit(data: { name?: string; email?: string; password?: string }) {
    await this.name.fill(data.name ?? '');
    await this.email.fill(data.email ?? '');
    await this.password.fill(data.password ?? '');
    await this.submit.click();
  }
}
