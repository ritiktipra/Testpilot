import { test as base, expect } from '@playwright/test';

// Resets the demo app's in-memory state before every test so tests stay independent.
export const test = base.extend<{ cleanState: void }>({
  cleanState: [
    async ({ request }, use) => {
      await request.post('/api/reset');
      await use();
    },
    { auto: true },
  ],
});

export { expect };
