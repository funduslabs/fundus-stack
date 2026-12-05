# @funduslabs/module-platform

## 0.3.1

### Patch Changes

- 5447ea6: The host page no longer logs Content Security Policy violations. Each answer of the page carries a fresh nonce in `style-src` and in `<meta property="csp-nonce">`; the host hands it to the style elements that Radix's scroll lock adds when a dialog opens, so the lock works again. sonner no longer injects its CSS at runtime (a pnpm patch); the host loads the same rules from `sonner/dist/styles.css`. Inline style attributes stay blocked; the policy has no `'unsafe-inline'`.
- 696571a: `pnpm dev` of the host now also forwards `/_modules/<slug>/` to the platform (`FUNDUS_PLATFORM_URL`) for every product without its own dev server in `FUNDUS_DEV_REMOTES`, with the session cookie. Before, such a product's console failed to load ("Failed to get manifest") when the host ran from source in front of a running platform.
- 0642bb9: Every route of the host is a Storybook story (`pnpm storybook`, port 6008) with the platform API mocked by MSW; a test renders each story with axe and fails for a route without one. The console's start is split into `bootHost` and `HostConsole`, and the screens before the console into `createAuthPage`, so stories boot the same console at any address; `startHost` behaves as before.

  The products and licenses page no longer puts `aria-label` on a plain element while it loads.

## 0.3.0

### Minor Changes

- 833af06: Organisation screens for products and licenses and for OAuth applications. **Products and licenses** (`/organization/products`) lists every product the installation offers with the organisation's license (status, plan, trial and access end, seats used against the limit, other limits); holders of `platform.manage_licenses` acquire a product (plan choice, trial), activate a trial, change the plan, cancel and renew, members see it read-only. **Applications** (`/organization/applications`, `platform.manage_applications`) lists the OAuth applications (MCP clients) that registered themselves, with client id, redirect hosts, status, registration and last use, filtered by status and name and sorted by the platform; blocking revokes every authorisation and token of the application at once. Changes ask first about the resource as read again just before, and are sent with its `ETag` (`If-Match`); the acquisition carries an idempotency key and is retried with it when its answer was lost. English and German.
- c13e459: Organisation screens for service accounts (ADR G-0012 §3, §8): list, create (owner, optional expiry), suspend, reactivate and delete; their API tokens (create with the secret shown once, revoke); and the roles and permissions given to an account directly. English and German.
- f8e3151: `module-platform` gets the screens the platform sends browsers to (ADR G-0012 §3.3, §7.5; ADR 0014): `/sign-in` on the `LoginScreen` steps (email code, authenticator code or first enrolment with recovery codes, back to a same-origin `returnTo`; with a session it continues at once unless `prompt=login`), the OAuth consent screen `/consent`, accepting an invitation at `/invitations/accept`, and "My applications" (`/account/applications`) to list and revoke authorised applications. Any console address without a session shows the sign-in and returns to it. English and German.

  `service-platform` tests them end to end in Chromium (Playwright): an MCP client's authorization code flow with PKCE through sign-in (code from Mailpit) and consent to the code exchange, a second run that skips the sign-in, denial, MFA, invitation with enrolment, and revocation.

  `service-platform` closes the server prerequisites of ADR 0014 §6.2–6.4 for these screens: `verify-email-code` runs the hash check for every address, so its timing does not reveal whether an address can sign in; enrolling again during a sign-in (after a reload) replaces the pending authenticator app (`mfa_factor.deleted`), so the user can add another app later; the host page sets a `fundus_browser` cookie before the first sign-in request, and the idempotency scope of public operations includes it, so a retried answer goes back only to the browser that sent it; `verify-email-code`, `enroll-mfa` and `verify-mfa` keep no response for an `Idempotency-Key` (a retry is `409`), and sign-in answers carry `Cache-Control: no-store`. `authorize` sends a session older than `max_age` to the sign-in with `prompt=login` and repeats the request without `max_age` afterwards (the ID token's `auth_time` tells the client when the user signed in), so `max_age=0` does not loop; `prompt=consent` is kept.

- 97d2a97: Organisation screens for teams, roles and permissions (`/organization/teams`, `/roles`, `/permissions`): teams as a tree with subteams, members and the roles and permissions given to them (with or without subteams), built-in and custom roles with their permission set and assignees, and the permission catalogue of the platform and the products with who holds each. Refusals of the API (no escalation, missing license, a change made meanwhile) are shown in English and German. Access events now check access at once and load the page again only when the user's own access changed.
- 1c1efb5: Webhook screens at `/organization/webhooks` for `platform.manage_webhooks`: subscriptions with their status (also disabled after failures), adding one with its signing secret shown once, enabling and disabling, rotating the secret, deleting, and per subscription the delivery log of the last 30 days with redelivery. English and German.

### Patch Changes

- Updated dependencies [f8e3151]
- Updated dependencies [c0b0d2d]
- Updated dependencies [c13e459]
- Updated dependencies [97d2a97]
- Updated dependencies [1c1efb5]
- Updated dependencies [833af06]
  - @funduslabs/module-sdk@0.3.0
  - @funduslabs/platform-sdk@0.3.0
  - @funduslabs/ui@1.1.1

## 0.2.0

### Minor Changes

- dc11aad: Organisation screens in the host (ADR G-0011 §9): the users of the organisation with search, status filter and sorting; inviting by email, resending and revoking invitations; one user's profile with deactivating, reactivating and deleting (GDPR erasure), and their authenticator apps (reset), sessions and personal access tokens (end); and the organisation's settings (name, default language, authenticator app required). English and German. Controls follow the user's tenant-wide permissions; the platform API decides. The host's pages get `fetch` from `useHost()` and the hooks of `@funduslabs/platform-sdk/react`.

## 0.1.0

### Minor Changes

- 0512a3a: `module-platform`, the Module Federation host (ADR G-0011 §4, ADR G-0016): after sign-in it reads the session and the products the user may use, registers their remotes, loads each `./routes`, builds the route tree once and renders the `AppShell` layout with product switcher, the navigation of the manifests, user menu and tenant name in English and German; unavailable products (`incompatible`, `unreachable`, failing remotes) are shown as such, products the user may not use are never loaded. Each product gets its `usePlatform()` object; `PluginSlot` renders slot fills, empty without plugins.

  `service-platform` serves the host's build on tenant origins (`FUNDUS_MODULE_PLATFORM_DIR`, with a Content Security Policy of the tenant origin only), serves module assets at `/_modules/<slug>/<version>/<path>` for users who may use the product (ADR G-0016 §3.3), and `products` gains `localizedName`, `module`, `navigation` and `slotFills` for the products the caller may use (§6.3.5, §7.3). The image `fundus-platform` contains the host.

### Patch Changes

- Updated dependencies [0512a3a]
- Updated dependencies [0512a3a]
  - @funduslabs/module-sdk@0.2.0
  - @funduslabs/ui@1.1.0
