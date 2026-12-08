# FormGuard

An automated test suite for web forms, built with **Playwright and TypeScript**. It checks form validation in the browser, validates the API behind the forms, and runs a set of basic security checks.

The tests run against a small demo app that lives in this repository, so results are repeatable and do not depend on any third-party website. The demo app has a **fixed** mode (everything works correctly) and a **buggy** mode (eight known defects are switched on). The suite passes on the first and fails on the second, which shows that the tests catch real problems.

## At a glance

| | |
|---|---|
| Automated tests | 43 unique tests (103 executions across 4 browser configurations) |
| UI tests | 20 scenarios, each run on Chromium, Firefox, WebKit and a Pixel 5 mobile viewport |
| API tests | 17 |
| Security checks | 6 |
| Seeded defects | 8, in buggy mode |
| Manual test cases | 19, in `docs/test-cases.md` |
| Postman | 10 requests with test scripts |
| CI | GitHub Actions: one API job and a four-browser UI matrix |

## What is tested

**Functional and negative UI testing** (`tests/ui`)
- Required fields, invalid email formats (6 variants), whitespace-only input
- Boundary values: name at 50 and 51 characters, password at 7 and 8, message at 500 and 501
- Duplicate registration, character counter, empty states
- Keyboard-only completion and `aria-invalid` for assistive technology
- Contact message containing HTML is shown as text and never executed

**API validation** (`tests/api`)
- Status codes (201, 400, 409), error bodies per field, and that the password is never returned
- Wrong data types and case-insensitive duplicate detection

**Basic security checks** (`tests/security`)
- Security headers: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- Session cookie flags: `HttpOnly` and `SameSite=Strict`
- Malformed JSON returns 400 with no stack trace
- Oversized request body is refused with 413
- SQL-style input is stored and returned as plain text
- Server does not reveal its framework

These are basic checks that run only against the demo app. They are not a penetration test.

## Design choices

- **Page Object Model.** Locators live in `tests/pages`, so a UI change is fixed in one place.
- **Independent tests.** A fixture resets the app's in-memory state before every test.
- **Stable selectors.** Tests use `data-testid` and roles, not CSS paths.
- **Tests describe correct behaviour.** The same tests run against both modes. A failure in buggy mode points to a specific defect.
- **Single worker.** The demo app keeps state in memory, so tests run one at a time.

## Project structure

```
formguard/
├── app/                      Demo app (Express + plain HTML pages)
├── tests/
│   ├── api/                  API tests
│   ├── security/             Security checks
│   ├── ui/                   UI tests
│   ├── pages/                Page objects
│   └── fixtures/             Shared test data and state reset
├── postman/                  Postman collection
├── docs/
│   ├── test-cases.md         Manual test cases
│   └── bug-reports.md        Defect list and a sample bug report
├── .github/workflows/ci.yml  GitHub Actions pipeline
└── playwright.config.ts
```

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npx playwright install
npm test
```

| Command | What it does |
|---|---|
| `npm test` | Runs everything against the fixed app |
| `npm run test:api` | API and security tests only (no browser needed) |
| `npm run test:smoke` | Tests tagged `@smoke`, Chromium only |
| `npm run test:buggy` | Runs the suite against the buggy app |
| `npm run report` | Opens the HTML report |
| `npm start` / `npm run start:buggy` | Starts the demo app at http://localhost:4173 |

On Windows, set the mode for a single command like this: `set FORMGUARD_MODE=buggy && npx playwright test` (Command Prompt) or `$env:FORMGUARD_MODE="buggy"; npx playwright test` (PowerShell).

## Buggy mode

Eight defects can be switched on to show what the suite catches. Full details and a sample bug report are in [`docs/bug-reports.md`](docs/bug-reports.md).

| ID | Defect | Severity |
|---|---|---|
| BUG-01 | Weak email validation (`a@b` accepted) | Medium |
| BUG-02 | Name length not limited | Low |
| BUG-03 | Short passwords accepted by the API | High |
| BUG-04 | Session cookie missing `HttpOnly` and `SameSite` | High |
| BUG-05 | Duplicate emails accepted | Medium |
| BUG-06 | Security headers missing | Medium |
| BUG-07 | Whitespace-only name accepted | Low |
| BUG-08 | Stored XSS on the Messages page | High |

## Postman

Import `postman/formguard.postman_collection.json`, start the app with `npm start`, and run the collection in order. Each request has assertions on status code and response body, and the register request also checks response time.

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request:

1. An **API and security** job with no browser.
2. A **UI matrix** that runs Chromium, Firefox, WebKit and the mobile Chrome viewport as separate jobs.

The HTML report from each job is saved as a build artifact for 7 days.

## Limitations

- The app under test is a small demo, not a production system.
- Data is held in memory and lost when the server restarts.
- WebKit can be unstable on some Windows machines. The Linux CI runner is the reference environment for WebKit results.

## Author

Ritik Chauhan, B.E. Electronics & Communication Engineering
[LinkedIn](https://www.linkedin.com/in/ritik-chauhan2004) | ritiktipra2004@gmail.com
