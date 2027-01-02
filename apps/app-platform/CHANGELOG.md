# @fundusstack/module-platform

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1
  - @fundusstack/module-sdk@0.92.1

## 0.92.0

### Patch Changes

- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0
  - @fundusstack/module-sdk@0.92.0

## 0.91.0

### Minor Changes

- 2ad2d25: Rework the console. Modules and services of the organization share the page "Modules and Services", the certificate authority is a dialog, secrets are in the organization's area, and "Profile" and "My Applications" open as a dialog above the current page. The old addresses of these pages no longer exist.

  Service accounts get a search, an expiry date and their roles and permissions when they are created, invitations get teams and roles, and webhooks, modules and services can be edited in a dialog. Pages show placeholders in the shape of their content while they load, and forms check a field when the user leaves it.

### Patch Changes

- Updated dependencies [57e6997]
- Updated dependencies [af4ad71]
  - @fundusstack/module-sdk@0.91.0
  - @fundusstack/platform-sdk@0.91.0

## 0.90.0

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0
  - @fundusstack/module-sdk@0.90.0

## 0.89.0

### Minor Changes

- f1b875b: The organization pages are reworked. Teams show as a tree with their members, which can be dragged to another team; users, service accounts and teams open in a drawer beside the list. Roles show who holds them and what they allow, and lists have a menu with actions on every row. Roles and permissions are chosen from tiles with a search. Subpages have a bar with the way back instead of breadcrumbs. Identity providers are among the settings, and the organization's settings have an entry per section.
- 588091f: Pages and dialogs are marked for recordings of the screen: only fixed texts of the console stay readable, and pages with secrets, certificates or sign-in data are never recorded. The announcement of a page says whether it may be recorded (`isRecordable`); an unknown address and the modules of customers never may. Nothing is recorded without a module that does so.
- 9548289: The console shows the questions of modules after the sign-in (`platform.sign-in-questions`), one after the other and without blocking the page, and their sections on the page "Profile" (`platform.account.sections`). A question that is slow or fails is not noticed. Without a module that uses them, nothing changes.
- c615357: The console reports viewed pages (the pattern of the route only), its important flows and errors of the interface to the plugins of `platform.usage-receivers`; without one, nothing is collected. A page that crashes shows its error in its own place, and the sidebar and the top bar stay.

### Patch Changes

- Updated dependencies [dcaf42b]
- Updated dependencies [1bdcb2e]
- Updated dependencies [2b499d7]
- Updated dependencies [d6b26ad]
- Updated dependencies [dc250b7]
- Updated dependencies [4e32a20]
- Updated dependencies [a0fc578]
  - @fundusstack/module-sdk@0.89.0
  - @fundusstack/platform-sdk@0.89.0

## 0.88.1

### Patch Changes

- @fundusstack/module-sdk@0.88.1
  - @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Minor Changes

- 2ebb747: The user menu and the command menu have an entry "Support". With a module that provides the help it opens a dialog above the page, and there is a page `/support` and links with `?support=open`. Without one, the entry is the contact link of the installation.

### Patch Changes

- Updated dependencies [88794b1]
- Updated dependencies [88794b1]
- Updated dependencies [fbfe1a7]
  - @fundusstack/module-sdk@0.88.0
  - @fundusstack/platform-sdk@0.88.0

## 0.87.0

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0
  - @fundusstack/module-sdk@0.87.0

## 0.86.0

### Patch Changes

- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [39fb2c2]
- Updated dependencies [d8381f7]
- Updated dependencies [39fb2c2]
- Updated dependencies [184b6f2]
- Updated dependencies [39fb2c2]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [d8381f7]
- Updated dependencies [f0d4d88]
  - @fundusstack/module-sdk@0.86.0
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/module-sdk@0.85.0
  - @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.30.2

### Patch Changes

- 3cbd6dd: The settings of the logo say how long to wait at the limit of uploads, and a message about a file goes when the logo is removed.
- Updated dependencies [b790e34]
- Updated dependencies [dac838a]
  - @fundusstack/ui@3.10.2

## 0.30.1

### Patch Changes

- d3a5990: Screen readers announce why a logo was not accepted.
- Updated dependencies [dcbf3da]
  - @fundusstack/ui@3.10.1
  - @fundusstack/module-sdk@0.82.1

## 0.30.0

### Minor Changes

- a81870f: The top bar and the organization menu show the logo of the organization, or its initials without one. The organization
  settings upload, change and remove it; an SVG becomes a PNG in the browser before it is uploaded.

### Patch Changes

- Updated dependencies [54b0eff]
- Updated dependencies [046f27b]
- Updated dependencies [d3d932f]
  - @fundusstack/core@0.21.0
  - @fundusstack/platform-sdk@0.41.0
  - @fundusstack/ui@3.10.0
  - @fundusstack/module-sdk@0.82.0
  - @fundusstack/secrets@0.15.4

## 0.29.0

### Minor Changes

- 613bcdd: In a demo the console reports a click on "Talk to us" with the feature, without the user, if the installation wants to know.
- d94c2ce: Strangers can no longer use up the mails of an installation by asking for sign-in codes of addresses they know, nor lock a
  person out of a browser they signed in with before. The people in a demo cannot use the mails up either.

  - Within the pause after a mail with a code, a further sign-in of the address causes no mail and takes the code that is out,
    so its owner can sign in with it in any browser, once. The pauses grow from `platform.durations.signInCodeResend` (30 s) up
    to the new `platform.durations.signInCodePauseLimit` (10 minutes, with which nobody waits). `resendAvailableAt` says when the
    next mail can go out.
  - The new `platform.rateLimits.signInCodesPerDay` limits the codes in 24 hours to users in browsers that never signed in with
    their address, over the whole installation. It is off by default and meant for a mail service with a daily allowance. Beyond
    it the sign-in answers as usual and sends nothing, because a refusal would tell which addresses have an account; the code
    screen of `LoginScreen` tells everybody after a minute what to do when no email came.
  - The new `platform.rateLimits.invitationsPerDay` limits the invitations and welcome mails the people of one tenant send in 24
    hours (`429` with the new error code `mail_limit_reached`), `platform.rateLimits.demoMailsPerDay` all mails those in one demo
    cause, their sign-in codes included, and `platform.rateLimits.allDemosMailsPerDay` those of all demos together. All are off by
    default.
  - A browser that signed in with the address in the last 30 days has pauses and limits of its own. It gets the new cookie
    `fundus_known_browser`, which names nobody and ends with the sign-out, when the session is revoked and, in a demo, with the
    demo. The addresses are counted under a keyed hash.
  - When a sign-in is refused for longer than a minute, the page says from when it is possible again.
  - New metric `fundus_platform_sign_in_refusals_total{limit}`, and in the chart `service-platform` the alert
    `FundusSignInCodesUsedUp`.

  **Changed default:** `platform.durations.signInAddressWindow` is 1 hour instead of 10 minutes, and
  `platform.rateLimits.signInsPerAddress` (5) counts per address and client network, four times as many over all networks. So a
  sixth sign-in with one address from one network in a browser that is not known waits up to an hour. Somebody with four or more
  networks can still keep an address out of such browsers.

  **Check `gateway.http.trustedProxies`:** behind an Ingress or load balancer that is not listed there, all clients count as one
  network, and 5 requests of a stranger keep an address out of new browsers for an hour.

  Tests that sign the same address in repeatedly and wait for a new mail each time need `signInCodeResend: 1s` and
  `signInCodePauseLimit: 1s`, and a higher `signInsPerAddress`.

- 48e4df3: In a demo the console asks the owner once whether they want a tour or explore on their own, and lists the tours of the modules in the
  user menu and the command menu. Without a module that offers a tour nothing changes.

### Patch Changes

- Updated dependencies [f06c99c]
- Updated dependencies [a930000]
- Updated dependencies [42b6eef]
- Updated dependencies [9bc0c25]
- Updated dependencies [d94c2ce]
- Updated dependencies [0e2bc8e]
- Updated dependencies [2d486be]
  - @fundusstack/ui@3.9.0
  - @fundusstack/module-sdk@0.81.0
  - @fundusstack/platform-sdk@0.40.0
  - @fundusstack/core@0.20.0
  - @fundusstack/secrets@0.15.3

