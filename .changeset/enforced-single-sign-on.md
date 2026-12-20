---
"@fundusstack/service-platform": minor
---

While an organization enforces single sign-on, `POST /auth/sign-ins` mails an email code only to break-glass users and answers everyone else the same `201`; a code sent before enforcement no longer verifies for a user who is not break-glass (`422` like a wrong code). Sessions of break-glass users have `isBreakGlass: true`.
