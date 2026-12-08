# FormGuard

A Playwright + TypeScript test suite for form validation, API validation and basic security checks.
It runs against a small demo app that ships in this repo, so the tests are stable and do not depend on someone else's website.

The demo app has two modes:

- **fixed** (default): validation and security work properly. The whole suite passes.
- **buggy**: eight known defects are switched on (see `docs/bug-reports.md`). The suite fails on exactly those defects, which shows that the tests catch real problems.

## What is covered

| Area | Where | Notes |
|------|-------|-------|
| Functional and negative UI tests | `tests/ui` | Page Object Model, required fields, invalid emails, boundary values, duplicate email, keyboard-only use, aria-invalid |
| Cross-browser | `playwright.config.ts` | Chromium, Firefox, WebKit and a Pixel 5 viewport |
| API validation | `tests/api` | Status codes, error bodies, wrong data types, duplicate handling |
| Basic security checks | `tests/security` | Security headers, cookie flags, stack trace leakage, body size limit, SQL-style input, HTML in input |
| Postman | `postman/` | Same endpoints, with test scripts, for the Collection Runner or Newman |
| Manual testing | `docs/test-cases.md`, `docs/bug-reports.md` | Test cases and written defect reports |
| CI | `.github/workflows/ci.yml` | GitHub Actions: API job plus a browser matrix, HTML report uploaded as an artifact |

## Run it

```bash
npm install
npx playwright install        # downloads the browsers
npm test                      # everything, against the fixed app (starts the server itself)
npm run test:api              # API + security only, no browser needed
npm run test:smoke            # tests tagged @smoke, Chromium only
npm run test:buggy            # run against the buggy app and see the defects being caught
npm run report                # open the HTML report
```

To use the app by hand: `npm start` (or `npm run start:buggy`) and open http://localhost:4173.

For Postman, import `postman/formguard.postman_collection.json`, start the app, and run the collection.

## Notes

- The security tests only target the app in this repo. They are basic checks, not a penetration test.
- The app keeps state in memory. A fixture resets it before each test, so tests do not depend on each other.
- Tests run on one worker because they share that in-memory state.