## 0.28.2

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.80.2

## 0.28.1

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.80.1

## 0.28.0

### Minor Changes

- f5f97b9: The console reads the demo mode of the tenant with the session and passes it to every module.
- d3b943a: In a demo, the console explains that own systems and secrets are off and links to "Talk to us", in place of the buttons and
  forms, also when a page is opened directly or from the command menu.
- f712034: The sign-in and the page that accepts an invitation link the privacy notice of the installation when the platform names
  one (`platform.privacy`).

### Patch Changes

- Updated dependencies [aa1c0c4]
- Updated dependencies [a8159cc]
- Updated dependencies [0c47665]
- Updated dependencies [e4e5e14]
- Updated dependencies [1327755]
- Updated dependencies [7d3a9bd]
- Updated dependencies [f708eaf]
- Updated dependencies [b9d95e6]
- Updated dependencies [236a164]
- Updated dependencies [f712034]
- Updated dependencies [ea9efee]
  - @fundusstack/platform-sdk@0.39.0
  - @fundusstack/core@0.19.0
  - @fundusstack/module-sdk@0.80.0
  - @fundusstack/ui@3.8.0
  - @fundusstack/secrets@0.15.2

## 0.27.8

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.79.1

## 0.27.7

### Patch Changes

- Updated dependencies [cfc711e]
  - @fundusstack/platform-sdk@0.38.0
  - @fundusstack/module-sdk@0.79.0

## 0.27.6

### Patch Changes

- @fundusstack/module-sdk@0.78.0

## 0.27.5

### Patch Changes

- @fundusstack/module-sdk@0.77.0

## 0.27.4

### Patch Changes

- @fundusstack/module-sdk@0.76.0

## 0.27.3

### Patch Changes

- @fundusstack/module-sdk@0.75.0

## 0.27.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/module-sdk@0.74.2
  - @fundusstack/platform-sdk@0.37.1
  - @fundusstack/secrets@0.15.1
  - @fundusstack/ui@3.7.1

## 0.27.1

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.74.1

## 0.27.0

### Minor Changes

- 3d89b8c: The URL of a secret source, a customer service, a customer module and a webhook can be chosen from the addresses that a module offers. An address that needs a client certificate switches it on for a secret source. Without such a module the forms stay as they are.

### Patch Changes

- Updated dependencies [fb43099]
- Updated dependencies [20445b6]
  - @fundusstack/module-sdk@0.74.0
  - @fundusstack/ui@3.7.0

## 0.26.3

### Patch Changes

- Updated dependencies [762db2a]
  - @fundusstack/platform-sdk@0.37.0
  - @fundusstack/module-sdk@0.73.0

## 0.26.2

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.72.1

## 0.26.1

### Patch Changes

- f96ac34: "New folder" on `/secrets` creates a folder of the internal store again; the platform refused it because the page named a path in a secret source without a source.
- Updated dependencies [ce4de0c]
- Updated dependencies [9e55b88]
- Updated dependencies [76bdff4]
- Updated dependencies [c84e5a7]
- Updated dependencies [729243e]
  - @fundusstack/module-sdk@0.72.0
  - @fundusstack/platform-sdk@0.36.1
  - @fundusstack/ui@3.6.0

## 0.26.0

### Minor Changes

- 6d357d5: The secrets of the organization, `/secrets`: a browser of folders with a breadcrumb, a table and a search in every folder, folders of the internal store or backed by a secret source, whose paths are navigated live, and who has which right on a folder. `/secrets?reference=secret://…`, where `SecretField` links to, opens one secret: its facts, its value on demand for whoever may reveal it (it hides after 30 seconds and is kept in no cache), "Replace value", the services that use it, and its deletion, which lists the services that block it. A `.env` file can be imported into a folder. `/secrets/sources` lists the secret sources with their status, registers, changes and removes them and tests the connection. The navigation has "Secrets" and "Secret sources", the command menu "New secret" and "New source".

### Patch Changes

- Updated dependencies [74800e9]
- Updated dependencies [430f4af]
- Updated dependencies [593df69]
- Updated dependencies [fea644c]
  - @fundusstack/module-sdk@0.71.1
  - @fundusstack/ui@3.5.0

## 0.25.0

### Minor Changes

- b846044: The host reads issued credentials from `meta.credential`.

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [16adc69]
- Updated dependencies [b1c4d01]
- Updated dependencies [1812d96]
- Updated dependencies [17f5394]
- Updated dependencies [e973340]
- Updated dependencies [e01bf6e]
  - @fundusstack/core@0.17.0
  - @fundusstack/module-sdk@0.71.0
  - @fundusstack/platform-sdk@0.36.0
  - @fundusstack/ui@3.4.0

## 0.24.10

### Patch Changes

- Updated dependencies [c1f727c]
- Updated dependencies [112a5b6]
  - @fundusstack/core@0.16.0
  - @fundusstack/platform-sdk@0.35.3
  - @fundusstack/module-sdk@0.70.0
  - @fundusstack/ui@3.3.3

## 0.24.9

### Patch Changes

- Updated dependencies [3793c26]
- Updated dependencies [a136c6d]
  - @fundusstack/core@0.15.0
  - @fundusstack/platform-sdk@0.35.2
  - @fundusstack/module-sdk@0.69.0
  - @fundusstack/ui@3.3.2

## 0.24.8

### Patch Changes

- Updated dependencies [f7db930]
- Updated dependencies [5b31372]
  - @fundusstack/core@0.14.0
  - @fundusstack/platform-sdk@0.35.1
  - @fundusstack/module-sdk@0.68.0
  - @fundusstack/ui@3.3.1

## 0.24.7

### Patch Changes

- Bundles the new versions of `@fundusstack/ui`.
- Updated dependencies [f813468]
  - @fundusstack/ui@3.3.0

## 0.24.6

### Patch Changes

- ef781a5: The images upgrade their Alpine packages, so they ship security fixes such as busybox 1.38.0-r12 (CVE-2026-124747) before a new node image does.
- @fundusstack/module-sdk@0.67.1

## 0.24.5

### Patch Changes

- @fundusstack/module-sdk@0.67.0

## 0.24.4

### Patch Changes

- Updated dependencies [c8368dc]
  - @fundusstack/platform-sdk@0.35.0
  - @fundusstack/module-sdk@0.66.0

## 0.24.3

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/platform-sdk@0.34.1
  - @fundusstack/module-sdk@0.65.0
  - @fundusstack/ui@3.2.2

## 0.24.2

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.64.1

## 0.24.1

### Patch Changes

- Updated dependencies [cdc3089]
  - @fundusstack/platform-sdk@0.34.0
  - @fundusstack/module-sdk@0.64.0

## 0.24.0

### Minor Changes

- 85ea3bd: The host offers the extension point `platform.organization-settings.sections` (`platformOrganizationSettingsSections`): a module adds a section with a `title` to the organization settings page, below the host's own settings. A section that needs a permission sets `isEnabled`. The development host shows these plugins too.

### Patch Changes

- Updated dependencies [85ea3bd]
  - @fundusstack/module-sdk@0.63.0

## 0.23.3

### Patch Changes

- @fundusstack/module-sdk@0.62.0

## 0.23.2

### Patch Changes

- Updated dependencies [7febcf6]
  - @fundusstack/platform-sdk@0.33.2
  - @fundusstack/module-sdk@0.61.0

## 0.23.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/module-sdk@0.60.1
  - @fundusstack/platform-sdk@0.33.1
  - @fundusstack/ui@3.2.1

## 0.23.0

### Minor Changes

- 8fd6ce1: The page of an identity provider has a "Test" button. The platform fetches the provider's discovery document and keys, and the page shows each check (discovery document, issuer, endpoints, signing keys) as passed, failed with its reason, or not checked. The test signs nobody in and changes nothing.

### Patch Changes

- Updated dependencies [7605188]
- Updated dependencies [bda5b07]
  - @fundusstack/platform-sdk@0.33.0
  - @fundusstack/module-sdk@0.60.0

## 0.22.1

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.59.1

## 0.22.0

### Minor Changes

