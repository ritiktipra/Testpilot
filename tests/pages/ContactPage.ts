import { Page, Locator } from '@playwright/test';

export class ContactPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly message: Locator;
  readonly submit: Locator;
  readonly success: Locator;
  readonly counter: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('contact-name');
    this.email = page.getByTestId('contact-email');
    this.message = page.getByTestId('contact-message');
    this.submit = page.getByTestId('contact-submit');
    this.success = page.getByTestId('contact-success');
    this.counter = page.getByTestId('counter');
  }

  async open() {
    await this.page.goto('/contact.html');
  }

  error(field: 'name' | 'email' | 'message'): Locator {
    return this.page.getByTestId(`contact-${field}-error`);
  }

  async fillAndSubmit(data: { name?: string; email?: string; message?: string }) {
    await this.name.fill(data.name ?? '');
    await this.email.fill(data.email ?? '');
    await this.message.fill(data.message ?? '');
    await this.submit.click();
  }
}
