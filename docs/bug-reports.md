# Defects in buggy mode

Start the app with `npm run start:buggy` (or run `npm run test:buggy`) to reproduce these.
The tests assert the correct behaviour, so each defect below shows up as a failing test.

| ID | Area | Severity | What happens | Expected | Caught by |
|----|------|----------|--------------|----------|-----------|
| BUG-01 | Registration | Medium | Emails such as `a@b` and `user@` are accepted | Only addresses with a valid domain are accepted | `register.api.spec.ts` (invalid email cases), `register.spec.ts` |
| BUG-02 | Registration | Low | A 51+ character name is accepted | Names over 50 characters are rejected | API and UI boundary tests |
| BUG-03 | Registration | High | Passwords under 8 characters accepted by the API | Rejected with a 400 and a field error | `register.api.spec.ts` |
| BUG-04 | Security | High | Session cookie has no `HttpOnly` or `SameSite` flag | Cookie is `HttpOnly; SameSite=Strict` | `security.spec.ts` |
| BUG-05 | Registration | Medium | The same email can register repeatedly | Second attempt returns 409 | API and UI duplicate tests |
| BUG-06 | Security | Medium | Security headers are missing (CSP, X-Frame-Options, nosniff, Referrer-Policy) | All four are sent on every page | `security.spec.ts` |
| BUG-07 | Registration | Low | A name made only of spaces is accepted | Rejected as empty | API and UI whitespace tests |
| BUG-08 | Security | High | Stored XSS: HTML in a contact message runs on the Messages page | Message shown as plain text | `contact.spec.ts` (needs a browser) |

## Sample report (BUG-03)

**Title:** Registration API accepts passwords shorter than 8 characters
**Environment:** FormGuard, buggy mode, Node 20
**Steps:** 1. `POST /api/register` with `{"name":"Ritik","email":"r@example.com","password":"abc"}`
**Actual:** `201 Created`
**Expected:** `400` with `errors.password = "Password must be at least 8 characters."`
**Impact:** Users can create accounts with trivially guessable passwords. The UI check can be bypassed by calling the API directly.