- dd66b3d: The administration of modules checks a customer module before it switches it on. Registering a module, or changing its URL, saves it switched off; the admin's browser then loads it from the module proxy's path for checks (`/_modules/_check/<slug>/…`) and runs the host's checks, together with the modules on the page. A module that passed is switched on; a defective one, or one that cannot be loaded, stays off. Its page shows the result of each step, the reason of a failure and the conflicts with other modules. "Switch on" runs the same checks first. Nothing about the checks is sent to a service.

## 0.21.0

### Minor Changes

- 6497278: A developer with `platform.develop_modules` runs a module from their own machine inside a tenant. The development
  section of the profile enters a slug and an address (`http` or `https`, host exactly `localhost` or `127.0.0.1`, with a
  port and nothing else), switches local modules on and off and removes them, and explains what to check when a module
  does not answer. The host checks every address again, loads each switched-on local module directly from its
  development server in place of the registered module with its slug, or last with a new slug, and runs the same checks
  as for every module. A banner on every page names the local modules and switches them off; every change loads the page
  again. A user without a local module loads no script from another origin.

  The UI kit has `AppShellBanner` and the `banner` slot of `AppShell`. `defineHostConfig` of `@fundusstack/build` no
  longer takes `devRemotes`, and `pnpm dev` of the host no longer reads `FUNDUS_DEV_REMOTES`: a module under development
  runs as a local module.

### Patch Changes

- Updated dependencies [6497278]
  - @fundusstack/ui@3.2.0
  - @fundusstack/module-sdk@0.59.0

## 0.20.1

### Patch Changes

- Updated dependencies [6c19189]
  - @fundusstack/platform-sdk@0.32.0
  - @fundusstack/module-sdk@0.58.0

## 0.20.0

### Minor Changes

- 3209063: Organization settings can enforce single sign-on and create accounts at the first single sign-on (just-in-time
  provisioning). Before enforcing it, the page warns when no active user is an emergency (break-glass) account, and
  the platform's refusals that would lock members out (`identity_provider_required`, `break_glass_user_required`)
  show at the switch. Admins mark a user as an emergency account on the user's page, and the list of users shows a
  badge for them.

## 0.19.0

### Minor Changes

- 5838ca0: The administration of modules, `/organization/modules` (`platform.manage_modules`): every module of the organization
  in registration order with its source, slug, version and state; registering, changing, switching off and removing
  customer modules, with the platform's refusals at the slug and the URL; a confirmation of the module's risk before
  every registration and change of the URL; a link to the certificate authority its server must trust; and live
  warnings from the host's own checks (a defective module with its reason, a plugin for a version that is not offered,
  an extension point for one plugin that several modules want). The warnings stay in the browser.

## 0.18.0

### Minor Changes

- 1f69ae0: Admins with `platform.manage_identity_providers` manage the organization's OIDC identity providers under
  Organization › Identity providers: list, add, edit, enable, disable and delete them, and copy the redirect URI to
  register at the provider. The client secret is write-only: it is typed when a provider is added, replaced only
  when the "Replace secret" field is filled, and never shown again.

### Patch Changes

- Updated dependencies [1f69ae0]
  - @fundusstack/platform-sdk@0.31.0
  - @fundusstack/module-sdk@0.57.1

## 0.17.0

### Minor Changes

- 5a70a61: The sign-in offers the organization's identity providers from `GET /auth/sign-in-methods`: a button per provider
  starts a single sign-on and returns to the requested page, and a failed one (`error=sso_failed`) is reported without
  a reason. With single sign-on enforced, the providers lead and the email code is only offered for emergency
  (break-glass) accounts.

## 0.16.6

### Patch Changes

- Updated dependencies [2c772c0]
  - @fundusstack/platform-sdk@0.30.1
  - @fundusstack/module-sdk@0.57.0

## 0.16.5

### Patch Changes

- Updated dependencies [13a96b0]
  - @fundusstack/platform-sdk@0.30.0
  - @fundusstack/module-sdk@0.56.0

## 0.16.4

### Patch Changes

- Updated dependencies [1d11e96]
- Updated dependencies [1d11e96]
  - @fundusstack/platform-sdk@0.29.0
  - @fundusstack/core@0.11.0
  - @fundusstack/module-sdk@0.55.0
  - @fundusstack/ui@3.1.9

## 0.16.3

### Patch Changes

- @fundusstack/module-sdk@0.54.0

## 0.16.2

### Patch Changes

- @fundusstack/module-sdk@0.53.0

## 0.16.1

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.52.2

## 0.16.0

### Minor Changes

- 810447a: The customer services page shows the state of each service's manifest (not read yet, valid, invalid, cannot be
  fetched) in its own column, with the platform's reason when it is invalid or cannot be fetched. A service's page has
  a "Manifest" section with the state, the reason and when the manifest was last fetched. Products and customer
  services share the `StatusReason` line that shows the platform's reason.

### Patch Changes

- Updated dependencies [2586641]
  - @fundusstack/platform-sdk@0.28.2
  - @fundusstack/module-sdk@0.52.1

## 0.15.63

### Patch Changes

- Updated dependencies [203e89c]
  - @fundusstack/platform-sdk@0.28.1
  - @fundusstack/module-sdk@0.52.0

## 0.15.62

### Patch Changes

- Updated dependencies [fb604b2]
  - @fundusstack/platform-sdk@0.28.0
  - @fundusstack/module-sdk@0.51.0

## 0.15.61

### Patch Changes

- @fundusstack/module-sdk@0.50.0

## 0.15.60

### Patch Changes

- @fundusstack/module-sdk@0.49.0

## 0.15.59

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- Updated dependencies [5977f75]
  - @fundusstack/module-sdk@0.48.4

## 0.15.58

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/platform-sdk`.
- Updated dependencies [cb9bf66]
  - @fundusstack/platform-sdk@0.27.5
  - @fundusstack/module-sdk@0.48.3

## 0.15.57

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- Updated dependencies [06c9e5e]
  - @fundusstack/module-sdk@0.48.2

## 0.15.56

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.48.1

## 0.15.55

### Patch Changes

- @fundusstack/module-sdk@0.48.0

## 0.15.54

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.47.11

## 0.15.53

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.47.10

## 0.15.52

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.47.9

## 0.15.51

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.47.8

## 0.15.50

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- Updated dependencies [d2b254d]
  - @fundusstack/module-sdk@0.47.7

## 0.15.49

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`.
- Updated dependencies [96dca03]
- Updated dependencies [c7d6dae]
  - @fundusstack/platform-sdk@0.27.4
  - @fundusstack/module-sdk@0.47.6

## 0.15.48

### Patch Changes

- Bundles the new versions of `@fundusstack/platform-sdk`.
- Updated dependencies [33b0f25]
  - @fundusstack/platform-sdk@0.27.3
  - @fundusstack/module-sdk@0.47.5

## 0.15.47

### Patch Changes

- Bundles the new versions of `@fundusstack/ui`.
- Updated dependencies [366098e]
  - @fundusstack/ui@3.1.8
  - @fundusstack/module-sdk@0.47.4

## 0.15.46

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.47.3

## 0.15.45

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/core`.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4
  - @fundusstack/module-sdk@0.47.1

## 0.15.44

### Patch Changes

- @fundusstack/module-sdk@0.47.0

## 0.15.43

### Patch Changes

- @fundusstack/module-sdk@0.46.0

## 0.15.42

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`.
- Updated dependencies [eea2b9a]
  - @fundusstack/platform-sdk@0.27.2
  - @fundusstack/module-sdk@0.45.6

