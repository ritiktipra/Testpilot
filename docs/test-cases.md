# Manual test cases (executed first, then automated)

| ID | Page | Scenario | Steps | Expected | Automated in |
|----|------|----------|-------|----------|--------------|
| TC-01 | Register | Valid sign-up | Enter valid name, email, 8+ char password, submit | Success banner with the name | register.spec.ts |
| TC-02 | Register | All fields empty | Submit empty form | Three field errors, no banner | register.spec.ts |
| TC-03 | Register | Invalid emails | Try `plainaddress`, `a@b`, `user@`, `@example.com`, `user @example.com`, `user@example.` | Email error each time | register.spec.ts / API |
| TC-04 | Register | Name boundary | 50 chars, then 51 chars | 50 accepted, 51 rejected | register.spec.ts |
| TC-05 | Register | Password boundary | 7 chars, then 8 chars | 7 rejected, 8 accepted | register.spec.ts |
| TC-06 | Register | Duplicate email | Register twice with the same email | Second attempt shows "already registered" | register.spec.ts |
| TC-07 | Register | Whitespace name | Name of three spaces | Name error | register.spec.ts |
| TC-08 | Register | Keyboard only | Complete form using Tab and Enter | Success banner | register.spec.ts |
| TC-09 | Register | Accessibility | Submit empty form, inspect email field | `aria-invalid="true"` | register.spec.ts |
| TC-10 | Contact | Valid message | Send message, open Messages page | Message listed | contact.spec.ts |
| TC-11 | Contact | Empty form | Submit empty | Three errors | contact.spec.ts |
| TC-12 | Contact | Counter | Type 12 characters | "12 / 500" | contact.spec.ts |
| TC-13 | Contact | Message boundary | 500 chars, then 501 | 500 accepted, 501 rejected | contact.spec.ts |
| TC-14 | Contact | HTML input | Send `<img onerror=...>` | Shown as text, script does not run | contact.spec.ts |
| TC-15 | Security | Headers | Request any page | CSP, X-Frame-Options, nosniff, Referrer-Policy present | security.spec.ts |
| TC-16 | Security | Cookie flags | Register, inspect Set-Cookie | HttpOnly and SameSite=Strict | security.spec.ts |
| TC-17 | Security | Bad JSON | Send broken JSON | 400, no stack trace | security.spec.ts |
| TC-18 | Security | Oversized body | Send 20 KB message | 413 | security.spec.ts |
| TC-19 | Cross-browser | Core flows | Repeat TC-01, TC-10 on Chrome, Firefox, Safari (WebKit) and a Pixel 5 viewport | Same result | Playwright projects |
