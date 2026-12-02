# module-platform

The Module Federation host of the Fundus platform (`fundus_platform`,
[ADR G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §4;
[ADR G-0016](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0016-module-contract-and-manifest-schema.md)).
It owns the router, the layout, the navigation, the product switcher and the
plugin slots; every product's console runs inside it. It is not published as
a package: `service-platform` serves its build on every tenant origin, from
the same image `fundus-platform`.

## What it does

1. **Bootstrap after sign-in.** Reads the user, the tenant and the
   effective permissions (`GET /auth/me?include=effectivePermissions`,
   `GET /organization`) and the products the user may use
   (`GET /organization/products?filter[usable]=true`: license gives access
   and `<namespace>.use` held, ADR G-0012 §6.6, §12.5). The platform hands
   it, per product, the remote (`fundus_<namespace>`,
   `/_modules/<slug>/<version>/mf-manifest.json`), the navigation and the
   slot fills the user may see; product origins never reach the browser.
2. **Loading.** Registers the remotes of the `available` products with the
   Module Federation runtime (`registerRemotes`), loads each `./routes`
   (`defineRoutes` of `@funduslabs/module-sdk`), builds the product's
   platform object (`createPlatform`) and its `/<slug>` route
   (`createModuleRoute`), builds the route tree once and starts the router.
   A product that is `incompatible` (its `requiredPlatformVersion` does not
   match), `unreachable`, or whose remote fails to load is shown as
   unavailable; it never stops the others. Products the user may not use
   are never loaded and their paths are not found.
3. **Layout.** `AppShell` of `@funduslabs/ui`: the product switcher with the
   tenant's name, the host's own pages, one sidebar group per product with
   the navigation of its manifest (icons of the `@funduslabs/ui` icon set),
   the user menu with sign-out, and the header with tenant and product.
   English and German (i18next, the user's `locale`, else the browser's).
4. **`usePlatform()`.** Each product's routes and slot fills get the
   platform object of their product: principal, tenant, product,
   permissions, `fetch` with the session cookie, `useEvents` over
   `GET /api/platform/v1/events` (one stream per page), toasts in the host's
   toaster, i18n.
5. **Plugin slots.** `PluginSlot` renders the fills of a slot
   (`<slug>.<view>.<place>`) the platform listed for the user, by `order`,
   each loaded lazily from its remote inside its own error boundary; without
   fills it renders nothing. The platform's own slots are `PLATFORM_SLOTS`
   of `@funduslabs/module-sdk` (`platform.home.widgets` on the home page).
6. **Starting again.** On license and access events (`license.*`,
   permission, role and team membership changes, `session.revoked`), and
   when the access check (every minute while visible, and when the page
   becomes visible) sees other permissions or products or an ended session,
   the page loads again, which discards the router, the query cache and
   every remote's state (ADR G-0016 §4.4). Events alone do not reach every
   affected user. Module assets are revalidated by the platform on each
   load, so revoked access is not served from the browser cache.

7. **Organisation screens** (ADR G-0011 §9), pages of the host itself:
   - `/organization/users` (`platform.view_directory`): the users with
     search, status filter and sorting (hooks of
     `@funduslabs/platform-sdk/react`); with `platform.manage_users` also
     inviting by email and the pending invitations (resend, revoke).
   - `/organization/users/<id>`: the profile; with `platform.manage_users`
     deactivating, reactivating and deleting (GDPR erasure). The user and
     admins also see the authenticator apps (admins reset one), browser
     sessions and personal access tokens, and end them.
   - `/organization/settings` (`platform.manage_organization` in the
     sidebar): name, default language and whether an authenticator app is
     required; read-only for everyone else.
   - `/organization/service-accounts` (`platform.manage_service_accounts`
     in the sidebar): the service accounts with status, owner and expiry;
     creating one (owner, optional expiry).
   - `/organization/service-accounts/<id>`: suspending, reactivating and
     deleting it; its API tokens (creating one shows the secret once, kept
     only in the dialog and never in the query cache; revoking); the roles
     and permissions given to it directly (`platform.view_access`, changes
     with `platform.manage_access`, through `src/access/AssignmentEditor`,
     which the screens of teams can share).
   - `/organization/products` (`platform.manage_licenses` in the sidebar):
     every product the installation offers with the organisation's license
     (status, plan, dates, seats against the limit, other limits). Acquire
     (plan choice; a trial when the plan has one and the organisation never
     had one), activate a trial, change the plan, cancel (at the trial's or
     the license's end, else at once) and renew; read-only for members
     without the permission.
   - `/organization/applications` (`platform.manage_applications`): the
     OAuth applications (MCP clients) that registered themselves, with
     client id, redirect hosts, status, registration and last use, filtered
     by status and name and sorted by the platform. Registration is open, so
     names can repeat: the confirmation names the client id and redirect
     hosts too. Blocking revokes every authorisation and token of the
     application at once; unblocking restores nothing. Without the
     permission nothing is read. Logos are not shown (the host's Content
     Security Policy allows images of the tenant origin only).

   Permissions only hide controls; the platform decides (a denied resource
   is a 404, shown as not found). Writes send the `ETag` of the answer shown
   in `If-Match`, `POST`s an `Idempotency-Key`.
   License and application changes read the resource again with its `ETag`
   just before they ask, so the question describes that state (when access
   ends, for example) and the change is sent against it; only the latest
   click may ask. When the answer to an acquisition is lost, its dialog
   stays open and sends the same request with the same key again.

## Screens before the console

Some addresses start without the console (`src/auth/`): they load no
product and need no session to start, and leave with a full navigation, so
the console starts afresh with the new session.

| Path                          | Screen                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/sign-in?returnTo=…`         | The `LoginScreen` of `@funduslabs/ui` on `/auth/sign-ins` (ADR 0014): email, 6-digit code, authenticator code or its first enrolment with recovery codes, then `returnTo` (a path of the own origin, else `/`). It never says whether an address exists. With a session it continues at once, unless `prompt=login`. A reload resumes the sign-in from `history.state`. |
| `/consent?authorization=<id>` | The consent of the OAuth authorization endpoint (ADR G-0012 §7.5): application, product, claims and the host it returns to; allow or deny, then back to the application.                                                                                                                                                                                                |
| `/invitations/accept#token=…` | Accepting an invitation with the user's name; continues with the MFA enrolment when the organization requires it. The token stays in the fragment and memory.                                                                                                                                                                                                           |

Any other address without a session shows the sign-in, which returns to it.
"My applications" (`/account/applications`, from the user menu) lists the
applications the user allowed to act as them and revokes them.

## Adding a screen of the platform

The host's own pages are listed in [`src/router/hostPages.tsx`](./src/router/hostPages.tsx):
a route factory below the layout and, optionally, a sidebar entry
(`group` `main` or `organization`, icon, label from the host's i18n, and the
tenant-wide permission that shows it). Pages read the session with
`useHost()`, add their texts to `src/i18n/locales/{en,de}.json` and are
built from `@funduslabs/ui` only. A page path must not be a product slug.

## Layout

| Path                | Contents                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `src/startHost.tsx` | Bootstrap: session, products, remotes, router, restart on access events                      |
| `src/bootstrap/`    | Reading the platform API and loading the products' remotes                                   |
| `src/router/`       | Root and layout routes, the route tree, the host's own pages                                 |
| `src/layout/`       | Shell, sidebar, product switcher, user menu                                                  |
| `src/auth/`         | Sign-in flow, consent and invitation API, the screens before the console                     |
| `src/pages/`        | Home, sign-in, consent, invitation, my applications, organisation screens, not found, errors |
| `src/api/`          | JSON:API reads and writes of the host's pages, scoped query keys                             |
| `src/components/`   | Compositions of `@funduslabs/ui` the host's pages share                                      |
| `src/access/`       | Assigning roles and permissions                                                              |
| `src/organization/` | Organisation screens: products and licenses, applications                                    |
| `src/slots/`        | `PluginSlot` and the Module Federation runtime of the page                                   |
| `src/i18n/`         | The host's English and German texts                                                          |

## Development

```bash
pnpm build                                   # dist/, served by service-platform
pnpm test                                    # loading rules, layout, i18n, slots, screens, axe
FUNDUS_DEV_REMOTES=mcp-gateway=http://localhost:3001 pnpm dev
```

`pnpm dev` serves the host on `http://localhost:3100`, proxies `/api/` to a
running platform (`FUNDUS_PLATFORM_URL`, default `http://localhost:3000`, the
compose setup of `deploy/compose/`) and `/_modules/<slug>/` to the dev servers of product remotes (the
preset of `@funduslabs/build` strips cookies and credentials, as the
platform does). The end-to-end features in `apps/service-platform`
(`features/flows/moduleHost.feature`, `organizationScreens.feature`) open the built host in jsdom against
the real service and a sample remote; `features/flows/signInScreens.feature`
drives the sign-in, consent and invitation screens in Chromium (Playwright).