## 0.15.41

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`.
- @fundusstack/module-sdk@0.45.4

## 0.15.40

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.45.3

## 0.15.39

### Patch Changes

- Bundles the new versions of `@fundusstack/core`, `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`.
- Updated dependencies [6a740dd]
- Updated dependencies [542765c]
  - @fundusstack/core@0.10.3
  - @fundusstack/platform-sdk@0.27.1
  - @fundusstack/module-sdk@0.45.2

## 0.15.38

### Patch Changes

- Bundles the new versions of `@fundusstack/core`, `@fundusstack/module-sdk`.
- Updated dependencies [5632db4]
  - @fundusstack/core@0.10.2
  - @fundusstack/module-sdk@0.45.1

## 0.15.37

### Patch Changes

- fa7826c: Breaking: booleans of the platform API and configuration start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)).

  API attributes and query parameters of `service-platform` (and the types of `platform-sdk`):

  - `products`: `enabled` → `isEnabled`, `oauthResource` → `isOAuthResource`; `filter[enabled]` → `filter[isEnabled]`, `filter[usable]` → `filter[isUsable]`
  - `tenant-products`: `enabled` → `isEnabled`, `filter[enabled]` → `filter[isEnabled]`
  - `local-modules`: `enabled` → `isEnabled`
  - `evaluations`, `subject-evaluations`: `results[].allowed` → `results[].isAllowed`
  - `authorization-decisions`: `approved` → `isApproved`
  - `users`: `breakGlass` → `isBreakGlass`, `mfaEnabled` → `isMfaEnabled`; meta `sendWelcomeEmail` → `shouldSendWelcomeEmail`
  - `sessions`: `breakGlass` → `isBreakGlass`, `current` → `isCurrent`, `mfa` → `hasMfa`
  - `tenants`, `organization`: `settings.security.mfaRequired` → `settings.security.isMfaRequired` (migration 0039 renames it in the stored settings)
  - `notifications`: `read` → `isRead`, `filter[read]` → `filter[isRead]`
  - assignment meta: `includeSubteams` → `shouldIncludeSubteams`
  - list meta: `rangeTruncated` → `isRangeTruncated`

  Configuration keys of `service-platform`: `http.validateResponses` → `http.shouldValidateResponses`, `oauth.jwksUri.allowHttp` → `oauth.jwksUri.isHttpAllowed`, `oauth.jwksUri.allowPrivateNetworks` → `oauth.jwksUri.canReachPrivateNetworks`, `webhooks.allowHttp` → `webhooks.isHttpAllowed`. The service refuses to start with an old key and names the new one.

  `platform-sdk`: `localModules.create`/`update` take `isEnabled`, `notifications.update` takes `isRead`, `notifications.list`/`page` filter by `isRead`, assignees carry `shouldIncludeSubteams`. `testing`: the fake platform answers evaluations with `isAllowed`, and its interfaces use the new boolean names (`isEnabled`, `isRequired`, `hasPassed`, …).

- Updated dependencies [fa7826c]
  - @fundusstack/platform-sdk@0.27.0
  - @fundusstack/module-sdk@0.45.0

## 0.15.36

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.44.5

## 0.15.35

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.44.4

## 0.15.34

### Patch Changes

- Bundles the new versions of `@fundusstack/core`.
- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1
  - @fundusstack/module-sdk@0.44.2

## 0.15.33

### Patch Changes

- 74be9f0: Breaking for `@fundusstack/platform-sdk`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPlatformClient`, `IRelationship`, `IModule`, …); the arguments of a function are `I<Function>Args`, those of the resources' `create` and `update` named after the operation (`CreateCustomerServiceInput` → `ICreateCustomerServiceArgs`, `UpdateNotificationInput` → `IUpdateNotificationArgs`, …); arguments several functions share have names of their own (`PageSizeInput` → `IPageSize`, `ReceiverOptions` → `IReceiver`). The types of the OpenAPI document are conditional types over `components`, and aliases of other interfaces are interfaces extending them. Constants are in UPPER_SNAKE_CASE. The React entry and the generated types are unchanged. The boolean attributes of the API (`enabled`, `read`, `includeSubteams`) follow with the API. The other packages and the host follow the renames.
- Updated dependencies [74be9f0]
  - @fundusstack/platform-sdk@0.26.0
  - @fundusstack/module-sdk@0.44.1

## 0.15.32

### Patch Changes

- @fundusstack/module-sdk@0.44.0

## 0.15.31

### Patch Changes

- @fundusstack/module-sdk@0.43.0

## 0.15.30

### Patch Changes

- 981731b: Breaking for `@fundusstack/api-client`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IApiError`, `IJsonApiClient`, `IListOperations`, `IResourcePage`, …); `JsonApiClientInput` is `ICreateJsonApiClientArgs`; what every request or list takes has a name of its own: `RequestOptions` → `IRequestSettings`, `ListInput` → `IListSelection`, `SortedListInput` → `ISortedListSelection`; `FetchFunction` is an interface with a call signature. The other packages and the host follow the renames.
- Updated dependencies [981731b]
  - @fundusstack/platform-sdk@0.25.3
  - @fundusstack/module-sdk@0.42.1

## 0.15.29

### Patch Changes

- Updated dependencies [5f2ea7a]
  - @fundusstack/module-sdk@0.42.0

## 0.15.28

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.41.6

## 0.15.27

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.41.5

## 0.15.26

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.41.4

## 0.15.25

### Patch Changes

- 7cf93dc: A read the platform refuses as unknown or hidden (`403`, `404`) is no longer retried: the page says so at once instead of after about 7 seconds. Other failed reads are still retried three times.
- @fundusstack/module-sdk@0.41.3

## 0.15.24

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.41.2

## 0.15.23

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.41.1

## 0.15.22

### Patch Changes

- Updated dependencies [93b8be9]
  - @fundusstack/platform-sdk@0.25.2
  - @fundusstack/module-sdk@0.41.0

## 0.15.21

### Patch Changes

- Updated dependencies [af86488]
- Updated dependencies [af86488]
  - @fundusstack/module-sdk@0.40.1
  - @fundusstack/platform-sdk@0.25.1
  - @fundusstack/core@0.10.0
  - @fundusstack/ui@3.1.7

## 0.15.20

### Patch Changes

- Updated dependencies [1dac9d5]
  - @fundusstack/platform-sdk@0.25.0
  - @fundusstack/module-sdk@0.40.0

## 0.15.19

### Patch Changes

- Updated dependencies [b078b43]
  - @fundusstack/platform-sdk@0.24.0
  - @fundusstack/module-sdk@0.39.0

## 0.15.18

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/core`, `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`, `@fundusstack/ui`.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/module-sdk@0.38.1
  - @fundusstack/platform-sdk@0.23.1
  - @fundusstack/ui@3.1.6
  - @fundusstack/core@0.9.1

## 0.15.17

### Patch Changes

- Updated dependencies [9778138]
  - @fundusstack/platform-sdk@0.23.0
  - @fundusstack/module-sdk@0.38.0

## 0.15.16

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.37.3

## 0.15.15

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.37.2

## 0.15.14

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.37.1

## 0.15.13

### Patch Changes

- Updated dependencies [2147adf]
  - @fundusstack/platform-sdk@0.22.0
  - @fundusstack/module-sdk@0.37.0

## 0.15.12

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`.
- Updated dependencies [f970837]
  - @fundusstack/platform-sdk@0.21.1
  - @fundusstack/module-sdk@0.36.5

## 0.15.11

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`.
- @fundusstack/module-sdk@0.36.3

## 0.15.10

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`.
- @fundusstack/module-sdk@0.36.1

## 0.15.9

### Patch Changes

- e14a7e7: The organization settings live in the tenancy domain (`src/modules/tenancy/`) and follow policy 07: one export per file, their texts in the domain's locales, and the read and the save, with `If-Match`, in TanStack Query hooks. The home, not-found and startup pages are shared components in `src/components/`, and `src/pages/` is gone. The permission to manage the organization is a shared constant.
- 4d38bc0: The webhook list, the page of one subscription with its delivery log and the dialogs that create a webhook and show its secret live in the webhooks domain (`src/modules/webhooks/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook. Creating a webhook and rotating its secret still keep the secret out of every cache. The permission to manage webhooks and the path of their list are shared constants.

## 0.15.8

### Patch Changes

- cbbae93: The products page, the organization's applications, "My applications" and the certificate authority live in the registry domain (`src/modules/registry/`) next to the customer services, and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook. `src/modules/trust/` folds into the registry, the page of a module that cannot be shown moves to the shared components, and the permissions to manage applications and services are shared constants.

## 0.15.7

### Patch Changes

