# Resume wording for this project

Use these only after you have run the project yourself (`npm test` and `npm run test:buggy`) and can explain each part.

**FormGuard: Form Validation and Security Test Suite** (Playwright, TypeScript, Postman, GitHub Actions)

- Built a Playwright + TypeScript suite using the Page Object Model with 40+ UI and API tests covering required fields, invalid input, boundary values and duplicate handling.
- Ran the UI tests on Chromium, Firefox, WebKit and a mobile viewport, and set up GitHub Actions to run them on every push with the HTML report saved as an artifact.
- Wrote API tests with Playwright's request context and a matching Postman collection with assertions on status codes, error bodies and response time.
- Added basic security checks for response headers, cookie flags, error leakage, request size limits and unescaped HTML in user input.
- Prepared manual test cases and defect reports, and seeded 8 known defects into a "buggy" build to confirm the suite catches them (11 API/security tests fail on it).

Check the "40+" figure after your own run (`npx playwright test --list` shows the count) and edit it to match.
