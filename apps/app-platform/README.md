# app-platform

The Module Federation host of the Fundus platform (`fundus_platform`).
It owns the router, the layout, the navigation, the product switcher and the
extension points of the platform; every module of a tenant runs inside it. It is not published as
a package. It is a deployable of its own with its own image,
`ghcr.io/funduslabs/app-platform`, and its own chart,
[`deploy/charts/app-platform`](../../deploy/charts/app-platform/README.md).
Until `service-proxy` forwards the page (FUN-157), `service-platform` serves
its build on every tenant origin, copied from this image by the chart and the
compose setup.

This README describes the code as it is today. The target architecture of the
platform differs in places (among them a proxy service of its own and a module
image and a service image per product); see "Where the rules live" in `AGENTS.md`.

## Image

```bash
docker build -f apps/app-platform/Dockerfile -t app-platform .
scripts/smokeTestAppImage.sh app-platform
```

The image serves the build on port 8080 with
[`@fundusstack/server-sdk/static`](../../packages/server-sdk/README.md#static), bundled
into one file and started by [`serve.mjs`](./serve.mjs): files below
`/static/` cached for good (a missing one is `404`), other files with
`no-cache` and an `ETag`, and every other path `index.html` with `no-store`.
It sets no Content Security Policy: `service-proxy` forwards the page, sets
it and replaces `__FUNDUS_CSP_NONCE__` ([`src/cspNonce.ts`](./src/cspNonce.ts)).

Its own `/etc/fundus/fundus.config.yaml` has an empty section `appPlatform`:
plain HTTP, for a local run. An installation mounts one whose `appPlatform.tls`
names the files of its certificate of the internal authority: then it serves
only mutual TLS, answers `403` to a client without a certificate of that
authority but its health checks (`/health/live`, `/health/ready`), and reads
renewed files within a minute, without a restart. The health check of the
image is `node /app/serve.mjs health`.

## What it does

1. **Bootstrap after sign-in.** Reads the user, the tenant and the
   effective permissions (`GET /auth/me?include=effectivePermissions`,
   `GET /organization`), the language and theme saved on the account
   (`GET /auth/me?fields[users]=locale,theme`), the demo mode of the tenant
   (`GET /organization/demo-mode`, for `useFeature`; the console also starts
   when it cannot be read) and the modules of the tenant
   (`GET /organization/modules`), in the platform's fixed order: the modules
   of the installation that are enabled for the tenant, then the customer
   modules in the order of their registration. The list names no address.
2. **Loading.** Registers every module's remote (`fundus_<slug>`,
   `/_modules/<slug>/mf-manifest.json` on the tenant's own origin) with the
   Module Federation runtime and loads every `./module` in parallel
   (`src/services/createModuleHost.ts`). Each configuration is checked in
   the registry of plugins of `@fundusstack/module-sdk/host`
   (`createPluginRegistry`, the checks of the vault note _Module
   federation_) in the order of the list, so the winner of a conflict does
   not depend on which module loads faster. A module that does not arrive
   within 10 s or fails to load is `unavailable`, one that fails a check
   `defective` (completely off); neither stops the host or another module.
   The states and their reasons (`host.modules.states()`) and the problems
   of the checks (`host.modules.registry.problems()`) are kept for the
   administration; nothing is logged or reported.
3. **Loading screen and later modules.** A full-page loading screen waits
   until every module has loaded or failed, for at most 3 s
   (`src/hooks/useIsStarting.ts`). A page of a module opened directly waits
   only for that module. A module that arrives later adds its plugins and
   pages then: the router's tree is replaced (`mountModules`), and every
   route id of the old tree stays in the new one (each listed module keeps
   `/<slug>` and `/<slug>/$`, and pages once mounted stay), so the router
   never meets a match without its route. While a module loads its address
   shows a loading state; when it is unavailable or defective, a page that
   says so (with a reload for an unavailable one; `components/ModuleStatusPage.tsx`).
4. **Plugins.** Everything a module adds is a plugin of an extension point
   of the host (`PLATFORM_EXTENSION_POINTS`, see
   [`.docs/host-extension-points-and-events.md`](../../.docs/host-extension-points-and-events.md)):
   its pages (`platform.routes`, mounted below `/<slug>` with
   `createModulePagesRoute`), its sidebar entries
   (`platform.navigation.items`), its commands
   (`platform.command-menu.commands`), its cards on the home page
   (`platform.home.widgets`), its pages among the organization's (`platform.organization.pages`), the help (`platform.support`), its sections of the product settings
   (`platform.organization-settings.sections`), the addresses it offers
   in every `UrlField` (`platform.url-sources`) and its guided tours
   (`platform.tours`, see [Tours](#tours)) and its receivers of usage events
   (`platform.usage-receivers`, see [Usage events](#usage-events)), its questions after the sign-in
   (`platform.sign-in-questions`, see [Questions of modules](#questions-of-modules)) and its sections of the profile
   (`platform.account.sections`, see [Profile](#profile)). The host reads them with `usePlugin`; it reads
   nothing about navigation, commands or slots from a service manifest. A
   module with an enabled plugin of `platform.routes` is listed in the
   product switcher and on the home page. A `component` plugin loads lazily
   in its own place; one that fails (a file of an old version is gone after
   an update) shows a message with a button to reload.
5. **`usePlatform()`.** Each module's pages and plugins get the platform
   object of their module: principal, tenant, module (slug and name of the
   registration, version of the configuration), permissions, `fetch` with
   the session cookie, toasts in the host's toaster. The host's own pages
   have one too (`useHostPlatform`, module `platform`), for the shared fields
   of the module SDK. The event bus,
   language and theme are shared (`createPlatformRuntime`), with the
   realtime channel over `GET /api/platform/v1/events` (one stream per page).
6. **Changes while the page is open.** The access check
   (`src/services/watchAccess.ts`) runs every minute while visible, when the
   page becomes visible and at once on product, module and access events
   (`platform.product.*`, `platform.customer_module.*`, permission, role and
   team membership changes). Other permissions update the console in place:
   `isEnabled` of every module and plugin runs again, the navigation, home
   page and command menu follow, and the pages of a module that is no
   longer enabled are not found, without loading the page again. A changed
   list of modules shows a hint to reload, since it takes effect on the next
   page load. An ended session, another user or tenant,
   `platform.session.revoked` and signing out load the page again.

7. **Organisation screens**, pages of the host itself:
   - `/organization/users` (`platform.view_directory`): the users with
     search, status filter and sorting (hooks of
     `@fundusstack/platform-sdk/react`), and a badge for emergency
     (break-glass) accounts; with `platform.manage_users` also
     inviting by email, with teams (`platform.manage_teams`) and roles
     (`platform.manage_access`) the user has from the start, and the pending invitations (resend,
     revoke). Users that a connector maintains are violet and marked as synced.
   - `/organization/users/<id>`: the profile; with `platform.manage_users`
     deactivating, reactivating and deleting (GDPR erasure), and marking
     them as an emergency account (`isBreakGlass`), also when a connector
     maintains them. Unmarking or deactivating the last one while single
     sign-on is enforced is refused (`409` `break_glass_user_required`) and
     said so. The user and
     admins also see the authenticator apps (admins reset one), browser
     sessions, and end them.
   - `/organization/settings` (`platform.manage_organization` in the
     sidebar), with the sections General, Custom Logo and Sign-in below it
     (`/organization/settings/<section>`, `ORGANIZATION_SETTINGS_SECTIONS`;
     the address scrolls to the section, an unknown one is not found):
     name, default language, the logo, enforced single sign-on, accounts
     created at the first single sign-on (just-in-time provisioning) and
     whether an authenticator app is required; read-only for everyone else.
     Choosing to enforce single sign-on reads the active users and warns
     when none is an emergency account. The platform's refusals that would
     lock members out (`409` `identity_provider_required`,
     `break_glass_user_required`) show at the switch. The host domain
     [`src/modules/tenancy/`](./src/modules/tenancy/) (named after the
     `tenancy` module of `service-platform`), with its own texts
     (`useTenancyText`); `useOrganizationSettings` reads the organisation
     once with its `ETag` and `useSaveOrganizationSettings` sends the
     `PATCH` with `If-Match`. `platform.manage_organization` is in the shared
     `PLATFORM_PERMISSIONS`. The logo is saved on its own (`LogoChooser`): a
     chosen file is shown in a dialog before it is saved (an SVG as the PNG the
     browser draws from it, `drawSvg`, because the platform takes none), and why the platform
     refuses it stays there. `useOrganizationLogo` gives it to the settings, the top
     bar and the organization menu (`OrganizationLogo`), so a change shows at
     once; other open pages read it again when they get the focus. Without a
     logo, and when it cannot be read, the initials stand in for it.
     The other settings are saved with the bar at the bottom
     (`PageSaveBar`, the `SaveBar` of the module SDK), as on the page of a
     role: it is there while something is
     unsaved, and leaving the page then asks whether to save (`useLeaveGuard`).
   - `/organization/service-accounts` (`platform.manage_service_accounts`
     in the sidebar): the service accounts with search, status, owner and expiry;
     creating one (owner, optional expiry and, with `platform.manage_access`,
     its roles and permissions).
   - `/organization/service-accounts/<id>`: suspending, reactivating and
     deleting it (after typing its name); its client ID; its client credentials, at most two open
     (creating a client secret shows the secret once, kept only in the dialog
     and never in the query cache; registering a public key as a JWK for
     `private_key_jwt`, refused in the browser when it has private members;
     revoking either); the roles
     and permissions given to it directly (`platform.view_access`, changes
     with `platform.manage_access`, in the same `AccessSection` of the access
     domain as on the page of a team).

   Users, invitations and service accounts are the host domain
   [`src/modules/directory/`](./src/modules/directory/) (named after the
   `directory` module of `service-platform`), with the teams below. Its texts
   are in its own locales (`useDirectoryText`); every request runs in a
   query hook of its `hooks/`. The client secret is created by a mutation on
   a query client of the dialog's own, dropped with the dialog.

   Products, applications, customer services, modules and the certificate authority
   are the host domain [`src/modules/registry/`](./src/modules/registry/)
   (named after the `registry` module of `service-platform`, which holds the
   organisation's customer services and their certificate authority). Its
   texts are in its own locales (`useRegistryText`, keys prefixed by screen:
   `applications…`, `myApplications…`, `authority…`); every
   request runs in a query hook of its `hooks/` or of
   `@fundusstack/platform-sdk/react`. The permissions the navigation and the
   registry both check (`platform.manage_applications`,
   `platform.manage_services`) are in the shared `PLATFORM_PERMISSIONS`.
   Customer services show the state of the manifest the platform reads from
   them (`manifestState`, with `manifestReason` when it is invalid or cannot
   be fetched) in the list and in the "Manifest" section of their page; the
   reason uses the `StatusReason` line.
   - `/organization/applications` (`platform.manage_applications`): the
     OAuth applications (MCP clients) that registered themselves, with
     client id, redirect hosts, status, registration and last use, filtered
     by status and name and sorted by the platform. Registration is open, so
     names can repeat: the confirmation names the client id and redirect
     hosts too. Blocking revokes every authorisation and token of the
     application at once; unblocking restores nothing. Without the
     permission nothing is read. Logos are not shown (the host's Content
     Security Policy allows images of the tenant origin only).
   - `/organization/modules-and-services` (`platform.manage_modules` or
     `platform.manage_services`; with neither the page is not found and
     nothing is read): the sections "Frontend Modules" and "Backend Services", each
     for the holders of its permission, and the button that opens the
     certificate authority.
   - Its section "Backend Services" (`platform.manage_services`): the
     services the organisation runs itself, with name (a link), slug, URL and status, and
     registering one (slug `x-…`, name, `https` URL and the certificate
     authority of its server, also `?action=register-service`). The platform's
     refusals show at their field: a taken slug, a URL at a loopback,
     link-local or metadata address, an authority that is none.
   - `/organization/modules-and-services/services/<id>`: its address in the proxy
     (`/api/<slug>`), changing its name, URL and authority in a dialog ("Edit"), disabling,
     enabling and removing it.
   - Its section "Frontend Modules" (`platform.manage_modules`; without it no module
     is read and no warning is shown): the
     customer modules of the organization in registration order (`GET
     /organization/customer-modules`), with name (a link), slug, URL, state
     (active, off, loading, unavailable, defective, or on the next page load)
     and the version of the configuration this page loaded. Before them the
     modules of the installation, marked as such and without a page, unless
     the products have a page of their own (the extension `cloud`): then the
     list and the warnings leave them out. Above the list the warnings of
     the host's own checks on this page, live (`problems` of the host's
     context, from `host.modules.registry.problems()`, and the states of
     the modules): a defective module with its reason, a module that could
     not be loaded, a plugin for a version of an extension point that is
     not offered, and an extension point for one plugin that several
     modules want, with the names of the modules. They stay in the browser
     and are never sent to a service. Registering a customer module (slug
     `x-…`, name, description, `https` URL, also `?action=register-module`)
     checks the slug and URL first and shows the platform's refusals at
     their field (a taken slug, `customer_module_slug_taken`; a URL it does
     not accept); before it sends, it points out the risk (the module runs
     with the session of every user, and its server can change its code at
     any time) and asks for a confirmation.
   - `/organization/modules-and-services/modules/<id>`: one customer module with its state on
     this page and the reason when it is unavailable or defective; changing
     its name, description and URL in a dialog ("Edit"; a new URL asks to confirm the risk
     again), switching it off and on and removing it. Every change takes
     effect on the next page load.
   - **Checks before switching on** (note "Module federation", Registration
     and Checks). A registered module, and one whose URL changed, is saved
     switched off (`status: disabled`). The browser of the admin then loads
     it from the module proxy's path for checks
     (`/_modules/_check/<slug>/mf-manifest.json`, served switched on or off
     and only to `platform.manage_modules`), under a Module Federation
     remote of its own for every check, and runs the host's checks
     (`checkCustomerModule`, `host.modules.check`, `checkModule` of the
     host's context): a registry of plugins of its own, with the modules
     that are ready on this page registered first in the order of the list,
     then the module under its registered slug, within the time limit of
     the host (10 s). Only if it passed is it switched on (`PATCH status:
     active` with `If-Match`); a defective module, or one that cannot be
     loaded, stays off. Its page shows the result of each step (loaded, the
     checks of the configuration, its plugins), the reason of a failure,
     and the plugins that would be ignored or lose a conflict with a module
     on the page. "Switch On" runs the same checks first. The result is
     kept in this browser's query cache only and never sent to a service;
     stories and module tests pass the fake federation of
     `test/fixtures/sampleModules.tsx`, which serves a remote of a check
     from memory.
   - The certificate authority, a dialog above any page
     (`useOpenCertificateAuthority`, also
     `/organization/modules-and-services?action=certificate-authority` and
     the command menu; read with `platform.view_directory`): what the servers of customer services and
     customer modules trust, and the certificate of the organisation's own
     authority with its fingerprint and validity, to copy or download as
     `certificate-authority.pem`. The platform never shows its key.
   - Teams, roles and permissions: see below.

   Webhooks are the host domain [`src/modules/webhooks/`](./src/modules/webhooks/)
   (named after the `webhooks` module of `service-platform`). Its texts are in
   its own locales (`useWebhooksText`, keys prefixed by part: `column…`,
   `status…`, `form…`, `secret…`, `detail…`, `deliveries…`); every request
   runs in a query hook of its `hooks/`. Creating a subscription and rotating
   its secret are mutations that hand the secret to a callback and never
   return it, so it stays out of the mutation cache. The path of the list
   (`WEBHOOKS_PATH`) and `platform.manage_webhooks` (in `PLATFORM_PERMISSIONS`)
   are shared with the navigation and the command menu.
   - `/organization/webhooks` (`platform.manage_webhooks`): the subscriptions with their status (also
     disabled after repeated failures), adding one whose signing secret is
     shown once, kept only in the dialog and never in the query or mutation cache.
   - `/organization/webhooks/<id>`: editing the endpoint, description and event types (only what changed is
     sent, with `If-Match`), enabling and disabling, rotating the secret (shown once), deleting, and the delivery log the platform keeps
     (30 days by default) with redelivery. This is how a SIEM receives the
     audit events of a product. These pages read and write through
     `@fundusstack/platform-sdk` (`webhookSubscriptions`, `webhookDeliveries`);
     create and rotate send no `Idempotency-Key`, so the platform keeps no
     copy of the secret.

   Secrets are the host domain [`src/modules/secrets/`](./src/modules/secrets/) (named after the `secrets`
   module of `service-platform`), with texts of their own (`useSecretsText`). Their path (`SECRETS_PATH`) lies
   in the organization's area, also for members, since rights are given per folder; what a page shows and
   offers depends on `meta.rights` of the folder or secret. Requests go through a client typed by the
   platform's OpenAPI document (`createSecretsClient`), under the query keys of `SecretField`.
   - `/organization/secrets?path=/payments/db`: a file browser. A breadcrumb above a table with the subfolders first and
     then the secrets, and a search over the folders and the secrets of the internal store. A folder that a
     secret source backs is read live, level by level (`secret-entries`), is read-only, and says that the
     search does not cover it; a name no reference can hold is "Not bindable". A folder the user may not list
     still shows when it leads to one they may. Creating a folder offers "Internal" or, with
     `platform.manage_secrets`, "From source", whose paths are navigated live. `&tab=access` (right `manage`)
     lists the rights on the folder, also those inherited from above, with the `AssignmentEditor` of
     `@fundusstack/module-sdk/components`, and gives new ones with the `OrganizationPrincipalPicker`.
   - `/organization/secrets?reference=<encoded secret:// reference>`: one secret of either store, looked up by path and
     name; `SecretField` links here. Its source with the time it was read, version, last change, "Used by",
     "Replace Value" and deletion. A revealed value lives only in the state of `useRevealedValue`: never in
     the address, a cache or storage; it goes after 30 seconds, with the component and on `pagehide`. The
     mutations that carry a value have `gcTime: 0`.
   - `/organization/secrets?path=…`, menu "More Actions": importing a `.env` file into the folder (right `write`), pasted or
     read from a file in the browser, all of its secrets or none; the dialog then says which names were
     created, replaced and left alone. `?action=create` opens the form of a new secret with a choice of the
     folder (command "New Secret").
   - `/organization/secrets/sources` (`platform.manage_secrets`): the secret sources with their status and the number of
     folders each backs, and registering one (also `?action=create`, command "New Source"): slug, name, URL,
     client certificate, with a note about the organisation's certificate authority, and the page where
     people configure it. A URL that leads to a source of addresses that asks for a client certificate switches
     it on and locks it (`useUrlSource`). The platform is asked for the status of a source (`POST /secret-sources/{id}/test`)
     when a page shows it and with "Test Connection", never in the background.
   - `/organization/secrets/sources/<id>`: one source with its connection, "Configure Connection", the folders it backs,
     changing everything but the slug, and removing it.
   - "Secrets" is in the organization's area for everybody, below "Access", since rights are given per folder and the host
     cannot know them without asking; "Secret Sources" needs `platform.manage_secrets`.
   - Deleting a folder or secret that services still use is refused (`409` `secret_in_use`); the dialog lists
     the consumers from the `meta` of the error.

   Identity providers belong to the host domain [`src/modules/identity/`](./src/modules/identity/), as
   they do in `service-platform`, with texts of their own (`useIdentityProvidersText`). The path of the list
   (`IDENTITY_PROVIDERS_PATH`) and `platform.manage_identity_providers` (in `PLATFORM_PERMISSIONS`) are
   shared with the navigation and the command menu (`?action=create`).
   - `/organization/identity-providers` (`platform.manage_identity_providers`): the OIDC providers with
     name (a link), issuer, client ID and status, and adding one: name, issuer, client ID, client
     secret, scopes (with `openid`) and email domains. The platform's refusals show at their field,
     including a second provider with the same issuer and client ID (`409` `conflict`).
   - `/organization/identity-providers/<id>`: the redirect URI to register at the provider (to copy),
     when the client secret was last set, editing, enabling, disabling and deleting it. Disabling or
     deleting the last active provider while single sign-on is enforced is refused
     (`409` `identity_provider_required`) and said so. "Test" asks the platform to test the provider
     (`useTestIdentityProvider`, `POST /identity-providers/{id}/test`) and shows each check (discovery
     document, issuer, endpoints, signing keys) as passed, failed with its reason, or not checked; the
     result stays on the page only, and a test that cannot run says so in a toast.

   The client secret is write-only: a password field when a provider is added, and an empty "Replace
   secret" field when it is edited, sent only when filled. No answer of the platform holds it, the
   save mutation leaves the cache as soon as its form is gone, and the form starts afresh each time it
   opens. These pages read and write through `@fundusstack/platform-sdk` (`identityProviders`,
   `useIdentityProviders`, `useIdentityProvider`). Testing a provider is not offered yet.

   Permissions only hide controls; the platform decides (an unknown resource
   is a 404 and a denied one a 403). Writes send the `ETag` of the answer shown
   in `If-Match`, `POST`s an `Idempotency-Key` (webhook create and rotate and
   identity-provider create excepted: the platform would keep a copy of the secret for replays).
   Application changes read the resource again with its `ETag`
   (`useReadApplication`, a query fetched afresh on each click)
   just before they ask, so the question describes that state (when access
   ends, for example) and the change is sent against it; only the latest
   click may ask. When the answer to an acquisition is lost, its dialog
   stays open and sends the same request with the same key again.

## Screens before the console

Some addresses start without the console (the identity domain,
`src/modules/identity/`): `src/index.tsx` renders them with
`renderAuthPage` instead of starting the console. They load no product and
need no session to start, make their requests through TanStack Query with a
query client of their own (`AuthQueryProvider`), and leave with a full
navigation, so the console starts afresh with the new session.

| Path                          | Screen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/sign-in?returnTo=…`         | The `LoginScreen` of `@fundusstack/module-sdk/components` on `/auth/sign-ins` with the methods of `GET /auth/sign-in-methods`: a button per identity provider of the organization, which starts a single sign-on (`method: sso`) and sends the browser to the provider and from there back to `returnTo`; `error=sso_failed` says that the last one failed, without a reason. With single sign-on enforced, the providers lead and the email code is behind "Sign in with an emergency account", with the same answer for every address. The email code: email, 6-digit code, authenticator code or its first enrolment with recovery codes, then `returnTo` (a path of the own origin, else `/`). It never says whether an address exists. With a session it continues at once, unless `prompt=login`. A reload resumes the sign-in from `history.state`. Below the card it links the privacy notice when the methods name one (`privacyNoticeUrls`). |
| `/consent?authorization=<id>` | The consent of the OAuth authorization endpoint: application, product, claims and the host it returns to; allow or deny, then back to the application.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `/invitations/accept#token=…` | Accepting an invitation with the user's name; continues with the MFA enrolment when the organization requires it. The token stays in the fragment and memory. It links the privacy notice as the sign-in does.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

Any other address without a session shows the sign-in, which returns to it:
`startHost` gets that from `src/index.tsx` as a callback (`renderSignIn`), as
shared code imports no domain.
"My Applications" (an area of the account, `?account=applications`, in the
registry domain) lists the applications the user allowed to act as them and
revokes them.

## Profile

The account (`AccountDialog`, from the user menu and the command menu) is a
dialog above the page the user is on, with the areas "Profile" and "My
Applications". The address names the open one (`?account=profile`,
`?account=applications`), on any page: it survives a reload, can be linked,
and going back closes it. "Profile" is in [`src/modules/identity/`](./src/modules/identity/)
(the host domain of the `identity` module of `service-platform`):

- **Account**: name and email address, read-only (administrators or the
  identity provider maintain them).
- **Language and theme**: English or German, and System, Light or Dark.
  A change applies at once, without a reload: the host's texts, `<html
  lang data-theme>`, and every module through `runtime.preferences`
  (`useLanguage`, `useTheme`; a `system` theme as the `light` or `dark` it
  resolves to, again when the system changes). The choice is saved on the
  account (`PATCH /auth/me` with `If-Match`), and every browser starts with
  it at sign-in. It is also kept in this browser per user (`localStorage`,
  `src/services/createHostPreferences.ts`), only as the fallback for a value
  the account does not hold; a choice that cannot be saved still applies
  here, and a toast says so.
- **Authenticator apps** (`/auth/mfa-factors`): add one (name, QR code and
  first code, then ten recovery codes shown once; leaving before the first
  code removes the pending app), new recovery codes, remove one. Where the
  platform answers `403 reauthentication_required`, a dialog (a step of the same dialog when adding an app) asks for a code
  of an app or a recovery code (`/auth/sessions/current/reauthenticate`) and
  the change is sent again. The last active app has no removal for an
  emergency account or when the organization requires MFA; after single
  sign-on a note says that the identity provider asks for the second factor.
- **Sessions**: the user's browsers, the most recently active first; any
  but the current one can be signed out.
- **Sections of modules**: the plugins of `platform.account.sections`
  (`AccountPluginSections`), each under its title: what a person decides
  only for themselves.

## Notifications

The bell in the top bar, left of the user menu, shows the number of the
user's unread notifications (`99+` above 99) and opens their list, in
[`src/modules/notifications/`](./src/modules/notifications/) (the host
domain of the `notifications` module of `service-platform`). Title and body
come from the platform in the user's language.

- **List**: newest first, ten at a time, "Show Older" reads the next page;
  an unread one is marked and bold. Its title opens the page it is about
  (the notification's `link`, `/<slug>/…`), marks it as read and closes the
  list. Loading, empty and error states (with "Try Again") show in the list.
- **Mark as read**: one by its button, or "Mark All as Read" for the unread
  ones counted (up to 100); each is read for its `ETag` and then changed
  (`GET`, `PATCH /auth/notifications/{id}`).
- **Up to date**: `platform.notification.created` on the realtime channel
  (the host's `events`, in `HostContext`) reads the count and the list
  again. The channel may lose it, so both are also read again whenever the
  page becomes visible.

## Organisation screens: teams, roles and permissions

In the organisation's sidebar, users (active), teams, service accounts
(active) and products (enabled) show how many there are (`count` of
`HOST_NAVIGATION`, `NAVIGATION_COUNTS`): one small request each, kept for a
minute and read again when the console changes the list. A number that cannot
be read is left out, as is one from 10,000 on.

Pages of the host below `/organization/` for admins of a self-hosted
bundle: the teams in the directory domain
([`src/modules/directory/`](./src/modules/directory/)), roles,
permissions and assignments in the access domain
([`src/modules/access/`](./src/modules/access/), named after the `access`
module of `service-platform`). Its texts are in its own locales
(`useAccessText`); every request runs in a query hook of its `hooks/`
(the catalogue of roles and permissions, a subject's direct access, a
role with its `ETag`, and one hook per change):

| Path                                      | Shows                                                                                                   | Sidebar needs             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------- |
| `/organization/teams`                     | Teams as a tree with their members on demand, search, create, move by dragging or with "Move to Team"   | `platform.view_directory` |
| `/organization/teams/$teamId`             | Edit (name, parent team), delete, subteams, direct members, roles and permissions given to the team     | (row of the list)         |
| `/organization/roles`                     | Built-in roles (`owner`, `admin`, `member`) and custom roles with their permissions and holders, create | `platform.view_access`    |
| `/organization/roles/$roleId`             | Its permissions with a search (whole set, never `owner`'s), edit and delete, who holds it               | (row of the list)         |
| `/organization/permissions`               | The catalogue: the platform's and each product's permissions with their labels                          | `platform.view_access`    |
| `/organization/permissions/$permissionId` | Who holds it directly, give and take it                                                                 | (link from the list)      |

- **The drawer.** A click on a team or a member in the tree opens it in the
  `Drawer` of the module SDK; the address keeps it (`?open=teams:<id>`,
  `?open=users:<id>`, and `from=teams:<id>` for the way back from a member to
  the team). "Open Full Page" leads to the page of its own.
- **Synced** teams and users come from a directory (`managedBy`): they are
  marked and cannot be edited, moved or deleted here.
- **Moving members** sends `POST /organization/teams/{id}/move-members`: all
  of them change teams in one step, or nobody does.
- **The API decides.** Controls are shown by the session's permissions
  (`platform.manage_teams`, `platform.manage_access`), only as a
  convenience. Refusals of the API (no escalation `permission_not_held`,
  `product_not_enabled`, a change made meanwhile `412`, …) are shown in
  the dialog or a toast in the page's language.
- **Assignments** go to users, teams (with or without `shouldIncludeSubteams`)
  and service accounts, from the team page (`AccessSection`, reusable for
  users and service accounts) and from a role or permission page
  (`AssigneesSection`). The team and service account pages of the
  directory take their access section as a slot (`accessSection`), which
  their routes (`routes/teamRoute.tsx`, `routes/serviceAccountRoute.tsx`)
  fill from `src/modules/access/` (`TeamAccessSection`,
  `ServiceAccountAccessSection`), so the directory imports no other domain.
  The principal picker (`PrincipalPicker` of `@fundusstack/module-sdk/components` over the organisation) and link that the domains use are shared
  (`src/components/OrganizationPrincipalPicker.tsx`, `PrincipalLink.tsx`). `member` is never given or taken. Before giving,
  the screens read the subject's own assignments and leave out what it
  holds already, since giving it again would replace a team assignment's
  reach.
- **Reads** use the hooks of `@fundusstack/platform-sdk/react` through a
  `PlatformClientProvider` the host sets up with its session `fetch`.
  Writes, and reads that need an `ETag` for `If-Match`, are the host's own
  (`src/hooks/useOrganizationWrite.ts`), since the SDK reads only; after each change
  the queries it made stale are read again (`src/constants/CHANGES.ts`). Creating sends an
  `Idempotency-Key`, the same one for a retry of the same payload.

## Tours

In a demo the host offers the guided tours of the modules (`platform.tours`). `useModuleTours` gives them only while the demo mode
is active, so for every other tenant, in an unknown mode and without a tour there is no question, no entry and no request.

- **The question** (`components/TourOffer.tsx`, on the home page) comes once, when the platform says `isAsked`
  (`GET /auth/me/tour-choice`): only the owner the demo was made for. It names the first tour. Closing it means exploring alone. The
  answer is stored with `PATCH /auth/me/tour-choice`; when that fails, the user goes on all the same and is asked at the next visit.
- **The menus**: every tour is in the user menu and in the command menu, for invited colleagues too. When the owner starts a tour
  there, it changes their answer.

The stories are those of the home page (`TourOffered` and the ones after it), the module tests `test/tours.spec.ts`.

## Support

The host has one place for help, for every user: the page `/support` and a dialog above any other page with the same content
(`SupportContent`), the plugin of `platform.support`. Without a plugin there is no page and no dialog: `/support` is not found, and
every entry is the contact link of the installation itself (`supportUrl` of `GET /organization`). Without both, nothing offers
help.

The user menu, the command menu, the page of a module that does not load, the "i" beside the address of the
organization and every `SupportButton` of a module open the dialog, or the contact link. An address with
`?support=open` (`supportSubject`, `supportMessage`) opens the dialog above its page, only with a plugin; `useRequestedSupport` removes
the parameters. How pages and modules use it:
[Support](../../packages/module-sdk/README.md#support).

## Questions of modules

`SignInQuestions` in the `Shell` renders the plugins of `platform.sign-in-questions`
([Questions after the sign-in](../../packages/module-sdk/README.md#questions-after-the-sign-in)) before the rest of the console, so the
Tab key reaches a question first.

- `QuestionQueueProvider` shows one question at a time. The question for a tour (`TourOfferDialog`) comes first, also before one that
  shows already, because it covers the page.
- A plugin that loads or failed has no place of its own here: inside `QuietPluginsContext`, `PluginLoading` and `PluginFailed` render nothing.

The stories are `SignInQuestion…` of the shell, the module tests `test/questions.spec.ts`.

## Usage events

The host reports what the plugins of `platform.usage-receivers` receive
([Usage events](../../packages/module-sdk/README.md#usage-events)); without one, nothing is collected.

- **Pages.** `src/services/watchUsagePages.ts` listens to the router: a page is announced before it is rendered and counts as
  viewed once it is on the screen. Only the pattern of its route is reported (`routePatternOf`): `/organization/users/$userId` is
  `/organization/users/{userId}`. Another query is no new page, and the screen of a module that still loads is none.
- **Flows.** The dialogs and forms that create, invite, assign or register something use `useUsageFlow`, each with the name in
  the [list of the host](../../.docs/host-extension-points-and-events.md#extension-points-the-host-owns).
- **Errors.** A page that crashes shows the error in its own place, so the sidebar and the top bar stay, and is reported
  (`defaultOnCatch` in `createHostRouter`), as is a plugin that crashes.

- **Recordings.** `isRecordablePage` decides whether the screen may be recorded on a page (`isRecordable` of the announcement):
  not for a route with `NEVER_RECORDED_PAGE` (secrets and their sources, identity providers, the certificate authority, a
  customer service, support, and the pages of modules at `/organization/<page>`), an address no page has, or a module that does
  not set the marks or that a customer registered. `Shell` marks the content of such a page as never recorded as well.

The story is `WithUsageReceiver` of the module pages, the module tests `test/usage.spec.ts`.

## Command menu

The search in the middle of the top bar, or ⌘K or Ctrl+K anywhere in the console,
opens the command menu (`CommandMenu` of `@fundusstack/module-sdk/components`, wired in
[`src/hooks/useCommandGroups.ts`](./src/hooks/useCommandGroups.ts)). It offers, filtered by what the user
types and by the permissions that show each entry:

- **Actions**: the platform's own (`hostActions.ts`: invite user, create
  team, role, service account, webhook) and the plugins of
  `platform.command-menu.commands` of the modules the user can open. An action opens its page with `?action=<action>`;
  the page answers with `useRequestedAction` of `@fundusstack/module-sdk`
  and opens its dialog (`invite` on the users page, `create` on teams,
  roles, service accounts and webhooks).
- **Go to**: every page of the console: the host's pages and every module's navigation, whichever the sidebar shows.
- **Account**: profile, my applications, the [tours](#tours), the [support](#support) and sign out.
- **Search results**: from two characters on, users, teams, roles, service
  accounts, applications and webhooks the platform finds
  (`entitySearches.ts`, five of each, only of the kinds whose permission the
  user holds). Applications have no page of their own, so one opens its list
  searched for its name (`?search=<name>`).

A new action of the platform is an entry in `constants/HOST_ACTIONS.ts` and a
`useRequestedAction` call on its page. An action whose feature is off in a demo stays in the menu and leads to its page,
which shows the explanation instead of the dialog.

## Adding a screen of the platform

Every route of the host is a file in [`src/routes/`](./src/routes/), named
`<name>Route.tsx`, that creates exactly one route at module level
(`export const usersRoute = createRoute({ getParentRoute: () => shellRoute, … })`).
A new screen of the platform is such a file below `shellRoute` (the layout)
and an entry in [`src/constants/HOST_ROUTES.ts`](./src/constants/HOST_ROUTES.ts);
its sidebar entry, if any, goes into
[`src/constants/HOST_NAVIGATION.ts`](./src/constants/HOST_NAVIGATION.ts)
(`group` `main` or `organization`, section, icon, the key of its label among
the host's texts, and the tenant-wide permission that shows it). Pages read
the session with `useHost()` and the platform API with the hooks of
`@fundusstack/platform-sdk/react`, add their texts to `src/locales/{en,de}/host.json` and are
built from `@fundusstack/module-sdk/components` only. A page path must not be a module slug.

Show a text of the translations with `t.fixed("key")` (`i18n.fixed` of `useHost()`) wherever a component takes a `ReactNode`, so
that it stays readable in a recording; everything else is masked. A page or dialog with a secret, token, code, private key or
certificate is never recorded: `staticData: NEVER_RECORDED_PAGE` of its route, `NeverRecord` around the dialog
([Marks for recordings](../../packages/module-sdk/README.md#marks-for-recordings)). `test/stories.spec.ts` checks every story; add the
names of new mock data to `test/fixtures/apiValues.ts`.

A screen that connects a system of the customer or stores a credential offers nothing of it in a demo, where the platform
refuses it: `useIsFeatureOff(PLATFORM_FEATURES.…)` hides the buttons, forms and the dialog of `?action=…`, and
`FeatureOffNotice` stands in their place with the explanation and "Talk to us". Reading and deleting stay. Each such page has
a story `…InDemo` with `IN_DEMO` of the fixtures, and `test/ownSystemsOff.spec.ts` checks both kinds of tenant.

The modules' routes are created at runtime, one `/<slug>` route per module
(`routes/moduleStatusRoute.tsx`, `routes/modulePagesRoute.tsx`, each with a
child `$` of `routes/moduleAnyAddressRoute.tsx`). `services/assembleRouteTree.ts`
puts them below the layout, after the host's pages and before the page not
found; `createHostRouter` and `mountModules` in `services/` read that tree
right after it is assembled, since the root, the layout and the host's pages
are the same route objects in every router of the page.

## Layout

The layout follows policy 07 § 7.2: shared code in the top-level folders,
each domain in `src/modules/<domain>/`.

| Path              | Contents                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/index.tsx`   | The entry: fonts, styles, then a screen without the console or `startHost`, after `src/cspNonce.ts` (first entry of the build)                   |
| `src/components/` | `HostConsole`, the shell, sidebar, menus, the home, not-found and startup pages, compositions of `@fundusstack/module-sdk/components` they share |
| `src/hooks/`      | Shared hooks: `useHost`, sign-out, the command menu, focus, debouncing, scoped query keys                                                        |
| `src/providers/`  | The host's context and the product focus                                                                                                         |
| `src/services/`   | Bootstrap (`startHost`, `bootHost`), loading and checking modules, the access check, JSON:API                                                    |
| `src/interfaces/` | The interfaces of the shared code                                                                                                                |
| `src/constants/`  | Shared constants: permissions, paths, limits                                                                                                     |
| `src/locales/`    | The host's English and German texts                                                                                                              |
| `src/modules/`    | Host domains named after the modules of `service-platform`                                                                                       |
| `src/routes/`     | One file per route: the root, the layout, the host's pages, the factories of module routes                                                       |

The oxlint rules of policy 07 § 7.16 (3) are errors for every file in `src/`,
and `fundus/no-module-import` keeps domains from importing each other and
shared folders from importing a domain (§ 7.8 (4), (5)), the route stories
next to the routes included. The tests and their fixtures are in `test/`, outside
`src/` (policy 06 § 6.2 (1), § 6.4). The page template `index.html` lies next to `rsbuild.config.ts`,
outside `src/`, since § 7.3 (1) allows no HTML file there.

## Development

```bash
pnpm build                                   # dist/, in both images
pnpm test:modules                            # (from the root) builds Storybook, runs test/*.spec.ts in Chromium
pnpm storybook                               # every route as a story on http://localhost:6008
pnpm dev                                     # the host on http://localhost:3100
```

`pnpm dev` serves the host on `http://localhost:3100` and proxies `/api/` and
`/_modules/` to a running platform (`FUNDUS_PLATFORM_URL`, default
`http://localhost:3000`, the compose setup of `deploy/compose/`). A module
under development runs as a local module (below), in the development host as
in any tenant. The host has no Vitest tests: its behaviour is tested by the
module tests below. The service tests of `apps/service-platform` check how the
service serves the host page (`features/flows/hostPage.feature`,
`hostPageLocalModules.feature`) and, in `features/flows/moduleHost.feature`,
that the built host loads the sample module `notes` through the module proxy.

## Local modules

A user with `platform.develop_modules` runs a module from their own machine
inside the tenant, only for themselves (note _Module federation_, Local
modules for development):

- The development section of the profile (`LocalModulesSection`, registry
  domain) enters a slug and an address, `http` or `https` with the host
  exactly `localhost` or `127.0.0.1`, a port and nothing else
  (`isLocalModuleUrl`, the platform's rule). A slug the user has gets the new
  address and is switched on. Rows switch a module on or off and remove it.
  It explains what to check when the module does not answer: the dev
  server's `hostOrigins`, the browser's permission for local network access,
  and `https://localhost` in Safari, which blocks `http://localhost` on an
  HTTPS page.
- At boot the host reads `GET /auth/local-modules` only with the permission
  (`readLocalModules`), checks every address again and loads each switched-on
  one directly from `<url>/mf-manifest.json` (`withLocalModules`,
  `moduleEntryOf`): in place of the registered module with its slug, or last
  with a new slug. It runs the same checks as every module.
- The banner of the layout (`LocalModuleBanner`, `AppShellBanner`) names every
  local module the page loaded and switches them all off.
- Every change loads the page again (`IBootedHost.reload`), because the
  modules and the Content Security Policy of the page change with it. Stories
  count it on the page (`storyReloads`) instead.
- Without a local module, every module loads from the module proxy of the
  tenant's origin: the page loads no script from another origin.

## Storybook

Every route of the host has its stories in the `*.stories.tsx` next to the
file that defines it (`src/routes/usersRoute.stories.tsx`, and for the screens
before the console `src/modules/identity/components/SignInPage.stories.tsx`
and its neighbours), titled `Routes/<route>`. Every story boots the console as
`startHost` boots it (`bootHost`, `HostConsole`, `watchHostAccess`), at the
story's `parameters.route.path` in a memory history, so a page can be changed
without the platform or a sign-in. `test/fixtures/routeStories.tsx` holds what
the stories share (`routeMeta`, `at`). The startup error is a story of the
root route.

- **Data.** MSW answers the platform API with `platformHandlers()` of
  `test/fixtures/platformHandlers.ts`, in memory from
  `test/fixtures/platformFixtures.ts` (shapes of the OpenAPI document of
  `service-platform`): the owner `ADMIN` or a `MEMBER`, the directory,
  teams, roles, service accounts, products, the modules of the tenant,
  applications, webhooks, sign-in and consent. Writes change the lists of
  their story. A story that needs other answers puts its own handlers in
  front of them. No remote is loaded: `sampleFederation` of
  `test/fixtures/sampleModules.tsx` serves module configurations from
  memory, the sample module `notes` (pages, navigation, a command, a home
  widget and an extension point for one banner) and the mock products
  `gateway` and `connector`; `x-guide` offers a tour (`modulesWithTour`); `x-usage` receives the usage events and `crashing` has a page and a
  home widget that crash; `x-survey`, `x-greeting` and `x-unwell` (`questionModules.tsx`, `modulesWithQuestions`) ask something after the sign-in, the last one in vain; `legacy` fails to load, and `reports` is
  a product not enabled for the organization (only the products overview
  shows it). The stories of module loading add the modules of the module
  tests to the list (`platformHandlers({ modules })`).
- **Controls of the stories.** Module tests change the platform while a
  story runs: `POST /__story/notifications` adds a notification,
  `POST /__story/access` changes the session's permissions, user, modules or
  failures and announces an access event (`test/fixtures/storyAccess.ts`).
- **Module tests.** `test/*.spec.ts` are Playwright tests against the
  built Storybook (`storybook-static/`, with MSW's worker), set up by
  `playwright.config.ts` with `@fundusstack/module-sdk/playwright`: a test
  opens a story with `openStory(page, "routes-users--users")`, drives the
  page, checks the requests it sends and checks it with `expectAccessible`
  or `test/support/expectSettledAccessible.ts` (axe, colour contrast
  included). The root's `pnpm test:modules` builds Storybook first.
- **One story per route.** `test/stories.spec.ts` opens every story, waits
  for `parameters.route.heading` and the page's reads, and runs axe; it fails
  for a route of the router that no story opens (`uncoveredRoutes`) and for a
  route file in `src/routes/` without a `*.stories.tsx` next to it.