- 5ea15f2: The screens of roles, permissions and assignments, and the access sections of teams and service accounts, live in the access domain (`src/modules/access/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook of the domain. The routes fill the access slots of the team and service account pages from it, and the `If-Match` helper is shared.

## 0.15.6

### Patch Changes

- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/platform-sdk@0.21.0
  - @fundusstack/module-sdk@0.36.0
  - @fundusstack/ui@3.1.5

## 0.15.5

### Patch Changes

- 12e95b7: The screens of users, invitations, teams and service accounts live in the directory domain (`src/modules/directory/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook of the domain. The team and service account pages take their access section as a slot that the route fills, and the principal picker and link are shared components.
- @fundusstack/module-sdk@0.35.0

## 0.15.4

### Patch Changes

- Updated dependencies [ee778f2]
  - @fundusstack/platform-sdk@0.20.0
  - @fundusstack/module-sdk@0.34.0

## 0.15.3

### Patch Changes

- Updated dependencies [e5073de]
  - @fundusstack/platform-sdk@0.19.1
  - @fundusstack/module-sdk@0.33.0

## 0.15.2

### Patch Changes

- 39356b5: The sign-in, consent and invitation screens live in the identity domain (`src/modules/identity/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook under a query client of their own. `src/index.tsx` renders a screen without the console itself and hands `startHost` the sign-in for a missing session as a callback, so the shared code imports no domain.
- cbe7e3b: Every route of the host is a file of its own in `src/routes/` (policy 07 § 7.5): the root, the layout, each host page and the page not found are module-level routes, and the factories of the modules' `/<slug>` routes live there too. The tree is assembled and the router created in `services/`, the sidebar entries are data in `constants/HOST_NAVIGATION.ts`, and the layout gets the notifications through a slot instead of importing them.

## 0.15.1

### Patch Changes

- 56846a4: The host's shared code follows the folder layout and code style of policy 07: bootstrap, layout, command menu, JSON:API helpers and texts move to `components/`, `hooks/`, `providers/`, `services/`, `interfaces/`, `constants/` and `locales/`. Signing out runs as a TanStack Query mutation, and a failed start is reported with `reportError` instead of `console.error`.

## 0.15.0

### Minor Changes

- 8bbe0bd: `app-platform` serves the host page over mutual TLS with the internal authority (`FUN-157`, part D).
  `@fundusstack/static-server` replaces Caddy in its image, with the same rules for the files: only HTTPS when TLS files
  are configured, `403` without a client certificate of the internal
  authority but the health checks, and renewed files read without a restart. The image reads the section `appPlatform`
  of `fundus.config.yaml`; its chart issues a certificate of the internal authority and probes over HTTPS. With `tls`,
  `service-gateway` requires an `https:` `appPlatformUrl` and reaches `app-platform` over its internal mutual TLS, so no
  connection of the gateway is plaintext. Compose issues a certificate for `app-platform` too
  (`./generate-certificates.sh`).

### Patch Changes

- @fundusstack/module-sdk@0.32.0

## 0.14.8

### Patch Changes

- Updated dependencies [4b1a73e]
- Updated dependencies [0b86129]
  - @fundusstack/core@0.8.0
  - @fundusstack/platform-sdk@0.19.0
  - @fundusstack/module-sdk@0.31.0
  - @fundusstack/ui@3.1.4

## 0.14.7

### Patch Changes

- Bundles the new versions of `@fundusstack/module-sdk`, `@fundusstack/platform-sdk`.
- Updated dependencies [9d4eae2]
  - @fundusstack/platform-sdk@0.18.2
  - @fundusstack/module-sdk@0.30.1

## 0.14.6

### Patch Changes

- @fundusstack/module-sdk@0.30.0

## 0.14.5

### Patch Changes

- Updated dependencies [0257013]
  - @fundusstack/platform-sdk@0.18.1
  - @fundusstack/module-sdk@0.29.0

## 0.14.4

### Patch Changes

- 424fd3a: The platform API follows more of policy 08 (`FUN-252` part A). Breaking for clients of the API:

  - The recovery codes of an authenticator app are returned in `meta.secret` as an array, no longer in
    `meta.recoveryCodes` (§ 8.10 (7)): `verifySignInMfa`, `verifyUserMfaFactor` and `regenerateUserMfaRecoveryCodes`.
  - The roles and permissions given directly to a user, team or service account are paged with `page[size]`,
    `page[after]` and `page[before]` (§ 8.9 (1)); the answers carry `links`. The members of a team and the assignees of
    a role or permission also accept `page[before]`.
  - Every timestamp the API accepts is UTC and ends in `Z` (§ 8.7 (2)); a time with an offset is `400`.

  Also: `getAuthorization`, `getPermission`, `getUserApplication` and `getCertificateAuthority` document and send their
  `ETag` (§ 8.9 (4)), the schema `Error` requires `detail` (§ 8.8 (2)), and the OpenAPI export fails on a list without
  the page parameters or a single resource without `ETag`.

  - `platform-sdk`: `serviceAccounts.roles` and `.permissions` read every page; `.rolesPage` and `.permissionsPage`
    read one. The generated types follow the API.
  - `server`: `ErrorObject.detail` is required.
  - `testing`: the fake platform accepts only a UTC `occurredAt` for an event, as the platform does.
  - `app-platform`: reads the recovery codes from `meta.secret` and every page of a holder's roles and permissions.

- Updated dependencies [424fd3a]
  - @fundusstack/platform-sdk@0.18.0
  - @fundusstack/module-sdk@0.28.0

## 0.14.3

### Patch Changes

- Updated dependencies [0d0d84a]
- Updated dependencies [0021684]
  - @fundusstack/platform-sdk@0.17.1
  - @fundusstack/core@0.7.0
  - @fundusstack/module-sdk@0.27.0
  - @fundusstack/ui@3.1.3

## 0.14.2

### Patch Changes

- @fundusstack/module-sdk@0.26.0

## 0.14.1

### Patch Changes

- Updated dependencies [18b93d5]
  - @fundusstack/platform-sdk@0.17.0
  - @fundusstack/module-sdk@0.25.0

## 0.14.0

### Minor Changes

- b4701d2: Administer customer services in the host (`FUN-206`). Admins with `platform.manage_services` list, register, change,
  disable and remove the services their organisation runs itself. Name, `x-` slug, URL and the certificate authority of
  the server are entered in the host, and the platform's refusals show at their field. A new page shows the certificate
  of the organisation's own authority, which the servers of customer services and modules trust, with copy and download.
  The products overview shows owners and admins why the platform keeps a product off, such as an invalid manifest.

### Patch Changes

- Updated dependencies [496a215]
- Updated dependencies [f3a18b0]
- Updated dependencies [9cc9cb5]
- Updated dependencies [9cc9cb5]
  - @fundusstack/platform-sdk@0.16.1
  - @fundusstack/module-sdk@0.24.0
  - @fundusstack/ui@3.1.2

## 0.13.0

### Minor Changes

- 6ae068b: **Breaking:** every deployable has a Helm chart of its own, `oci://ghcr.io/funduslabs/charts/service-platform`, `…/service-gateway` and `…/app-platform`, each at the version of its deployable. The platform chart `fundus-platform` includes all three. Its Ingress names only the gateway's Service, NetworkPolicies close `service-platform` and `app-platform`, each deployable runs two replicas with a PodDisruptionBudget and probes, and mutual TLS with cert-manager is on by default.

  - The platform's values move under `service-platform:` (`image`, `replicaCount`, `config`, `products`, `internalSubscribers`, `extraEnv`, …). A product chart registers its product as `fundus-platform.service-platform.products.<slug>`.
  - `secrets.existingSecret` is now `global.fundus.secretName`, and `mtls.*` is now `global.fundus.mtls.*`.
  - `global.fundus.clusterNetworks` is required: the networks the gateway's way out never reaches. The way out is always on, and the event stream idle limit is set (`service-gateway.durations.eventStreamIdleTimeout`, 75 s).
  - From outside, reach `<release>-service-gateway`, not `<release>-fundus-platform`.
  - `service-gateway` gets `config:check` for a rendered `fundus.config.yaml`.

### Patch Changes

- Updated dependencies [7956f6b]
  - @fundusstack/platform-sdk@0.16.0
  - @fundusstack/module-sdk@0.23.0

## 0.12.0

### Minor Changes

- 1635d31: **Breaking:** every deployable is published as an image named after it, one tag per version: `ghcr.io/funduslabs/service-platform` (was `ghcr.io/funduslabs/fundus-platform`), `ghcr.io/funduslabs/service-gateway` and `ghcr.io/funduslabs/app-platform`, each with `<major>.<minor>` and `latest` aliases. New versions of the platform appear only under `service-platform`; the versions already published as `fundus-platform` stay as they are, and none is added there. A consumer that pins `fundus-platform` (Compose `FUNDUS_PLATFORM_IMAGE`, the chart's `image.repository`, CI) changes the name together with the version.

### Patch Changes

- @fundusstack/module-sdk@0.22.0

## 0.11.3

### Patch Changes

- Updated dependencies [70a6a04]
- Updated dependencies [5722020]
  - @fundusstack/core@0.6.0
  - @fundusstack/platform-sdk@0.15.0
  - @fundusstack/module-sdk@0.21.0
  - @fundusstack/ui@3.1.1

## 0.11.2

### Patch Changes

- @fundusstack/module-sdk@0.20.0

## 0.11.1

### Patch Changes

- @fundusstack/module-sdk@0.19.0

## 0.11.0

### Minor Changes

- 7de477b: The language and theme follow the account: the profile page saves a new choice with `PATCH /auth/me`, and at sign-in
  the console starts with what the account holds, in every browser. What a browser kept is only the fallback for a value
  the account does not have; a choice that cannot be saved still applies in this browser and a toast says so.

### Patch Changes

- Updated dependencies [87d794a]
  - @fundusstack/platform-sdk@0.14.0
  - @fundusstack/module-sdk@0.18.0

## 0.10.1

### Patch Changes

- @fundusstack/module-sdk@0.17.0

## 0.10.0

### Minor Changes

- ab4ac0d: Show in-app notifications in the top bar: a bell with the number of unread notifications opens their list, newest
  first, ten at a time with "Show older", in the user's language. A notification's title opens the page it is about and
  marks it as read; one or all can be marked as read. The list follows `platform.notification.created` on the realtime
  channel and reads again whenever the page becomes visible, since the channel may lose an announcement. Loading, empty
  and error states show in the list.

### Patch Changes

- Updated dependencies [b3c0a8b]
  - @fundusstack/ui@3.1.0

## 0.9.1

### Patch Changes

- Updated dependencies [92de13f]
- Updated dependencies [7e4b279]
  - @fundusstack/module-sdk@0.16.0
  - @fundusstack/platform-sdk@0.13.0

## 0.9.0

### Minor Changes

- dc7e2ca: Add a profile page (`/account/profile`) from the user menu: name and email, language and theme that apply at once to the console and every module without a reload, authenticator apps (add with QR code and recovery codes, new recovery codes, remove, with a new proof of identity where the platform asks for one) and the user's own sessions.

## 0.8.8

### Patch Changes

- 9c9c3f2: No file of the kit has more than 200 lines (policy 07 § 7.3 (8)), and `components/` holds only
  components (§ 7.3 (10)). `CommandDialog`, `DataTableToolbar`, the submenu parts of `DropdownMenu` and
  `ContextMenu` and the drawer of `AppShell` have files of their own; `useCommandMenuShortcut`,
  `commandMenuShortcutKeys` and the props of `CommandMenuTrigger` move to `hooks/`, `services/` and
  `interfaces/`. The stories added since follow § 7.6 (5), and every exported component has a story
  next to its file.

  Breaking: `CommandMenuTriggerProps` is `ICommandMenuTriggerProps`. The other exports keep their names.

- 6b1d9b2: The kit follows policy 07 § 7.7 and § 7.12: every property of its interfaces and every array in them
  and in parameters is `readonly`, the aliases of Radix parts (`Dialog`, `PopoverTrigger`, `Select`, …)
  are components of their own, the toast store and Tailwind's class merge are created once with
  `memoize` of `@fundusstack/core` (a new dependency), and the icon tables are `as const` constants.

  Breaking: `toast.success(title)`, `toast.error`, `toast.warning`, `toast.info` and `toast.loading`
  are `toast(title, { variant: "success" })` and so on; `toast.promise` is `toastPromise` and
  `toast.dismiss` is `dismissToast`. Callbacks that take an array (`onValueChange` of a
  `DataTableFilter` group) get a `readonly` one. The host uses the new API.

- Updated dependencies [9c9c3f2]
- Updated dependencies [3b1fb85]
- Updated dependencies [d83db7a]
- Updated dependencies [6b1d9b2]
  - @fundusstack/ui@3.0.0

## 0.8.7

### Patch Changes

- @fundusstack/module-sdk@0.15.0

## 0.8.6

### Patch Changes

- 65a2417: **Breaking:** a failed permission check on a single user, team, service account or session of the caller's tenant is
  `403` `permission_missing`, no longer `404` or an empty list. Only what does not exist, or belongs to another tenant,
  is `404`.

  - The sessions, applications and authenticator apps of a user and the credentials of a service account answer `403` to
    whoever may not see them, and `404` for an unknown, foreign or deleted user or account. All four were an empty list.
  - Changing or deleting a user, team or service account without the permission is `403`, whatever the id names.
  - `getUser` declares `x-fundus-permission` `user#view` and `getServiceAccount` `service_account#view`: a user or
    service account still reads itself without `platform.view_directory`.
  - The host shows nothing for a section the viewer lacks the permission for, and has its own text for
    `permission_missing`.

- Updated dependencies [65a2417]
- Updated dependencies [5ad4899]
- Updated dependencies [865eb11]
- Updated dependencies [fc800d3]
- Updated dependencies [31b5659]
- Updated dependencies [17a6c7f]
  - @fundusstack/platform-sdk@0.12.0
  - @fundusstack/module-sdk@0.14.0

## 0.8.5

### Patch Changes

- Updated dependencies [da09422]
  - @fundusstack/platform-sdk@0.11.0
  - @fundusstack/module-sdk@0.13.0

## 0.8.4

### Patch Changes

- @fundusstack/module-sdk@0.12.0

## 0.8.3

### Patch Changes

- Updated dependencies [83b3c85]
- Updated dependencies [5c4ce08]
  - @fundusstack/module-sdk@0.11.0
  - @fundusstack/platform-sdk@0.10.0

## 0.8.2

### Patch Changes

- Updated dependencies [15ca47c]
- Updated dependencies [cb1fdad]
- Updated dependencies [d4d03ec]
- Updated dependencies [4296ecd]
- Updated dependencies [8217e41]
- Updated dependencies [4c98773]
  - @fundusstack/platform-sdk@0.9.0
  - @fundusstack/core@0.5.0
  - @fundusstack/ui@2.0.1
  - @fundusstack/module-sdk@0.10.0

## 0.8.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0
  - @fundusstack/module-sdk@0.9.1
  - @fundusstack/platform-sdk@0.8.1

## 0.8.0

### Minor Changes

- 2604e6d: The host loads every module of the tenant by its module configuration instead of the `./routes` of the products a
  user may use.

  - It reads the modules of the tenant (`GET /organization/modules`) and loads each `./module` in parallel from
    `/_modules/<slug>/mf-manifest.json`. Every configuration is checked with the checks of `module-sdk/host`; a module
    that fails a check is defective and off, one that does not arrive within 10 s or fails to load is unavailable.
    Neither stops the host or another module; the states, reasons and problems are kept for the administration
    instead of being logged.
  - A full-page loading screen waits for the modules for at most 3 s; a module that arrives later adds its pages and
    plugins then. A page of a module opened directly waits only for that module and says when it is unavailable or
    defective.
  - Pages, navigation, the commands of the command menu and the home widgets come from the plugins of
    `platform.routes`, `platform.navigation.items`, `platform.command-menu.commands` and `platform.home.widgets`.
    `PluginSlot` and the reading of navigation, commands and slot fills of the products are removed.
  - Changed permissions run `isEnabled` again and update the navigation and the pages without loading the page again.
    A changed list of modules shows a hint to reload; a plugin that fails to load offers to reload. Another user or
    tenant, an ended session and signing out still load the page again.
  - The extension points and events of the host are documented in `.docs/host-extension-points-and-events.md`.

- 98ec8ba: The page of a service account shows its client ID and manages its client credentials: besides creating a client
  secret (shown once), an admin registers a public key as a JWK for `private_key_jwt`, and revokes either. The
  confirmations of deactivating and deleting a user no longer mention tokens.

### Patch Changes

- 6cccfc3: The image builds Caddy from source with the fixed versions of `golang.org/x/net` and `github.com/klauspost/compress`, on Alpine 3.25, so it has no HIGH or CRITICAL finding that has a fix.
- ee40a3b: The `LoginScreen` is split into one component per step, and its types follow the names of policy 07
  § 7.6. Breaking: `LoginStep`, `LoginAction`, `MfaSubmission` and `LoginScreenProps` are now
  `ILoginStep`, `ILoginAction`, `IMfaSubmission` and `ILoginScreenProps`, and the prop `pending` is
  `isPending`. The screen looks and behaves as before. The host uses the new names.
- e616918: Every file of the kit has one export, named like the file, and names follow policy 07 § 7.6.
  Breaking:

  - Every exported interface and type starts with `I`: `ButtonProps` is `IButtonProps`, `DataTableColumn`
    is `IDataTableColumn`, `ComboboxOption` is `IComboboxOption`, and so on.
  - `navigationIcons` is `NAVIGATION_ICONS`.
  - Boolean props of the kit's own start with `is`, `has` or `should`: `loading` → `isLoading` (`Button`,
    `IconButton`, `DataTable`, `CommandMenu`), `dot` → `hasDot`, `animated` → `isAnimated`, `notched` →
    `isNotched`, `copyable` → `isCopyable`, `clearable` → `isClearable`, `sortable` → `isSortable`,
    `showCaption` → `isCaptionShown`, `hideClose` → `isCloseHidden`, `hideLabel` → `isLabelHidden`,
    `autoResize` → `shouldAutoResize`, `collapsible` → `isCollapsible`, `active` → `isActive`, `live` →
    `isLive`, `truncate` → `shouldTruncate`, `mobileNavOpen` → `isMobileNavOpen`, `decorative` of `KbdShortcut` → `isDecorative`. Props named like the
    HTML attribute or Radix prop they pass on (`disabled`, `open`, `asChild`) keep their names.

  The host uses the new names.

- Updated dependencies [7c99340]
- Updated dependencies [20fbdaf]
- Updated dependencies [a37d4c1]
- Updated dependencies [928a411]
- Updated dependencies [ee40a3b]
- Updated dependencies [e616918]
  - @fundusstack/module-sdk@0.9.0
  - @fundusstack/platform-sdk@0.8.0
  - @fundusstack/ui@2.0.0

## 0.7.1

### Patch Changes

- Updated dependencies [3b343bb]
- Updated dependencies [27969aa]
  - @fundusstack/module-sdk@0.8.0
  - @fundusstack/ui@1.5.0

## 0.7.0

### Minor Changes

- 1ae137e: **Breaking:** service accounts sign in with OAuth client credentials, and personal access tokens (`fpat_`) and API
  tokens (`fsat_`) are gone.

  - A service account is an OAuth client: its `client_id` is its ID. It authenticates at `POST /auth/oauth/token` with a
    client secret (`client_secret_basic`) or a signed assertion (`private_key_jwt`) and gets an opaque access token
    (`fcat_…`) without a refresh token, bound to the platform or to one enabled product (`audience`). Secrets and tokens
    are stored only as hashes.
  - New operations `GET`/`POST /organization/service-accounts/{id}/credentials` and
    `DELETE …/credentials/{credentialId}` (`service-account-credentials`; `platform.manage_service_accounts`) create,
    list and revoke client secrets and public keys, at most 2 open at a time (`409` `credential_limit_reached`, which
    `core` adds). A secret is returned once in `meta.secret`. Events: `platform.service_account_credential.created` and
    `.revoked`.
  - Suspending or deleting a service account, or suspending its tenant, revokes its credentials and tokens for good;
    a suspended, expired or deleted account and a revoked credential are refused in the next request. An account that
    expires has no event: its credentials are refused while it is expired, and work again if its expiry date is moved.
  - Removed: `GET`/`POST …/users/{id}/tokens`, `GET`/`POST …/service-accounts/{id}/tokens` and their `DELETE`
    operations, the table `identity_token` (migration `0023_service_account_credentials`), the permission
    `platform.create_personal_access_token` (also removed from `authz` and from the fake platform of `testing`), the
    settings `tokens.maxLifetime` and `durations.tokenActivity`, and the events `platform.token.created`.
    `platform.token.revoked` stays for OAuth tokens of users.
  - The security scheme `bearerToken` now means the access token of a service account.
  - `platform-sdk`: `serviceAccounts.tokens` and `useServiceAccountTokens` are replaced by `serviceAccounts.credentials`
    and `useServiceAccountCredentials`. `app-platform` shows client secrets instead of API tokens and no longer lists
    personal access tokens of a user.

### Patch Changes

- 0d703d0: **Breaking:** the sign-in methods of the `LoginScreen` are types of this
  package, and `@fundusstack/auth` is no longer published. Its published version
  1.0.1 stays available.

  - `IAuthMethod`, `IEmailCodeMethod` and `ISsoMethod` replace `AuthMethod`,
    `EmailCodeMethod` and `SsoMethod` of `@fundusstack/auth`; import them from
    `@fundusstack/ui`.
  - Single sign-on is OIDC only: the `saml` method is gone.
  - `breakGlassOnly` of the `email-code` method is `isBreakGlassOnly`.
  - `isSsoMethod`, `ssoMethods` and `emailCodeMethod` are not exported any more.
  - The role-based `definePolicy`, the transitional `AuthProvider` and
    `requireSession`, and `Principal` and `Session` are deleted without a
    replacement here: authorisation is a SpiceDB check behind the platform's
    authorisation API, and sessions belong to `service-platform`.

- e32a3dc: **Breaking:** the UI kit translates its own texts with i18next. They are
  resources in `locales/en/ui.json` and `locales/de/ui.json` and follow the
  language that the new `UiTranslationProvider` sets; without it, and for a
  language the kit does not have, they are English.

  - Render `<UiTranslationProvider language={language}>` once at the root of the
    app. The host does, so modules get the user's language without doing
    anything.
  - The translation tables are gone: `labels` of `LoginScreen`, `CommandMenu`,
    `DataTable`, `DataTableFilter`, `Pagination` and `AppShell`, and the exports
    `loginScreenLabels`, `LoginScreenLabels`, `CommandMenuLabels`,
    `DataTableLabels`, `DataTableFilterLabels` and `PaginationLabels`.
  - `CommandMenu` takes a `placeholder` for a search that says what it finds.
  - The single text props that remain (`closeLabel` of `DialogContent` and
    `SheetContent`, `dismissLabel` of `Alert`, the labels of `CopyButton`,
    `Combobox` and `Toaster`, the `aria-label` of `Breadcrumb` and
    `SidebarContent`) default to the kit's text in the page's language instead
    of English.

  The host renders `UiTranslationProvider` in the console and on the screens
  before it, passes no translation tables any more, and translates the
  placeholders of the webhook form and the name of the redeliver button.

- Updated dependencies [0d703d0]
- Updated dependencies [a3ce32a]
- Updated dependencies [6451ca1]
- Updated dependencies [9b318f9]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [23c8bda]
- Updated dependencies [20284e6]
- Updated dependencies [813e6f5]
- Updated dependencies [1e11b70]
- Updated dependencies [e1d70d0]
- Updated dependencies [cca5348]
- Updated dependencies [8d201c2]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [8ac8d3b]
- Updated dependencies [b6efda1]
- Updated dependencies [4cb2603]
- Updated dependencies [63c6dd0]
- Updated dependencies [04eac69]
- Updated dependencies [79a69cf]
- Updated dependencies [e32a3dc]
  - @fundusstack/ui@1.4.0
  - @fundusstack/platform-sdk@0.7.0
  - @fundusstack/core@0.3.0
  - @fundusstack/module-sdk@0.7.0

## 0.6.0

### Minor Changes

- 37572e9: The host app is renamed from `module-platform` to `app-platform` and has its own
  image, which serves its build as static files. The image `fundus-platform` still
  serves the host page; the variable naming its directory is now
  `FUNDUS_APP_PLATFORM_DIR` (before `FUNDUS_MODULE_PLATFORM_DIR`).
- edb8908: Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
  optional `audience`.

  Breaking:

  - `FundusEvent`, `createEvent`, `source` and `Actor.displayName`/`pseudonymous` are gone; use
    `EventEnvelope`. An actor has `type` (`user`, `service_account`, `operator`, `system`), `id` (not for
    `system`) and `act`; a pseudonym is recognised by its `psn_` id.
  - Every event type is `<slug>.<resource>.<event>`: the platform's start with `platform.`
    (`platform.user.deleted`), and `POST /events` accepts only types that start with the sending product's slug.
    Webhook subscribers in `fundus.config.yaml` need the new names; stored tenant subscriptions are migrated.
  - `POST /events` refuses any other member of the actor. `platform.tenant.created` has no `slug` in `data`,
    `platform.tenant.owner_access_reset` no `reason`.
  - `defineOutbox` takes no `source`; `createPseudonymizer` takes `slug` instead of `eventPrefix` and `source`,
    and emits `<slug>.pseudonym.reidentified`.

### Patch Changes

- e76cda0: The build holds the licence text of every font it ships, in `licenses/`, so
  both images that contain the host carry it.
- e76cda0: **Breaking:** `Toaster` and `toast` are built on Radix UI Toast instead of
  sonner, so toasts need no patched dependency to pass the Content Security
  Policy.

  - `toast(title, options)`, `toast.success`, `error`, `warning`, `info`,
    `loading`, `promise` and `dismiss` remain. The options are `id`,
    `description`, `action` (`label`, `onClick`) and `duration`; sonner's other
    options are gone. `promise` returns the promise, and its titles are not
    functions of the outcome.
  - `Toaster` takes `position`, `duration`, `label` and `listLabel` only.

- c6b048d: **Breaking:** every resource id is a UUIDv7 instead of a prefixed id such as
  `usr_…` (§ 8.7 (1)). Products and permissions keep their declared names.

  - `core`: `createUuidV7()` and `isUuid()` replace `createId()` and `idPrefix()`.
  - `service-platform`: ids are `format: uuid`, the columns are `uuid`. The ids
    of an existing installation are not converted: the migration fails on a
    database that holds them, so create the database anew.
  - `service-platform`: `platform.token.revoked` names the `principalType` of an
    API or personal access token.
  - `events-server`: `outboxTableSql` creates `tenant_id` and `id` as `uuid`, and
    the dispatcher expects these types. Change the columns of an existing outbox
    table, and write its tenant policy as
    `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.
  - `platform-sdk`: resource ids and tenant ids have to be UUIDs.

- Updated dependencies [f668fa6]
- Updated dependencies [1681358]
- Updated dependencies [008d53c]
- Updated dependencies [1681358]
- Updated dependencies [c20c39f]
- Updated dependencies [edb8908]
- Updated dependencies [e76cda0]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/platform-sdk@0.6.0
  - @funduslabs/core@0.2.0
  - @funduslabs/module-sdk@0.6.0
  - @funduslabs/ui@1.3.0
  - @funduslabs/auth@1.0.1

## 0.5.0

### Minor Changes

- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

### Patch Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 6b5a0f0: Writes with a session cookie are refused with `403` `forbidden` unless their `Origin` header names the requested host, over HTTPS, or over HTTP on a loopback name. Clients that send a session cookie from outside a browser must send `Origin`. `pnpm dev` of the host names the platform's origin on its proxied writes.
- Updated dependencies [f53eebc]
- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/platform-sdk@0.5.0
  - @funduslabs/module-sdk@0.5.1

## 0.4.1

### Patch Changes

- Updated dependencies [562d74b]
  - @funduslabs/module-sdk@0.5.0

## 0.4.0

### Minor Changes

- 6fe33f4: The console has a command menu: the search in the middle of a new bar across the top of the console, or ⌘K or Ctrl+K anywhere, opens it. The product switcher moved from the top of the sidebar to the left of that bar (replacing the tenant and product in the header above the page), next to a new organization menu with the organization's pages, which the sidebar now shows only below `/organization`, after a link back to where the user came from. The sidebar shows only what the top bar has selected: a product's navigation on its pages, the host's main pages elsewhere; the user menu from the foot of the sidebar to its right, as an avatar. It goes to every page of the sidebar (the products' navigation included), searches the platform for users, teams, roles, service accounts, applications and webhooks and opens what it finds, runs the platform's actions (invite user, create team, role, service account or webhook) and the products' `commands`, and offers the account (my applications, sign out). It shows only what the user's permissions allow and speaks English and German.

  An action opens its page with `?action=<action>` and the page opens its dialog: `?action=invite` on the users page, `?action=create` on the teams, roles, service accounts and webhooks pages. `?search=<text>` fills the search of the applications page. Every such address has a route story.

- abf8a66: Organizations no longer manage their own licenses: only operators give, change and end them (`/tenants/{id}/licenses`). `POST /organization/licenses` and `PATCH /organization/licenses/{id}` are gone, and so is the permission `platform.manage_licenses`; a migration removes it from every role, and the platform deletes its SpiceDB relationships before it writes the new schema. License events go to the holders of `platform.manage_organization`. The platform SDK's OpenAPI types lose the two operations. In the console, "Products and licenses" is read-only and shown to those who manage the organization: no acquiring, plan changes, cancelling or renewing.

### Patch Changes

- 4ce1232: Avatars are always green. `PageHeader` takes `back`, a link to the parent page shown above the breadcrumb, and every detail page of the console has one. On narrow screens the top bar's command menu trigger is an icon, the organization shows only its avatar and the product name shrinks; on wider ones the search moves aside instead of being squeezed when the start needs the room. The mobile navigation drawer has a visible title and a close button (`navigationTitle`, `labels.closeNavigation`, `useInAppShellDrawer`), and the console's sidebar leaves out its back link there. The user menu lists only its options. Names of users, teams, service accounts, roles and permissions in tables link to their pages.
- dc0d34f: Products and licenses: notched cards in one column up to wide screens, clearer copy, a "Contact sales" button when the installation names a sales address, and a footer on cards whose product cannot be loaded, saying why and what to do. Users and applications are filtered with a filter menu instead of a segmented control, with the search on the left at the size of the other searches. The users table shows two-step sign-in as a status ("Authenticator app" or "Email code only"). Organization settings describe the General section and show the address as a read-only field. Permission ids sit on their own line in permission lists.
- 8c5db3b: The filters and search field of the users and applications tables sit above the table, with the search on the right. Destructive buttons in table rows (revoke, reset, end session, remove) turn light red on hover, and Resend and Revoke of an invitation carry icons. A click anywhere on a row of the users, roles, permissions, service accounts and webhooks tables opens it. The table header and the search bar stay visible while scrolling. The name cells of the users, roles, permissions, service accounts and webhooks tables share one layout with the subline closer to the name. Badges are outline tags with the cut corner. The status dot of a failed status is a diamond. On the webhook pages, deliveries still on their way move (pending pings, failed ticks until the next attempt) and a webhook switched off after failures shakes. Teams has its own sidebar icon, a tree, instead of the users icon. Every page is as wide as the window. The page headers lose their descriptions below the title. The start page is the overview across all products: the product switcher calls it "All products", its sidebar lists the pages of every product under the product's name, and each product's card links to its pages. A link into a product keeps "All products"; only choosing a product in the switcher narrows the sidebar to it. Entering the organization's area slides its sidebar in over the products, and leaving it slides it back out. The organization's pages are grouped into Directory, Access, Integrations and Settings, in the sidebar under headings and in the organization menu between lines. The product switcher's label and chevron turn like a rotating number plate when another product is selected. The page of a product that cannot be loaded has no sidebar, and the product switcher shows that product as selected.
- Updated dependencies [9cfcc8d]
- Updated dependencies [4ce1232]
- Updated dependencies [eae74e7]
- Updated dependencies [abf8a66]
- Updated dependencies [f92a536]
- Updated dependencies [ac6d715]
- Updated dependencies [29e4a1d]
- Updated dependencies [6c125f1]
- Updated dependencies [76c0cda]
- Updated dependencies [8c5db3b]
  - @funduslabs/ui@1.2.0
  - @funduslabs/module-sdk@0.4.0
  - @funduslabs/platform-sdk@0.4.0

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
