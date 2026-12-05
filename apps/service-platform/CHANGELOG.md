# @funduslabs/service-platform

## 0.2.3

### Patch Changes

- 5447ea6: The host page no longer logs Content Security Policy violations. Each answer of the page carries a fresh nonce in `style-src` and in `<meta property="csp-nonce">`; the host hands it to the style elements that Radix's scroll lock adds when a dialog opens, so the lock works again. sonner no longer injects its CSS at runtime (a pnpm patch); the host loads the same rules from `sonner/dist/styles.css`. Inline style attributes stay blocked; the policy has no `'unsafe-inline'`.

## 0.2.2

### Patch Changes

- f8e3151: `module-platform` gets the screens the platform sends browsers to (ADR G-0012 §3.3, §7.5; ADR 0014): `/sign-in` on the `LoginScreen` steps (email code, authenticator code or first enrolment with recovery codes, back to a same-origin `returnTo`; with a session it continues at once unless `prompt=login`), the OAuth consent screen `/consent`, accepting an invitation at `/invitations/accept`, and "My applications" (`/account/applications`) to list and revoke authorised applications. Any console address without a session shows the sign-in and returns to it. English and German.

  `service-platform` tests them end to end in Chromium (Playwright): an MCP client's authorization code flow with PKCE through sign-in (code from Mailpit) and consent to the code exchange, a second run that skips the sign-in, denial, MFA, invitation with enrolment, and revocation.

  `service-platform` closes the server prerequisites of ADR 0014 §6.2–6.4 for these screens: `verify-email-code` runs the hash check for every address, so its timing does not reveal whether an address can sign in; enrolling again during a sign-in (after a reload) replaces the pending authenticator app (`mfa_factor.deleted`), so the user can add another app later; the host page sets a `fundus_browser` cookie before the first sign-in request, and the idempotency scope of public operations includes it, so a retried answer goes back only to the browser that sent it; `verify-email-code`, `enroll-mfa` and `verify-mfa` keep no response for an `Idempotency-Key` (a retry is `409`), and sign-in answers carry `Cache-Control: no-store`. `authorize` sends a session older than `max_age` to the sign-in with `prompt=login` and repeats the request without `max_age` afterwards (the ID token's `auth_time` tells the client when the user signed in), so `max_age=0` does not loop; `prompt=consent` is kept.

- 97d2a97: `addTeamMembers` enforces no escalation (ADR G-0012 §6.6): the caller must hold every permission the team confers on its members, its own roles and permissions and those of the teams above it given with `includeSubteams`, and be an owner when that includes the owner role (`403` `permission_not_held`).
- Updated dependencies [03ce4e5]
  - @funduslabs/server@0.5.0
  - @funduslabs/events-server@0.2.2

## 0.2.1

### Patch Changes

- Bundles the new versions of `@funduslabs/api-client`, `@funduslabs/platform-sdk`.

## 0.2.0

### Minor Changes

- 0512a3a: `module-platform`, the Module Federation host (ADR G-0011 §4, ADR G-0016): after sign-in it reads the session and the products the user may use, registers their remotes, loads each `./routes`, builds the route tree once and renders the `AppShell` layout with product switcher, the navigation of the manifests, user menu and tenant name in English and German; unavailable products (`incompatible`, `unreachable`, failing remotes) are shown as such, products the user may not use are never loaded. Each product gets its `usePlatform()` object; `PluginSlot` renders slot fills, empty without plugins.

  `service-platform` serves the host's build on tenant origins (`FUNDUS_MODULE_PLATFORM_DIR`, with a Content Security Policy of the tenant origin only), serves module assets at `/_modules/<slug>/<version>/<path>` for users who may use the product (ADR G-0016 §3.3), and `products` gains `localizedName`, `module`, `navigation` and `slotFills` for the products the caller may use (§6.3.5, §7.3). The image `fundus-platform` contains the host.

### Patch Changes

- Updated dependencies [45b4c15]
- Updated dependencies [3e7ef7d]
- Updated dependencies [cd1f329]
  - @funduslabs/secrets@0.3.1
  - @funduslabs/server@0.4.0

## 0.1.0

### Minor Changes

- d5e760f: The image `fundus-platform` (`apps/service-platform/Dockerfile`): non-root, with a health check on `/health/ready` and OCI version labels, published to `ghcr.io/funduslabs/fundus-platform` for every version of service-platform (ADR 0017). `deploy/compose/` runs it for local product development.

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
- Updated dependencies [ac1d784]
  - @funduslabs/authz@0.1.1
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1
  - @funduslabs/events-server@0.2.1
  - @funduslabs/secrets@0.3.0
  - @funduslabs/server@0.3.0
