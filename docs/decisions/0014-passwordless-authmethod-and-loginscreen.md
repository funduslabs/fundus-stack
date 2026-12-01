# 0014: Passwordless AuthMethod and LoginScreen

- Status: accepted
- Date: 2026-12-02
- Amends: [0003](./0003-shared-auth-and-ui.md) (`AuthMethod`, `AuthProvider`, `Session`, `LoginScreen`)
- Follows from: [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §3.3–3.5 and its consequences

## Context

G-0012 §3.3–3.4 removed passwords from the stack. The platform stores no
passwords, for users or operators. Signing in sends a 6-digit one-time code
to the email address (a code, not a link, because the mail scanners of large
organisations open links). MFA is an authenticator app (TOTP) with
single-use recovery codes: always for operators and break-glass accounts,
optional for users unless a tenant requires it. SSO sign-ins through a login
connector leave MFA to the identity provider, and where a connector enforces
SSO only break-glass accounts sign in with an email code. Sign-in and MFA
management accept only a browser session (§3.5).

`service-platform` already implements this as the interaction API
`/auth/sign-ins` (ADR 0010): `createSignIn` answers `code_sent` for every
address, `verify-email-code` completes the sign-in or moves it to
`mfa_required` or `mfa_enrollment_required`, `enroll-mfa` (with the
factor's `name`) returns the authenticator's `otpauth://` URI once,
`verify-mfa` takes an authenticator code or a recovery code (10 base32
characters, written `XXXXX-XXXXX`) and, after an enrolment, completes the
sign-in and returns the recovery codes once in the same response, and
`resend-code` sends a new code. Sessions record `method` (`email_code` or
`sso`), `mfa` and `authenticatedAt`.

The shared contracts still describe the old login:

- `AuthMethod` in `@funduslabs/auth` offers `password` and `magic-link`
  next to `oidc` and `saml`; `hasPasswordLogin` asks for the first.
- `AuthProvider` has `signInWithPassword`.
- `Session.authMethod` documents `password` as an example and says
  nothing about MFA.
- `LoginScreen` in `@funduslabs/ui` renders an email and password form and
  calls `onPasswordSignIn`.

So the platform's sign-in screens (FUN-67) cannot be built on them. Since
G-0011 and ADR 0003's amendment, products never sign users in: the
`LoginScreen` and `AuthProvider` are used by the platform only, and products
see the short-lived product JWT. The contracts are still published, so
changing them is breaking (`AGENTS.md`, rule on integration contracts).

## Decision

### 1. `AuthMethod`: an email code or an SSO connector

```ts
export type AuthMethod =
  | { type: "email-code"; breakGlassOnly?: boolean }
  | { type: "oidc"; id: string; label: string; issuer?: string }
  | { type: "saml"; id: string; label: string };
```

- `password` and `magic-link` are removed. No replacement for
  `magic-link`: G-0012 §3.3 chose a code over a link on purpose.
- `email-code` is the platform's own sign-in. At most one per list.
  `breakGlassOnly: true` means a login connector enforces SSO for the
  tenant: the screen leads with the SSO buttons and offers the code form
  only behind a secondary "Sign in with an emergency account" action. It is
  a presentation hint only. Enforcement belongs to the server, and the
  platform must not send `breakGlassOnly` (nor offer SSO enforcement) before
  the server refuses email-code sign-ins of ordinary users (see
  [Server prerequisites](#6-server-prerequisites)).
- `oidc` and `saml` stay unchanged: they are the login connectors (G-0011,
  Fundus Cloud or self-built through `AuthProvider`). `id` is the connector
  id, `label` the button text. `ssoMethods` and `isSsoMethod` stay.
- The list is resolved by the platform per request host: a tenant's methods
  on its origin, only `email-code` on the base host for operators.
- **MFA is not an `AuthMethod`.** It is a step after the email code, decided
  per account by the server (operator, break-glass, user setting, tenant
  `settings.security.mfaRequired`). A list that offered MFA as a method would
  let the client choose whether a second factor applies.
- `hasPasswordLogin` is replaced by `emailCodeMethod(methods)`, which
  returns the `email-code` entry or `undefined`.

### 2. Sign-in steps: the `LoginScreen` is a controlled step machine

The `LoginScreen` stays presentational (ADR 0007): it calls no API and holds
no sign-in state beyond its form fields. The host (the platform's sign-in
page) calls `/auth/sign-ins/*` and passes the current step. Steps map one
to one to the API's `status`, so no state is invented on the client:

| `step.kind`      | API state / response                                                | Screen shows                                                          | Callback                                      |
| ---------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------- |
| `email`          | no sign-in yet, or `failed` / `expired` (with an error)             | SSO buttons, email field                                              | `onEmailSubmit(email)`, `onSsoSignIn(method)` |
| `email-code`     | `code_sent` (`attemptsRemaining`, `resendAvailableAt`, `expiresAt`) | "We sent a code to …", 6-digit field, resend when allowed             | `onEmailCodeSubmit(code)`, `onResendCode()`   |
| `mfa`            | `mfa_required`                                                      | authenticator code, or switch to a recovery code                      | `onMfaSubmit({ code } \| { recoveryCode })`   |
| `mfa-enrollment` | `mfa_enrollment_required`; `otpauthUri` once `enroll-mfa` answered  | a name for the app, then QR code, secret and first authenticator code | `onMfaEnroll(name)`, `onMfaSubmit({ code })`  |
| `recovery-codes` | `verify-mfa` answered `completed` with `meta.recoveryCodes`         | the codes once, copy and download, an "I saved them" confirm          | `onRecoveryCodesSaved()`                      |

Host transitions:

- `onRestart()` ("Use another address") is offered on `email-code`, `mfa`
  and `mfa-enrollment`; it drops the sign-in and shows `email`. It is not
  offered on `recovery-codes`, where the session already exists.
- `completed` without recovery codes has no step: the host follows the
  return target. If the response of an enrolment was lost (a reload before
  the confirmation), the codes cannot be shown again: the host then sends
  a user to the MFA settings to generate new codes (a fresh sign-in counts
  for step-up), and an operator, who has no MFA self-service, is told that
  no recovery codes were saved and that a reset happens on the
  installation (G-0012 §3.4). With `meta.recoveryCodes`, `recovery-codes` comes first and
  the host continues only after `onRecoveryCodesSaved()`, then drops the
  codes from memory. The return target is validated by the host as a
  same-origin path; for OAuth it is the repeated `authorize` request on the
  same host (ADR 0011).
- `mfa-enrollment` has two phases: without `otpauthUri` the screen asks for
  the app's name and calls `onMfaEnroll(name)`; with it, it shows the QR
  code and asks for the first code. After a reload, `GET /auth/sign-ins/{id}`
  restores the status and counters but not the URI or recovery codes, so
  the host calls `enroll-mfa` again; the new secret replaces the pending one
  (server prerequisite 6.4).
- Errors are handled by operation and error code, not by status alone:
  - `422` with a pointer to the code: a wrong code. The host shows it and
    re-reads the state (`attemptsRemaining`, `failed`).
  - `422 idempotency_key_reused` or `409 idempotency_key_in_use`: the
    host's own retry went wrong. It re-reads the state and does not count
    the attempt.
  - Any other `409`: the sign-in moved on. The host re-reads it and shows
    its step.
  - `404` while resuming: the sign-in is gone or belongs to another
    browser. The host starts again at `email`.
  - `429`, which can follow create, verify and resend: the host disables
    the action until `Retry-After`.
  - Resend stays disabled while `resendAvailableAt` is in the future, and
    for good once it is `null`.
- The operator page uses the same screen on the base host with
  `principalType: operator` on `createSignIn`, also in `single` mode where
  host and address can be shared with a user.

The step type lives in `@funduslabs/ui` next to the screen
(`LoginStep`), because only the screen and its host use it; the API's
statuses stay the contract between them. `LoginScreen` keeps `productName`,
`methods`, `error`, `pending`, `logo`, `methodIcons`, `footer` and `labels`;
`labels` gains the texts of the new steps and loses `password`.
`onPasswordSignIn` is removed.

Rules the screen follows, so every host gets them:

- Email-code and authenticator-code fields use `inputMode="numeric"`,
  `autocomplete="one-time-code"` and accept exactly six digits; the submit
  stays disabled otherwise.
- The recovery-code field is a text field that accepts a pasted code with
  or without the dash and in any case; it submits only `{ recoveryCode }`
  and leaves normalisation to the API.
- After `email` the screen never says whether the address exists: the
  `email-code` step is shown for every address, as the API answers
  `code_sent` for every address.
- Secrets and recovery codes are rendered only from the current props and
  never written to browser storage, the URL or logs.

### 3. `AuthProvider`: without passwords, and transitional here

```ts
export interface AuthProvider {
  getSession(request: Request): Promise<Session | null>;
  beginSso(input: { methodId: string; returnTo: string }): Promise<{ redirectUrl: string }>;
  signOut(sessionId: string): Promise<void>;
}
```

`signInWithPassword` is removed and gets no `signInWithEmailCode`
successor. The email-code flow is the platform's own interaction API
(several requests bound to one browser, with rate limits and an
interaction cookie); it does not fit one method call, and no second
implementation of it is wanted.

G-0011 places the connector contract (`AuthProvider`) in
`@funduslabs/identity`, not in `@funduslabs/auth`. Until that package is
extracted (ADR 0011, "Elsewhere"), the interface above stays in
`@funduslabs/auth`, without passwords, and is **transitional**: it moves
to `@funduslabs/identity` with the connector ADR, and products do not
program against it.

### 4. `Session` and `requireSession`

```ts
export interface Session {
  id: string;
  /** Sessions are for tenant users only. */
  principal: Principal & { kind: "user" };
  /** `email-code`; SSO values are defined by the connector contract. */
  authMethod: string;
  /** An authenticator or recovery code was verified in this session. */
  mfa: boolean;
  /** Last time a factor was proved: the sign-in or a reauthentication. */
  authenticatedAt: string;
  issuedAt: string;
  expiresAt: string;
}
```

- `Session` describes a tenant user's session (`Principal.tenantId` is
  required, `kind` is `user`; service accounts use tokens, not sessions). Operator sessions belong to no tenant and stay internal to the
  platform; they are not represented by this contract.
- `authMethod` stays a string. The platform maps its stored `email_code` to
  `email-code`; sessions from an accepted invitation are `email-code`, as
  the invitation proved the address. No session carries `password`. The
  stored value `sso` is reserved: no session is created with it yet.
  Which connector signed in, and how an IdP's MFA claim maps to `mfa`, is
  decided with the connector contract.
- `mfa` and `authenticatedAt` mirror the platform's session, so OIDC
  `amr` and `auth_time` (ADR 0011) can be derived from the contract.
- `requireSession` keeps its signature and behaviour: no session or an
  expired one is `unauthenticated` (401). A sign-in that has not reached
  `completed` (code or MFA outstanding) is not a session, so
  `requireSession` never accepts it; that holds by construction, as the
  platform creates the session only on completion.
- Step-up stays a check of the platform's operations: adding an app while
  another is active, removing an active app and regenerating recovery codes
  need `authenticatedAt` at most 10 minutes old (the default of ADR 0010;
  `403 reauthentication_required`). `requireSession` gets no MFA or age
  options, because sign-in and MFA management are platform-only (G-0012
  §3.5).

### 5. Implementation and release

FUN-104 implements this in one breaking release of `@funduslabs/auth` and
`@funduslabs/ui` (major changesets, new exports `emailCodeMethod` and
`LoginStep`). Stories and tests cover at least: SSO buttons with and without
`email-code`, the `breakGlassOnly` emergency entry, the email-code step with
resend available, cooling down and exhausted, a wrong code, MFA with an
authenticator code and with a pasted recovery code, enrolment before and
after the URI arrives, and the recovery codes with their confirmation.
FUN-67 builds the platform's sign-in pages on it; server behaviour is tested
by Cucumber features through the public API (G-0013).

### 6. Server prerequisites

The screen relies on the server for every security property. Four gaps in
the current `/auth/sign-ins` implementation must be closed in
`service-platform`, each with a public-API feature. 6.2 to 6.4 are
prerequisites for the platform's sign-in pages (FUN-67), and 6.1 for
enforcing SSO:

1. **SSO enforcement.** The email-code path accepts every active user of
   the tenant; there is no connector policy yet. Before a tenant can
   enforce SSO (and before `breakGlassOnly` is sent), `createSignIn` must
   treat an ordinary user of such a tenant like an unknown address (same
   `code_sent` answer, no mail) and let break-glass users through, with MFA.
   Sign-ins that are already in progress are covered too: resend and
   session creation check the tenant's current policy, so a sign-in started
   before SSO was enforced cannot finish after it, not even from the MFA
   step.
2. **Timing.** `verify-email-code` answers alike for every address, but
   skips the hash check when the address cannot sign in. It must run the
   same check against a dummy hash, so response time does not reveal
   whether an address can sign in.
3. **Idempotent replay.** A stored response of a public sign-in operation
   is scoped to the client address, not to the sign-in's browser. It may
   hold the interaction or session cookie, the `otpauth://` URI or recovery
   codes. Three rules close this:
   - The browser binding exists before the first `createSignIn`, for
     example a random pre-sign-in cookie that is part of the idempotency
     scope. Then a retry of the first request is replayed only to the same
     browser, and the documented retry behaviour stays.
   - Later operations check the interaction cookie before a replay.
   - Responses that carry secrets are stored only in a form that cannot be
     replayed in plain text, or are not stored at all. Retrying such an
     operation is then answered from the sign-in's state, for example
     `409` with the current step. Every sign-in response carries
     `Cache-Control: no-store`.
4. **Pending factors.** A second `enroll-mfa` inserts a new pending factor
   and leaves the previous one pending. A later attempt to add an app then
   fails with `409`. The server must replace or remove the previous pending
   factor of the sign-in in the same transaction. A feature must show that
   a user can add another app after finishing a reloaded enrolment.

## Consequences

- No client-side contract mentions passwords any more; the contracts and the
  API describe the same flow, step by step.
- The `LoginScreen` grows from one form to five steps. Hosts own the state
  machine and the API calls; the screen owns the security rules of input and
  display, so a second host cannot forget them.
- MFA policy stays entirely on the server; a manipulated `AuthMethod` list
  can hide buttons but cannot skip a factor.
- Breaking for any code that uses `password`, `magic-link`,
  `hasPasswordLogin`, `signInWithPassword` or `onPasswordSignIn`, and for
  anything that constructs a `Session` (two new required fields). Within this
  repository that is the `LoginScreen`, its stories and tests and the
  `@funduslabs/auth` tests; products do not sign users in (G-0011).
- `breakGlassOnly` must be kept in sync with the tenant's connector setting
  by the platform; a wrong value only changes what the screen shows first,
  once the server enforces SSO (section 6).
- Sign-in depends on email delivery (G-0012 consequences); the
  `email-code` step's resend is the only recovery the screen offers.

## Alternatives considered

- **Keep `password` next to `email-code` for self-hosted installations:**
  contradicts G-0012 §3.3 (no password database to leak, no reset to phish)
  and doubles the screens to secure. Rejected.
- **MFA as an `AuthMethod` (`{ type: "totp" }`):** reads naturally in a
  method list, but would make the second factor something the client offers
  or omits. Rejected; MFA is a server-decided step.
- **An `AuthProvider` method per sign-in step** (`startSignIn`,
  `verifyEmailCode`, `verifyMfa`, …): would duplicate the interaction API in
  a TypeScript interface that only the platform implements, and invite a
  second implementation without its rate limits and browser binding.
  Rejected.
- **The step type in `@funduslabs/auth`:** would put a UI state machine
  into the contract package that the platform's server also depends on.
  Rejected; the API's statuses are the shared contract.
- **One `sso` type instead of `oidc` and `saml`:** matches the session's
  `method: sso`, but is a breaking change without a need today. Deferred to
  the connector ADR.
