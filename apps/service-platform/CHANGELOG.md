# @fundusstack/service-platform

## 0.92.1

### Patch Changes

- 7f46fc4: The checks and lists of the authorisation API (`/authz/evaluations`, `/authz/subject-evaluations`, `/authz/resources`, `/authz/subject-resources`) answer about the resources of the organisation of the request and about the products of the installation. Every other resource is answered like one that does not exist.
- 24a37e2: A service of the installation holds its own permissions in `POST /authz/evaluations` and `POST /authz/subject-evaluations` in every organisation that has it enabled, on the resources of that organisation. Before, every check about it was answered with "not allowed". An unknown type or permission in such a check is now `400`, as for everybody else.
- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1
  - @fundusstack/server-sdk@0.92.1

## 0.92.0

### Minor Changes

- 62aaa0e: A service of the installation can register the address of a server outside the installation without a certificate authority, for a server with a certificate of a public one, and it can block an address (`isBlocked` of `address-certificate-authorities`). The proxy then refuses every call of the organisation to it with the new error `outbound_address_blocked`. The addresses of a product that the organisation disabled count as blocked until it is enabled again.

### Patch Changes

- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0
  - @fundusstack/server-sdk@0.92.0

## 0.91.0

### Minor Changes

- 2ad2d25: Rework the console. Modules and services of the organization share the page "Modules and Services", the certificate authority is a dialog, secrets are in the organization's area, and "Profile" and "My Applications" open as a dialog above the current page. The old addresses of these pages no longer exist.

  Service accounts get a search, an expiry date and their roles and permissions when they are created, invitations get teams and roles, and webhooks, modules and services can be edited in a dialog. Pages show placeholders in the shape of their content while they load, and forms check a field when the user leaves it.

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0
  - @fundusstack/server-sdk@0.91.0

## 0.90.0

### Minor Changes

- 90fbf23: `GET /api/platform/v1/organization/demo-mode` and `demoMode.get()` say when a demo was handed over (`handedOverAt`) and how many real
  people ever got an account in it (`peopleCount`). The time never changes and the number never falls. Both are absent when they are not
  known, as for every demo that was handed over before this version.

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0
  - @fundusstack/server-sdk@0.90.0

## 0.89.0

### Minor Changes

- a0fc578: `POST /organization/teams/{id}/move-members` moves direct members of a team to another, all or none. `GET /organization/teams` counts members, subteams, roles and permissions of each team and searches by name or member (`filter[nameOrMember]`), `GET /organization/roles` counts who holds each role, and the members of a team come with their roles and permissions for holders of `platform.view_access`. Moving a team below another one now needs everything the team inherits there: `403` `permission_not_held` otherwise.

### Patch Changes

- Updated dependencies [a0fc578]
  - @fundusstack/platform-sdk@0.89.0
  - @fundusstack/server-sdk@0.89.0

## 0.88.1

### Patch Changes

- Updated dependencies [3212551]
  - @fundusstack/server-sdk@0.88.1
  - @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Minor Changes

- fbfe1a7: A module of `platform.modules` can have a service of its own: `origin` names it, and every tenant reaches it at `/api/<slug>/…`.
- fbfe1a7: `platform.support.contactUrl` names where people ask for help: a `mailto:` address or a web page such as a Teams chat. `GET /organization` returns it as `supportUrl`.

### Patch Changes

- Updated dependencies [fbfe1a7]
  - @fundusstack/platform-sdk@0.88.0
  - @fundusstack/server-sdk@0.88.0

## 0.87.0

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0
  - @fundusstack/server-sdk@0.87.0

## 0.86.0

### Minor Changes

- 2805952: `platform.modules` lists modules of the user interface that belong to no product. Every tenant has them.

### Patch Changes

- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/server-sdk@0.86.0
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/server-sdk@0.85.0
  - @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.82.1

### Patch Changes

- 8ce7dfc: The metric `fundus_platform_demo_contact_requests_total` counts the reported clicks on "Talk to us" by `feature`, without the demo. It
  exists only where `platform.demos.shouldReportContact` is on.
- 463722c: The background of a logo goes by how much of its area is hard to see on each of the two backgrounds. A logo with dark lettering and a
  little white, a JPEG and the icon of an app no longer get the dark one. A logo already stored keeps its background until the next
  upload.

## 0.82.0

### Minor Changes

- 9bd119e: Every tenant can have a logo: `GET /organization/logo` reads it, `PATCH /organization/logo` sets, changes or removes it. The
  platform accepts PNG, JPEG and WebP, never keeps or serves the uploaded file, and stores a small PNG that a child process with an
  empty environment, no access to files and limited memory and time draws from it. The memory limit of the chart rises to 768 MiB for
  this conversion. The way back to an earlier version is in the README.

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/authz@0.15.2
  - @fundusstack/config@0.4.14
  - @fundusstack/events-server@0.12.4
  - @fundusstack/mail@0.1.3
  - @fundusstack/manifest@0.12.2
  - @fundusstack/mtls@0.6.10
  - @fundusstack/secrets@0.15.4
  - @fundusstack/server@0.32.2

## 0.81.0

### Minor Changes

- 42b6eef: `POST /api/platform/v1/organization/demo-contact-requests` reports that somebody opened "Talk to us" in place of a feature that is off
  in a demo. It becomes the event `platform.demo.contact_requested` with the feature and without the user. It is off unless the installation sets `platform.demos.shouldReportContact`; `isContactReported` of the
  demo mode says so.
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

- 0e2bc8e: The owner of a demo is asked once whether they want a guided tour. `GET` and `PATCH /api/platform/v1/auth/me/tour-choice` read and
  store the answer for the signed-in user, and `platform.tour_choice.updated` reports it without naming anybody.

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/events-server@0.12.3
  - @fundusstack/authz@0.15.1
  - @fundusstack/config@0.4.13
  - @fundusstack/mail@0.1.2
  - @fundusstack/manifest@0.12.1
  - @fundusstack/mtls@0.6.9
  - @fundusstack/secrets@0.15.3
  - @fundusstack/server@0.32.1

## 0.80.2

### Patch Changes

- 216669a: Limits the size of request bodies: an operation reads at most 1 MiB and answers a larger body with `413` `request_too_large`.
  `describeOperation` takes `maxBodyBytes` for an operation that needs another limit, which also holds for requests with an
  `Idempotency-Key`. `readRequestText` reads a body within that limit for a service's own middlewares.
- Updated dependencies [216669a]
  - @fundusstack/server@0.32.0
  - @fundusstack/events-server@0.12.2

## 0.80.1

### Patch Changes

- 6fddec9: The weekly reminder of deletions and the refresh of the products each use one connection to the database, and none has a
  transaction open while the platform waits for a product or SpiceDB. The refresh has a connection of its own beside the pool
  while it runs, so a replica opens at most `platform.database.poolSize` + 1.
  A single query that gets no connection within `platform.database.connectionWait` (10 seconds by default) now fails with `503`
  `database_unavailable` like a transaction, instead of waiting for good. Queries that have their connection are not limited.
- Updated dependencies [5f1fa7f]
  - @fundusstack/server@0.31.0
  - @fundusstack/events-server@0.12.1

## 0.80.0

### Minor Changes

- ccad094: Demos can have a base domain of their own, `platform.demos.baseDomain`, beside `platform.baseDomain` or below it: every demo
  is directly below it, whoever creates it, and no other tenant is there (`422` and `409` `host_reserved`). The names of
  `platform.reservedHosts` and the operator address belong to no tenant on either domain. Without the setting nothing changes.
  Services that work for demos need the domain too: `demoPlatformUrl` of `@fundusstack/platform-sdk`.
- 8610ee7: The hand-over of a demo fails clearly and can be repeated: `PATCH /demo-tenants/{id}` answers `503` `relationships_not_applied` while SpiceDB does not have the new access rights, and a repeated `handed_over` with the same owner applies what is left.
  A request that does not arrive within `platform.durations.requestBody` is answered `408` `request_timeout`, simultaneous changes of the organization in a demo that is being filled no longer end in `500`, and the service warns at the start when `durations.requestBody` is 30 seconds or more while a service manages demos.
- e4f5b96: `GET /organization/demo-mode` says whether features are off because the tenant is a demo, which ones (from the
  `demoFeatures` of the manifests) and where to ask about them (`platform.demos.contactUrl`). It is active for a demo once
  its filling has ended, and never for any other tenant.
- 2ad1ad0: A service of the installation can manage demos without an operator: `platform.demos.service` names its slug and public keys,
  `platform.demos.products` the products every demo has. Off by default. The operations `/demo-tenants` answer only at the
  internal address, need the new permission `manage_demos` and reach only tenants marked as demos (`404` for every other). The
  service creates a demo with an invented owner, gets JWTs of 15 seconds in the name of its invented people while the demo is
  being filled, and hands it over in two phases that end everything the filling could still use. Until then the demo gets no
  identity provider, webhook subscription, customer service, customer module or secret source (`409`). Nobody signs in as an
  invented person. The table of the tenants gets the columns `phase`, `closed_at` and `example_owner_id`.

  For every installation: a request to the platform that has not arrived completely within the new `durations.requestBody` (15
  seconds) is cut off. Before a downgrade, finish or delete demos that are being filled and remove `demos.service` (see the
  README).

- ef1f61f: The lookup of an address tells the gateway when a demo has ended (`endedDemo`): its language, `platform.demos.contactUrl` and,
  with the new setting `platform.demos.keptAfterEnd`, the day until which its data is kept. The setting starts, delays and
  allows no deletion. With `platform.demos.service` the weekly reminder of the operators leaves out demos, which that service
  deletes.
- aa87b66: In a demo, the platform refuses with `403` `feature_off_in_demo` to add or change webhooks, secret sources, identity
  providers, customer services, customer modules and stored secrets, for the owner too. Reading and deleting stay possible;
  every other tenant is unaffected.
- f712034: `platform.privacy` is a new optional section: the address of the privacy notice (`noticeUrls`) and who is responsible
  (`controller`), each in English and German. With it every mail of a demo links the notice below it, in HTML and plain
  text and in the language of the mail, and says who is responsible; an invitation to a demo also says that the address
  came from the person who invited and what it is used for. `scope: all` links the notice in every mail of the
  installation. `GET /auth/sign-in-methods` has it as `privacyNoticeUrls`. Without the section the mails are as before.
- c25a68d: A service of the installation can have a public address of its own, for people who have no tenant yet:
  `platform.serviceAddresses` (`host`, `slug`, `url`). No tenant can have such a host, on `baseDomain` or `demos.baseDomain`
  (`409` `host_reserved`). Without the setting nothing changes. It needs the `service-gateway` of the same release.

### Patch Changes

- b92d407: A replica that starts before a product answers has the product's manifest within seconds. It used to try again only after `durations.manifestRefresh` (1 minute); until then the product was off on this replica, and MCP clients could not sign in for it (`invalid_target`), although other replicas knew it. The replica now tries again after 1 second, then after twice as long each time, at most every 10 seconds.
- a7c641b: A deployment that raises the platform and its products to a new minor version turns the products off for seconds instead of about a minute. A replica that still met a product's old version read its manifest again only after `durations.manifestRefresh`; until then every call to the product answered `503` `product_unavailable`, also long after the deployment. It now reads the manifest of a product that does not fit again after 1 second, then after twice as long each time, at most every 10 seconds. A product that does not fit is still off at once and stays off, with the reason in `statusReason`.
- Updated dependencies [32d6e67]
- Updated dependencies [0c47665]
- Updated dependencies [201361d]
- Updated dependencies [598c2bb]
- Updated dependencies [ea9efee]
- Updated dependencies [5a0ff92]
  - @fundusstack/events-server@0.12.0
  - @fundusstack/core@0.19.0
  - @fundusstack/manifest@0.12.0
  - @fundusstack/authz@0.15.0
  - @fundusstack/secrets@0.15.2
  - @fundusstack/mail@0.1.1
  - @fundusstack/config@0.4.12
  - @fundusstack/mtls@0.6.8
  - @fundusstack/server@0.30.2

## 0.79.1

### Patch Changes

- 41041ba: Ten or more simultaneous requests can no longer stop the platform: refreshing the token of an application and giving permissions of a product used a second connection to the database while they held one, and waited for each other for good.
  A transaction that gets no connection within `platform.database.connectionWait` (10 seconds by default) now fails with `503` `database_unavailable`, and `fundus_platform_database_connection_wait_exceeded_total` counts it.

## 0.79.0

### Minor Changes

- 2aaf44f: A tenant can be created as a demo, a tenant with an end date: `POST /tenants` takes `isDemo` and `expiresAt`, only
  together and with a date in the future (`422` otherwise). Operators move the date with `PATCH /tenants/{id}`; whether a
  tenant is a demo never changes after its creation (`409` in both directions), which the database enforces too. Both are
  in the resources `tenants` and `organizations` and in the events `platform.tenant.created` and
  `platform.tenant.updated`, and `GET /tenants` has the filter `filter[isDemo]`. Reaching the date does nothing by itself.
  Existing tenants are no demos.

### Patch Changes

- @fundusstack/events-server@0.11.2

## 0.78.0

### Minor Changes

- 7a83b07: Measure the mail queue, alert on it and check the mail service with a test mail. The platform's `/metrics` shows the
  waiting mails and the age of the oldest by kind (`fundus_platform_mail_queue_size`,
  `fundus_platform_mail_queue_oldest_age`, `0` once the queue is empty), counts the mails that left the queue by kind and
  outcome (`fundus_platform_mail_outcomes_total`: `handed_over`, `refused`, `expired`, `unreadable`) and the failed
  attempts (`fundus_platform_mail_attempt_failures_total`), and measures the time from the queue to the hand-over
  (`fundus_platform_mail_handover_duration`). A mail refused, expired or unreadable is now logged at the level `error`, by
  its id and kind. The chart has an optional PrometheusRule (`metrics.prometheusRule.enabled`) with the alerts
  `FundusMailQueueLagging`, which fires about 4 minutes after a sign-in code was written while the mail service does not
  take it, and `FundusMailsLost`. The new server command `send-test-mail <email>` sends a test mail straight to the mail
  service and tells apart a wrong address, a wrong secret, a mail service that cannot take mails now and a refused mail.

## 0.77.0

### Minor Changes

- ee5f77f: Every system mail goes through the mail service (`FUN-421`). The platform no longer knows SMTP: sign-in codes,
  invitations (also those of the server commands `send-owner-invitation` and `reset-owner-access`), welcome mails and the
  reminder of deletions are written into the encrypted mail queue and handed to the one mail service of the installation,
  which may start after the platform: the mails wait for it until they expire.

  **Breaking, removed without a transition:** the settings `platform.mail.smtp` (`host`, `port`, `tls`, `user`,
  `password`) and with them the SMTP client (nodemailer). `platform.mail.service` (`url`, and `secret` as a reference such
  as `${env:NAME}`) is now required; a configuration without it does not start. `platform.mail.from` and
  `platform.mail.operatorLanguage` stay. An installation that sent over SMTP runs the SMTP mail service
  (`service-smtp-mail`) with the same values and names it in `platform.mail.service`.

  The commands `send-owner-invitation` and `reset-owner-access` now say that the invitation is queued for the mail
  service, and no longer fail when a mail server does not answer.

  The Helm chart `fundus-platform` includes the chart `service-smtp-mail`, switched on (`service-smtp-mail.enabled`), with
  its SMTP server in `service-smtp-mail.config.smtp`; the platform finds it through `service-platform.mailService.url`
  and reads the signing secret from the key `mail-signing-secret` of the installation's Secret
  (`service-platform.mailService.secretRef`), which `secrets.generate` now creates as well. A mail service of your own is
  used by turning the SMTP mail service off and setting `service-platform.mailService`. `service-platform.config.platform.mail.smtp`
  is gone; bundled Mailpit now takes mails only from the SMTP mail service. The Compose setup runs the SMTP mail service
  in front of Mailpit, on networks of its own that only the platform reaches, with `MAIL_SIGNING_SECRET` in `.env` (add it
  to an existing `.env`) and `MAIL_SERVICE_URL` to name another mail service.

## 0.76.0

### Minor Changes

- 47ec415: System mails in HTML and plain text, in English and German (`FUN-420`). The sign-in code, the invitation, the welcome
  mail and the reminder of deletions have one fixed Fundus design in HTML (tables and inline styles for Outlook, narrower
  on phones, the dark colours where the mail program follows dark mode, no image, font or pixel loaded from outside) and
  the same content as plain text; both go to the mail service and over SMTP. The sign-in code stands large on its own.
  A mail is written in the language the user chose, else in the default language of the organization; an invitation in
  the organization's. Operators belong to no organization: the new setting `platform.mail.operatorLanguage` (`en` or
  `de`, default `en`) sets the language of their sign-in codes and reminders. Every name people enter is escaped in the
  HTML. The welcome mail's link now takes `publicScheme` like the invitation's, instead of always `https`. The English
  subjects stay as they were; the German ones are new.

## 0.75.0

### Minor Changes

- 4e98e71: Encrypted mail queue (`FUN-418`). With the new setting `platform.mail.service` (`url`, `secret`) the platform writes
  every mail (sign-in codes, invitations, owner invitations, welcome mails, deletion reminders) into the table
  `mail_message` in the same transaction as its change, with recipient, subject and text encrypted with the data key of
  the tenant (of the installation for mails to operators), and the worker `mailDelivery` hands it to the mail service by
  the contract of `@fundusstack/mail`: signed, over HTTPS (HTTP only inside the installation), retried after
  `durations.mailRetry` (5 s) doubled up to `durations.mailRetryLimit` (1 h) and never sooner than `Retry-After`, until
  the mail service takes or refuses it or the mail expires (`durations.mailExpiry`, 7 days, for mails without a code or
  link). A newer sign-in code or invitation replaces the one still waiting; deleting a user, an invitation or an operator
  deletes their waiting mails; a sign-in of an unknown address takes as long as one of a known address. New durations:
  `mailTimeout`, `mailRetry`, `mailRetryLimit`, `mailPoll`, `mailExpiry`. Without `platform.mail.service` mail still
  goes to `platform.mail.smtp` as before.

## 0.74.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/authz@0.14.1
  - @fundusstack/config@0.4.11
  - @fundusstack/events-server@0.11.1
  - @fundusstack/manifest@0.11.2
  - @fundusstack/mtls@0.6.7
  - @fundusstack/secrets@0.15.1
  - @fundusstack/server@0.30.1

## 0.74.1

### Patch Changes

- e40781a: Relationship changes are no longer lost, and no longer delay the start, when SpiceDB refuses the schema for a while. Those a migration queued, such as `platform.manage_secrets` for the Admin role, failed until the schema was written: after 10 attempts they were given up, and admins who are not owners did not hold a permission their role showed. They now wait for the schema without using up attempts and are applied at once when it is written.

  Every start also repairs the permissions of roles whose changes were given up before, as the roles hold them now. A permission that was taken from a role in the meantime does not come back.

- Updated dependencies [faaf922]
  - @fundusstack/events-server@0.11.0

## 0.74.0

No changes in this release.

## 0.73.0

### Minor Changes

- 851bd5b: A service of the installation registers the certificate authority of an `https` origin for an organization (FUN-350) with `/api/platform/v1/address-certificate-authorities` (POST, GET, PATCH, DELETE), using its own credential only. An origin has one entry per organization: a second registration is `409` `conflict`, whichever service made the first. The events are `platform.address_certificate_authority.*`, the final deletion of a product's data deletes its entries, and only the gateway can look an entry up (`/_internal/address-certificate-authorities`).

### Patch Changes

- Updated dependencies [a8ed801]
  - @fundusstack/server@0.30.0
  - @fundusstack/events-server@0.10.30

## 0.72.1

### Patch Changes

- bba94ee: The platform starts again after a product that was in use was removed from `platform.products`. SpiceDB refused the schema without it, because relationships still used its relations, and the platform never became ready.

  It now deletes what it stores about a removed product: that it is enabled, its permissions in roles and given directly, its relationships, the rights and bindings of its service account in the secret store and its gateway routes. This happens once no replica has listed the product for three times `durations.manifestRefresh` (3 minutes by default) and cannot be undone: a product that is added again later starts without them. A listed product that cannot be reached keeps everything.

- Updated dependencies [b5cbaca]
  - @fundusstack/authz@0.14.0

## 0.72.0

### Patch Changes

- aa6bf9d: The OpenAPI document no longer gives `sourcePath` of a new secret folder a default: the platform takes it only together with a source, and clients that sent the default were refused.

## 0.71.1

### Patch Changes

- 4f427c2: Security: a service that acts for another service or for a service account (a JWT from token exchange, with `act`) is no longer taken for that account. Until now it could resolve the secrets bound to the account and end their bindings, deliver events in its name and, for a service of the installation, manage its gateway routes and confirm deletions; each is now `403`. A service that acts for a service account with the right `use` can bind a secret to itself, which was refused.

## 0.71.0

### Minor Changes

- ddfb2a0: `secrets` have the relationship `updatedBy`, who changed the value or the description last. `GET /secret-sources/{secretSourceId}/secret-entries` browses a secret source before a folder is backed by it. `GET /secret-bindings` takes `filter[reference]`, which also finds the bindings of a secret of a source.
- cc58096: `POST /secret-folders/{id}/import` imports the secrets of a `.env` file into a folder, all or none; `shouldReplace` replaces the values of those the folder already has.
- 5c5d1da: Secret sources: an organization registers a system of its own that serves the contract `secretSource.v1.json` (`/secret-sources`, with `POST /secret-sources/{id}/test`), and backs a folder of the secret store with it (`source` and `sourcePath` of `secret-folders`). The platform browses it on demand (`/secret-folders/{secretFolderId}/secret-entries`, `GET /secrets?filter[path]=…`), reveals its values (`POST /secret-folders/{id}/reveal`) and resolves them for bound services, with values in memory only (`durations.secretSourceCache`, `durations.secretSourceStale`). `platform.secretSources` limits the hosts tenants may register and lists integrations inside the cluster. Events `platform.secret_source.created`, `.updated` and `.deleted`.
- ade4263: Breaking: a credential the platform issues is in `meta.credential`, no longer in `meta.secret`: the client secret of a service account, the secret of a webhook subscription, the `otpauth://` URI of an authenticator app and, as an array, its recovery codes. `meta.secret` holds only values of the secret store.

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [2267af1]
- Updated dependencies [eeda938]
  - @fundusstack/core@0.17.0
  - @fundusstack/secrets@0.15.0
  - @fundusstack/server@0.29.1
  - @fundusstack/authz@0.13.1
  - @fundusstack/config@0.4.10
  - @fundusstack/events-server@0.10.29
  - @fundusstack/manifest@0.11.1
  - @fundusstack/mtls@0.6.6

## 0.70.0

### Minor Changes

- b0deb22: Services use the secrets of the secret store. `secret-bindings` binds a secret to a service, for an object of the service or for a secret its manifest declares (`declaredSecrets` of products and customer services lists them), and `POST /secret-resolutions` returns the values bound to the calling service account in `meta.secret`. A secret or folder in use cannot be deleted: 409 `secret_in_use` lists the consumers in `meta.consumers`. Events `platform.secret_binding.created` and `.deleted`.

### Patch Changes

- Updated dependencies [41099c9]
- Updated dependencies [c1f727c]
- Updated dependencies [f36aa37]
- Updated dependencies [dd13c6c]
  - @fundusstack/authz@0.13.0
  - @fundusstack/core@0.16.0
  - @fundusstack/manifest@0.11.0
  - @fundusstack/server@0.29.0
  - @fundusstack/config@0.4.9
  - @fundusstack/events-server@0.10.28
  - @fundusstack/mtls@0.6.5
  - @fundusstack/secrets@0.14.2

## 0.69.0

### Minor Changes

- e1a0474: The secret store: folders (`/secret-folders`), secrets (`/secrets`) and rights on folders (`/secret-folders/{secretFolderId}/secret-folder-grants`) that reach everything below. Values are encrypted with a data key each under the key of the tenant and never returned, except by `POST /secrets/{id}/reveal` to a person with the right `reveal`. The new permission `platform.manage_secrets`, which admins hold, includes every right but `reveal`; admins of existing organizations get it with a migration. Events `platform.secret.*` and `platform.secret_folder.*` carry an HMAC of the value, never the value. `platform.secrets.maxEntriesPerTenant` limits the folders and secrets of an organization (10 000).

  The slugs `secret`, `secret-binding`, `secret-folder`, `secret-source` and `secrets` are reserved: a product cannot have them.

### Patch Changes

- Updated dependencies [7ab27da]
- Updated dependencies [3793c26]
- Updated dependencies [454d7eb]
  - @fundusstack/authz@0.12.0
  - @fundusstack/core@0.15.0
  - @fundusstack/server@0.28.0
  - @fundusstack/config@0.4.8
  - @fundusstack/events-server@0.10.27
  - @fundusstack/manifest@0.10.6
  - @fundusstack/mtls@0.6.4
  - @fundusstack/secrets@0.14.1

## 0.68.0

### Minor Changes

- 5b31372: The token endpoint no longer issues a JWT for the audience `secret-provider`: the secret provider is replaced by secret sources, which only the platform calls. `secret-provider` is refused with `invalid_target` like any unknown receiver, and is no longer a reserved slug of a product or an operator service.

### Patch Changes

- Updated dependencies [f7db930]
- Updated dependencies [e097c6e]
  - @fundusstack/core@0.14.0
  - @fundusstack/secrets@0.14.0
  - @fundusstack/authz@0.11.4
  - @fundusstack/config@0.4.7
  - @fundusstack/events-server@0.10.26
  - @fundusstack/manifest@0.10.5
  - @fundusstack/mtls@0.6.3
  - @fundusstack/server@0.27.3

## 0.67.1

### Patch Changes

- ef781a5: The images upgrade their Alpine packages, so they ship security fixes such as busybox 1.38.0-r12 (CVE-2026-124747) before a new node image does.

## 0.67.0

### Minor Changes

- 474f89d: `platform.operatorServices` (`[{ slug, url }]`) lists the services operators reach on the operator address besides the platform, such as `service-operator` with the slug `operator`. The token exchange on the operator address now issues an operator's JWT for `platform` or for the slug of such a service (`aud` the slug, no `tenantId`, the operator address as `iss`) and refuses every other audience with `invalid_target`. On the operator address the admission of `/api/<slug>/…` is `404` for a slug that is no operator service and `401` unless the JWT is an operator's for exactly that slug; it names the service's `url`. No product may have the slug of an operator service.

## 0.66.0

### Minor Changes

- 7c20a0e: The data of `platform.tenant.created` and `platform.tenant.updated` now also carries the tenant's current `name` and `host`, so an internal subscriber knows the tenant without asking the platform.

### Patch Changes

- @fundusstack/events-server@0.10.25

## 0.65.0

### Minor Changes

- a728840: No tenant gets an address the installation reserves for its own hosts. The new setting `platform.reservedHosts` lists
  labels under `baseDomain` (`www` reserves `www.<baseDomain>`, any port) and full host names; its default is `www`,
  `mail`, `smtp`, `api`, `admin`, `operator`, `mailpit` and `smoke`, and a list of its own replaces it.
  `POST /tenants` answers such an address with `409` `host_reserved` and creates no tenant, and a `platform.setup.address`
  that is reserved stops the start. The operator address stays reserved without being listed (`409` `host_taken`).
  Installations that already use one of the default names for a new tenant set `reservedHosts` to a list of their own.
  `@fundusstack/core` registers the error code `host_reserved` (409).

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/authz@0.11.3
  - @fundusstack/config@0.4.6
  - @fundusstack/events-server@0.10.24
  - @fundusstack/manifest@0.10.4
  - @fundusstack/mtls@0.6.2
  - @fundusstack/secrets@0.13.1
  - @fundusstack/server@0.27.2

## 0.64.1

### Patch Changes

- Updated dependencies [4f7a1a6]
  - @fundusstack/secrets@0.13.0

## 0.64.0

### Minor Changes

- cdc3089: Operators list the data of every disabled product of every tenant that waits to be deleted in one call, the longest
  disabled first: `GET /tenant-product-deletions` (`listTenantProductDeletions`). Each item has the tenant, the product,
  `dataStatus`, `disabledAt`, `finalDeletionAllowedAt` and, once the final deletion started, `unconfirmedServices`. With
  `platform.operatorAddress`, every item of the operators' weekly deletion reminder links to its page of the operators'
  console (`/tenants/<tenantId>`, `/tenants/<tenantId>/products/<slug>`), and the mail ends with the link to
  `/deletions`, all with the scheme of `publicScheme`. The reminder period is the new `durations.deletionReminder`
  (`7d` by default, as before).

### Patch Changes

- @fundusstack/events-server@0.10.23

## 0.63.0

No changes in this release.

## 0.62.0

### Minor Changes

- c5f4048: The bundled Valkey of the fundus-platform chart has no default user any more. The platform and the gateway sign in as
  the ACL user `platform` (the generated `valkey-url` names it), and `valkey.users` adds an ACL user per further service:
  its password from a Secret, a key pattern `<prefix>:*`, no pub/sub channel and the commands it lists after `-@all`.
  `valkey.clientPodLabels` lets those services' pods through the NetworkPolicy. Evaluation installs upgraded from 0.61 or
  earlier restart the platform and the gateway if their images do not change.

## 0.61.0

### Minor Changes

- 7febcf6: The secret provider gets JWTs of its own audience, `secret-provider` (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`).

  - `@fundusstack/service-platform`: the client credentials grant issues a service's JWT for `audience=secret-provider`; token exchange, `jwt-bearer` and the tokens of a tenant's service accounts never do (`invalid_target`). No product may be named `secret-provider`.
  - `@fundusstack/secrets`: `createSecretProviderClient` calls `token` with `{ tenantId, audience: "secret-provider" }` (`ISecretProviderTokenRequest`); the contract names the audience and a `401` for any other. Pass the audience on, e.g. `token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential()`.
  - Breaking for `@fundusstack/testing`: `startFakeSecretProvider` answers `401` to a token whose `aud` is not `secret-provider`. The fake platform issues such JWTs for client credentials.
  - `@fundusstack/platform-sdk`: the generated types describe the new audience.

### Patch Changes

- Updated dependencies [7febcf6]
  - @fundusstack/secrets@0.12.0

## 0.60.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/secrets@0.11.2
  - @fundusstack/authz@0.11.2
  - @fundusstack/config@0.4.5
  - @fundusstack/events-server@0.10.22
  - @fundusstack/manifest@0.10.3
  - @fundusstack/mtls@0.6.1
  - @fundusstack/server@0.27.1

## 0.60.0

### Minor Changes

- 7605188: Deleting a user no longer suspends the service accounts it owns: they pass to the longest-standing active owner of the organization and keep working (`platform.service_account.updated` with `changed: ["owner"]`). Deactivating a user still follows `settings.serviceAccounts.onOwnerDeactivated`.
- cd7c869: Add `POST /api/platform/v1/identity-providers/{id}/test`. With `platform.manage_identity_providers`, it fetches the discovery document and key set of an identity provider through the way out and answers `200` with each check (`discovery`, `issuer`, `endpoints`, `signing_keys`), whether it passed and why not (`unreachable`, `issuer_mismatch`, `no_signing_keys`, …). It starts no sign-in and stores nothing.

### Patch Changes

- @fundusstack/events-server@0.10.21

## 0.59.1

### Patch Changes

- ca9686a: From `@fundusstack/mtls`: a call of the platform through the way out (for example the manifest of a customer service) is sent once more when the gateway closed its kept-alive connection at the same moment, instead of failing with "The way out cannot be reached.". From `@fundusstack/server`: request metrics carry `server_port`, so the gateway's way out is counted apart from its public port.
- Updated dependencies [ca9686a]
- Updated dependencies [24975f3]
  - @fundusstack/mtls@0.6.0
  - @fundusstack/server@0.27.0
  - @fundusstack/events-server@0.10.20

## 0.59.0

### Minor Changes

- 3eec843: The module proxy serves a customer module for its checks at `/_modules/_check/<slug>/<path>`, also while it is switched off, so that the administration can load and check it before switching it on. Only a user who holds `platform.manage_modules` gets it (`403` for anyone else; `service-platform` answers the new lookup `X-Fundus-Lookup: module-checks`). These files are fetched every time, never cached, and answered with `Cache-Control: no-store`.

## 0.58.0

### Minor Changes

- 6c19189: `GET /auth/local-modules/{id}` returns one local module of the signed-in user with the `ETag` that a change or a
  deletion needs, and `localModules.get(id)` of the platform SDK reads it. Before, only a write returned the `ETag`, so a
  local module could not be switched off or removed after the page was loaded again.

### Patch Changes

- @fundusstack/events-server@0.10.19

## 0.57.1

### Patch Changes

- Bundles the new versions of `@fundusstack/events-server`, `@fundusstack/platform-sdk`.
- @fundusstack/events-server@0.10.18

## 0.57.0

### Minor Changes

- 024bc41: While an organization enforces single sign-on, `POST /auth/sign-ins` mails an email code only to break-glass users and answers everyone else the same `201`; a code sent before enforcement no longer verifies for a user who is not break-glass (`422` like a wrong code). Sessions of break-glass users have `isBreakGlass: true`.
- 3d6af72: The ID tokens of a single sign-on session carry the `amr` the identity provider reported in its ID token instead of an empty one: only an array, only short tokens (`[A-Za-z0-9_.:-]{1,32}`), without repeats, at most 10; anything else gives none. It is stored with the session (`identity_session.amr`, migration `0044_sso_proofs_amr_admin_permission`). Sessions of an email code keep their `amr`.

### Patch Changes

- 83267c0: The built-in `admin` role of every organization created before `platform.manage_identity_providers` existed gets it (migration `0044_sso_proofs_amr_admin_permission`): in the database and, queued in the outbox, in SpiceDB. Admin roles that hold it already are left alone.
- 2c772c0: The `nonce` and PKCE verifier of a single sign-on are no longer stored: they are derived from the secret of the browser's interaction cookie and the sign-in's id (HMAC-SHA256 with distinct labels) when the sign-in starts and again at the callback. Migration `0044_sso_proofs_amr_admin_permission` drops the columns `nonce` and `code_verifier` of `identity_sign_in`.

## 0.56.0

### Minor Changes

- 13a96b0: Sign in with an identity provider of the tenant (single sign-on, OpenID Connect authorization code flow with PKCE). `POST /auth/sign-ins` with `method: sso` and `identityProviderId` starts it (`sso_pending`, `meta.redirectUri` is the authorization request; `404` for a provider that is not active, `422` for a `returnTo` off the tenant's origin, `502` `oauth_discovery_failed` for an unusable discovery document); `GET /auth/sso/callback` (`getSsoCallback`) redeems the code with `client_secret_basic`, verifies the ID token and redirects with the session cookie (`method: sso`), or to the sign-in screen with `error=sso_failed` for every refusal. Accounts are linked to users by provider and `sub` only (table `identity_external_identity`, migration `0043_sso_sign_in`); an account is linked once by an address the provider verified in one of its `emailDomains`, never to a break-glass user, or creates a user while `security.isJustInTimeProvisioningEnabled`. `GET /auth/sign-in-methods` (`getSignInMethods`) tells the sign-in screen the active providers and whether single sign-on is enforced. Every call to a provider leaves through the way out of the gateway; `platform.oauth.identityProviders.maxAge` (5 minutes) is how long its discovery document and keys are cached. `platform.session.created` carries the `method` of the sign-in, and the `amr` of ID tokens of a single sign-on session is empty.

### Patch Changes

- @fundusstack/events-server@0.10.17

## 0.55.0

### Minor Changes

- 1d11e96: Add the OpenID Connect identity providers of a tenant for single sign-on: `GET`, `POST /identity-providers` and `GET`, `PATCH`, `DELETE /identity-providers/{id}` (`identity-providers`) with the new permission `platform.manage_identity_providers` (held by `admin`), the events `platform.identity_provider.created`, `.updated` and `.deleted`, and the table `identity_identity_provider` (migration `0042_identity_providers`). The client secret is write-only and encrypted with the data key of the tenant; `redirectUri` names the callback to register at the provider. `platform.oauth.identityProviders.isHttpAllowed` admits `http` issuers. The tenant settings gain `security.isSsoEnforced` and `security.isJustInTimeProvisioningEnabled` (both `false`). Enforcing single sign-on needs an active identity provider and an active break-glass user (`409` `identity_provider_required`, `break_glass_user_required`); while it is enforced, the last active provider and the last active break-glass user cannot be disabled, deactivated, deleted or un-flagged. The sign-in with an identity provider follows.

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/events-server@0.10.16
  - @fundusstack/authz@0.11.1
  - @fundusstack/config@0.4.4
  - @fundusstack/manifest@0.10.2
  - @fundusstack/mtls@0.5.2
  - @fundusstack/secrets@0.11.1
  - @fundusstack/server@0.26.1

## 0.54.0

### Minor Changes

- 5e89208: The lists of users, teams and service accounts choose their strategy by size. Up to `platform.lists.lookupLimit` (default 1000) visible ids they read those ids from SpiceDB `LookupResources` and pass them to SQL, as before. Above it they read the tenant's rows in chunks along the keyset cursor and check each chunk with one `CheckBulkPermissions`. Both give the same pages. `fundus_authz_checks_total` counts the bulk checks as `check=bulk`.

### Patch Changes

- Updated dependencies [5e89208]
- Updated dependencies [5e89208]
  - @fundusstack/server@0.26.0
  - @fundusstack/authz@0.11.0
  - @fundusstack/events-server@0.10.15

## 0.53.0

### Minor Changes

- ec64720: Store the ZedToken of every relationship write with the platform's users, teams, service accounts and roles (migration 0041), and check one of them `at_least_as_fresh` that token, or the token of the tenant's last membership change, instead of with full consistency. Tenant-wide permissions, operators, delegations and lists stay fully consistent. The new counter `fundus_authz_checks_total{check,consistency}` shows the consistency of the checks.

## 0.52.2

### Patch Changes

- Updated dependencies [e1dd700]
  - @fundusstack/secrets@0.11.0

## 0.52.1

### Patch Changes

- Bundles the new versions of `@fundusstack/platform-sdk`.

## 0.52.0

### Minor Changes

- 203e89c: Breaking configuration change: `service-platform` no longer limits requests itself; `service-gateway` limits every
  request before it reaches the platform (`gateway.rateLimits`). The platform keeps only its limit of sign-ins per email
  address (`platform.rateLimits.signInsPerAddress`). These settings are removed and stop the start with a pointer to their
  replacement: `platform.rateLimits.requestsPerClient` (now `gateway.rateLimits.perClient`),
  `platform.durations.rateLimitWindow` (now `gateway.durations.rateLimitWindow`) and `platform.products[].rateLimits`
  (now `gateway.rateLimits.services.<slug>`, with `perTenant`, `perCredential` and `perClient`); the chart's
  `products[].rateLimits` is refused as well. The admission of a product call counts no rate limit any more. The API
  document names `RateLimit` and `RateLimit-Policy` on every answer through the gateway and documents `429` on the
  operations that had none: health, version, the OpenAPI document, the OAuth and OpenID Connect metadata, `authorize`,
  the JWKS and UserInfo.

## 0.51.0

### Minor Changes

- fb604b2: `service-platform` reads the manifests of the customer services of every tenant. A background worker fetches
  `<url>/.well-known/fundus-manifest` through the gateway's way out, with the tenant's client certificate and the
  registered authority, right after a registration or a change of URL or authority and then every
  `durations.manifestRefresh`. Readings run concurrently, so a slow or failing service delays neither the others nor
  the start. A manifest must name the registered slug, accept the platform's version and declare no SpiceDB schema.
  The last valid one is stored per tenant and service, and its permissions appear in that tenant's role management only.
  A permission a newer manifest drops leaves the tenant's roles and assignments. `customer-services` resources gain the
  read-only attributes `manifestState` (`pending`, `valid`, `invalid`, `unreachable`), `manifestReason` and
  `manifestFetchedAt`, also in the `platform-sdk` types. A service that has never had a valid manifest stays off: the
  gateway answers `404` for it. When a newer manifest is invalid or cannot be fetched, the last valid one stays in use.
  The `ETag` of a customer service leaves these attributes out, so a reading between a `GET` and a `PATCH` does not
  cause `412`.

### Patch Changes

- @fundusstack/events-server@0.10.14

## 0.50.0

No changes in this release.

## 0.49.0

### Minor Changes

- beaeb1f: The way out trusts the certificate authority of a registered customer service. A call that names a customer service of
  the caller's tenant (`customerService` of `createWayOutFetch`, header `X-Fundus-Customer-Service`) is checked against
  the authority of that service's registration, which `service-platform` returns with the `way-out` lookup, and must stay
  on its registered origin (`400` `invalid_request`); a slug the tenant does not have answers `404` `not_found`.

### Patch Changes

- Updated dependencies [beaeb1f]
  - @fundusstack/server@0.25.0
  - @fundusstack/events-server@0.10.13

## 0.48.4

No changes in this release.

## 0.48.3

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/platform-sdk`.

## 0.48.2

### Patch Changes

- 06c9e5e: Drop the JSDoc comments of the implementation signatures of `useEvent`, `usePlugin` and `executeStatement`; these
  functions are documented on their overload signatures. No change to the code.

## 0.48.1

### Patch Changes

- 28d3617: Document every parameter and return value of the exported functions and every property of the interfaces of the
  registry, tenancy, events, notifications, webhooks and trust modules in JSDoc, and drop citations of old decisions
  from the comments. No change to the code.

## 0.48.0

### Minor Changes

- 08e5d45: New setting `platform.durations.deletionPeriod` (default `30d`): the grace period before a final deletion, i.e. how
  long a tenant stays marked for deletion, and the data of a disabled product is kept, before an operator can start the
  final deletion. It was fixed at 30 days. Until the period is over a deletion can be undone, so a shorter period in
  production leaves less time to undo one.

## 0.47.11

### Patch Changes

- 641dae7: Document every parameter and return value of the exported functions and every property of the interfaces of the
  directory and access modules in JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.47.10

### Patch Changes

- 4f06cba: Document every parameter and return value of the exported functions and every property of the interfaces of the
  identity module in JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.47.9

### Patch Changes

- c135e2c: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc outside the feature modules, and drop citations of old decisions from the comments. No change to the code.

## 0.47.8

No changes in this release.

## 0.47.7

No changes in this release.

## 0.47.6

No changes in this release.

## 0.47.5

### Patch Changes

- Bundles the new versions of `@fundusstack/platform-sdk`, `@fundusstack/secrets`, `@fundusstack/server`.
- Updated dependencies [ec38953]
  - @fundusstack/secrets@0.10.3
  - @fundusstack/server@0.24.2

## 0.47.4

### Patch Changes

- Bundles the new versions of `@fundusstack/manifest`.
- Updated dependencies [366098e]
  - @fundusstack/manifest@0.10.1

## 0.47.3

### Patch Changes

- bcb2839: The link of an invitation mail takes the scheme of the public addresses (`publicScheme`), like every issuer. On a setup with `publicScheme: http`, such as the compose setup on `http://localhost:3000`, it linked to `https://` before, which the browser could not open.
- Updated dependencies [d34aff8]
  - @fundusstack/secrets@0.10.2

## 0.47.2

### Patch Changes

- Bundles the new versions of `@fundusstack/server`.
- Updated dependencies [5cc7a13]
  - @fundusstack/server@0.24.1

## 0.47.1

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/authz`, `@fundusstack/config`, `@fundusstack/core`, `@fundusstack/events-server`.
- Updated dependencies [149fd9d]
  - @fundusstack/authz@0.10.2
  - @fundusstack/config@0.4.3
  - @fundusstack/core@0.10.4
  - @fundusstack/events-server@0.10.12

## 0.47.0

### Minor Changes

- 74a19c4: Request spans and `http.server.request.duration` record the route as `http.route`, the path template of the OpenAPI document (`/api/platform/v1/webhook-subscriptions/{id}`), never the path with its ids (policy § 10.4 (1), § 10.8 (2)). Breaking: the attribute `fundus.operation_id`, on the Prometheus endpoint the label `fundus_operation_id`, is removed. Dashboards and alerts that select on `fundus_operation_id` select on `http_route` instead. The span is still named after the `operationId`.

### Patch Changes

- Updated dependencies [74a19c4]
  - @fundusstack/server@0.24.0
  - @fundusstack/events-server@0.10.11

## 0.46.0

### Minor Changes

- 8faffda: Every service exposes its metrics, or does not start (policy § 10.2 (1)). Breaking: a Prometheus port that cannot be opened, for example because it is taken, now ends the process with exit code 1 after the error entry `prometheus endpoint cannot listen`; before, the service kept running without metrics.

  - `@fundusstack/server`: `createTelemetry` always opens the Prometheus endpoint. `config.prometheus` of `ICreateTelemetryArgs` is required (`telemetryConfigSchema` always fills it in, by default `0.0.0.0:9464`), and `ITelemetry.prometheusUrl` is a `Promise<string>`, never `undefined`. Tests that create telemetry pass `prometheus: { port: 0, host: "127.0.0.1" }`.
  - `telemetry.prometheus` keeps only `port` and `host`. Give every service on one host or network namespace a port of its own.

### Patch Changes

- Updated dependencies [8faffda]
  - @fundusstack/server@0.23.0
  - @fundusstack/events-server@0.10.10

## 0.45.6

### Patch Changes

- eea2b9a: `GET /authz/relationships` lists relationships with a wildcard subject (`role:…#<permission>@user:*`) and with an id
  that contains `/` (`customer_permission:<tenant>/x-invoices/approve`) instead of answering `500 invalid_response`. The
  listing's attributes use the new response-only components `StoredObjectRef` and `StoredSubjectRef`; the request
  schemas stay as strict as before.

  `@fundusstack/platform-sdk`'s generated types name the two components; both are `string`, as before.

## 0.45.5

### Patch Changes

- Bundles the new versions of `@fundusstack/events-server`.
- Updated dependencies [599d9a9]
  - @fundusstack/events-server@0.10.9

## 0.45.4

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/authz`.
- Updated dependencies [2826d4d]
  - @fundusstack/authz@0.10.1

## 0.45.3

### Patch Changes

- 0221153: `listTenantProducts`, `getTenantProduct` and `updateTenantProduct` no longer answer `500` for an enabled product whose manifest never loaded (unreachable or invalid since the start). Such a product has no permission in the SpiceDB schema, so its `activeUsers` is `0` instead of a failed lookup.

## 0.45.2

### Patch Changes

- 1ced75a: Local boolean variables and callback parameters start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)). Internal names only; the API does not change.
- Updated dependencies [18a9249]
- Updated dependencies [6a740dd]
- Updated dependencies [d1d5798]
  - @fundusstack/config@0.4.2
  - @fundusstack/core@0.10.3
  - @fundusstack/mtls@0.5.1

## 0.45.1

### Patch Changes

- f2c74e3: Types of validated data come from their schema (07 Code style § 7.7 (2)): the arguments taken from request bodies are `z.infer` of their schemas. The types keep their shape.
- Updated dependencies [5632db4]
- Updated dependencies [7ae255d]
  - @fundusstack/core@0.10.2
  - @fundusstack/secrets@0.10.1

## 0.45.0

### Minor Changes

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

### Patch Changes

- @fundusstack/events-server@0.10.8

## 0.44.5

### Patch Changes

- 7ff2ec3: Constants of literals in UPPER_SNAKE_CASE, the remaining type aliases as interfaces or conditional types, and the state of a request, the product registry, the signing key cache and the start steps kept behind callbacks instead of writable properties (07 Code style § 7.6, § 7.7). No change to the API.

## 0.44.4

### Patch Changes

- a5e859a: The code follows 07 Code style § 7.6 and § 7.7 in its type names: every interface and type of `src/` is named `I<Name>`, and the arguments of a function are `I<Function>Args` or, where several functions share them, a name of their own. Interface properties and arrays are `readonly`, except the state that a request or a cache fills in. No change in behaviour or API.

## 0.44.3

### Patch Changes

- Bundles the new versions of `@fundusstack/events-server`.
- Updated dependencies [8ad05b7]
  - @fundusstack/events-server@0.10.7

## 0.44.2

### Patch Changes

- Bundles the new versions of `@fundusstack/core`, `@fundusstack/events-server`.
- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1
  - @fundusstack/events-server@0.10.6

## 0.44.1

### Patch Changes

- Bundles the new versions of `@fundusstack/events-server`, `@fundusstack/platform-sdk`.
- Updated dependencies [74be9f0]
  - @fundusstack/events-server@0.10.5

## 0.44.0

### Minor Changes

- 756b80e: Every line a service writes is a JSON log entry, and every service exposes its metrics (policy § 10.2).

  - The Prometheus endpoint is on by default, on port `9464` of every address (`telemetry.prometheus`; `host` was `127.0.0.1`, and the endpoint was off until configured). Never publish that port with the API; limit who reaches it to Prometheus. The local `fundus.config.yaml` of `service-gateway` uses `127.0.0.1:9465`.
  - New `logProcessErrors({ nitroApp, logger })` of `@fundusstack/server`: logs an unhandled rejection or uncaught exception at `error` with only the error's name, code and stack trace, and stops h3 from printing an error before the error handler logs it. Both services call it in their plugin and replace Nitro's own handlers, which printed the whole error, in `nitro.config.ts` (see the README of `@fundusstack/server`).
  - The HTTP server srvx runs `silent`: no start and stop lines, which were no JSON and ran into the `service stopping` entry.

### Patch Changes

- 5894452: Every error is logged once, and no log entry or answer holds an error's message or a configured name (policy § 10.4 (3), § 10.6).

  - `@fundusstack/server`: `handleReadiness` takes `{ readinessChecks, logger }` (breaking: `logger` is new) and logs every failing check at `warn` (`readiness check failed`, `check`, and `error` for a check that rejects). A check that rejects is shown as `The readiness check <name> failed.` instead of its message.
  - `@fundusstack/events-server`: a failed outbox message stores the error's name and code as `last_error`, not its message.
  - `@fundusstack/static-server`: `service started` no longer names the configured URL.
  - `service-platform`: a tenant webhook delivery that dies is logged at `error` (`tenant webhook delivery is dead`). Log entries no longer name a configured product or internal subscriber, nor the reason of an unusable manifest; the registry entry of the product shows both. A start step that is not done yet no longer shows the message of its last failure in the readiness answer.

- Updated dependencies [5894452]
- Updated dependencies [756b80e]
  - @fundusstack/server@0.22.0
  - @fundusstack/events-server@0.10.4

## 0.43.0

### Patch Changes

- 832ff83: Breaking configuration of `service-gateway`: `wayOut.blockPrivateNetworks` is `wayOut.shouldBlockPrivateNetworks`, in `gateway.config.yaml` and in the Helm values of the chart (07 Code style § 7.6 (3): booleans of our own configuration start with `is`, `has`, `can` or `should`). Rename the key when upgrading. The code follows § 7.6 and § 7.7: interfaces are `I<Name>`, arguments `I<Function>Args`, booleans start with `is`, `has` or `should`.

## 0.42.1

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/events-server`, `@fundusstack/platform-sdk`.
- Updated dependencies [981731b]
  - @fundusstack/events-server@0.10.3

## 0.42.0

### Minor Changes

- 5f2ea7a: The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

  - `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
  - `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
  - `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
  - `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.

### Patch Changes

- Updated dependencies [5f2ea7a]
  - @fundusstack/server@0.21.0
  - @fundusstack/events-server@0.10.2

## 0.41.6

### Patch Changes

- 7c2402b: Breaking for `@fundusstack/server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IServerApplication`, `IJsonApiResource`, `IOperationResult`, …); the arguments of a function are `I<Function>Args` (`ListPageInput` → `IReadListPageArgs`, `TelemetryInput` → `ICreateTelemetryArgs`, …), and shared ones have names of their own (`ErrorHandlerInput` → `IErrorHandlerSettings`, `ClientAddressInput` → `IProxiedRequest`, `ListParameterInput` → `IListParameter`); function types are interfaces with a call signature. Booleans: `ServerSettings.validateResponses` → `shouldValidateResponses`, `IdempotencyRecord.withheld` → `isWithheld` (records stored before the upgrade lose the flag; they expire within a day), `allowLoopback` → `isLoopbackAllowed`, the way-out option `refusePrivateNetworks` → `shouldRefusePrivateNetworks`. Constants are in UPPER_SNAKE_CASE. `describeOperation` sets a new request state instead of changing it. The other packages and both services follow the renames.
- 8a53ff0: The purge of expired notifications deletes them for all tenants in one transaction instead of one per tenant, so a round takes no longer with more tenants. New row-level security policies on `notifications_notification` let it read and delete them.
- 506c9c7: A request no longer answers before its permission changes are in SpiceDB just because the outbox dispatcher was busy: the owner who had just accepted the invitation to a new organization could get `403` `permission_missing` on the next request. `applyQueuedRelationships` logs `queued relationships not applied` when changes stay for the dispatcher. The outbox consumer that ends a tenant's setup no longer applies relationships itself; while they are pending it is repeated with backoff.
- Updated dependencies [bd45f3d]
- Updated dependencies [7c2402b]
- Updated dependencies [5102d56]
  - @fundusstack/mtls@0.5.0
  - @fundusstack/server@0.20.0
  - @fundusstack/events-server@0.10.1

## 0.41.5

### Patch Changes

- 831a727: `http.trustedProxies` accepts networks in CIDR notation (`10.0.0.0/8`) next to single addresses. The Helm chart already passes the cluster's networks there; until now only an exact address matched, so the client address and scheme behind the gateway were those of the gateway's pod.
- Updated dependencies [831a727]
  - @fundusstack/server@0.19.1

## 0.41.4

### Patch Changes

- 78b6122: Breaking for `@fundusstack/events-server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>`; the arguments of a function are `I<Function>Args` (`OutboxInput` → `IDefineOutboxArgs`, `OutboxDispatcherInput` → `ICreateOutboxDispatcherArgs`, `PollingWorkerInput` → `IStartPollingWorkerArgs`, `WebhookSignatureInput` → `ISignWebhookArgs`, `WebhookVerificationInput` → `IVerifyWebhookSignatureArgs`, …); `EventTarget` and `OutboxExecute` are interfaces with a call signature. `QueuedRelationshipsOutcome.applied` is `isApplied`. The platform follows the renames.
- Updated dependencies [78b6122]
  - @fundusstack/events-server@0.10.0

## 0.41.3

### Patch Changes

- 85decc5: Breaking for `@fundusstack/authz`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IRelationship`, `IConsistency`, `ISpiceDbContext`, …); the arguments of a function are `I<Function>Args` (`CheckPermissionInput` → `ICheckPermissionArgs`, `LookupResourcesInput` → `ILookupResourcesArgs`, `SchemaInput` → `IComposeSchemaArgs`, …); the shared arguments of writing and deleting are `IRelationshipWrite` and `IRelationshipDeletion`. `StoredRelationship` is gone: use `IRelationship`. `CheckPermissionResult.allowed` is `isAllowed`. The platform and `testing` follow the renames.
- 1926442: Breaking for `@fundusstack/manifest`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported type is named `I<Name>` (`IFundusManifest`, `IParsedManifest`, `IManifestIssue`, `ILocalizedText`, …); `FundusManifestInput`, the manifest as a product writes it, is `IFundusManifestSource`. `IManifestNotification` and `IManifestPermission` are `z.infer` of their schemas, and the constants are in UPPER_SNAKE_CASE. `testing` and the platform follow the renames.
- a4dccfd: Breaking for `@fundusstack/secrets`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`ISecretProvider`, `IResolvedSecret`, `IDataKeys`, `IOAuthTarget`, …); the arguments of a function are `I<Function>Args` (`DataKeysInput` → `ICreateDataKeysArgs`, …), and arguments several functions share have names of their own (`GrantInput` → `IGrantCall`, `DecryptSecretInput` → `IDecryptSecret`). Booleans: `ResolvedSecret.lease.renewable` → `isRenewable`, `RevokeGrantResult.revoked` → `isRevoked`, `OAuthTarget.issParameterSupported` → `isIssParameterSupported`, `allowLoopback` → `isLoopbackAllowed`. The OAuth `state` stores `isIssRequired` instead of `isr`, so an authorization started before the upgrade must be started again. `SecretError` and `KeyManagementError` are interfaces extending `IError`. The other packages and the platform follow the renames.
- Updated dependencies [85decc5]
- Updated dependencies [1926442]
- Updated dependencies [a4dccfd]
  - @fundusstack/authz@0.10.0
  - @fundusstack/manifest@0.10.0
  - @fundusstack/secrets@0.10.0

## 0.41.2

### Patch Changes

- 4ab394a: Suspending a tenant or a service account, removing a user, disabling a product or moving a tenant ends every session, credential, token, grant and delegation that existed before it, decided on the database's clock alone: the cut-off is the time the database wrote the event's outbox message. Before, it was the event's `occurredAt` from the clock of the replica that emitted it, so a credential created a few milliseconds before a suspension could count as created after it and keep working when that clock ran behind the database's.

## 0.41.1

### Patch Changes

- 065db6b: Breaking for `@fundusstack/mtls`: `IMtlsServerOptions` is `IMtlsServerSettings` (07 Code style § 7.6 (1): no `…Options` name). Its properties keep the names of the Node.js TLS options.
- Updated dependencies [065db6b]
  - @fundusstack/mtls@0.4.0

## 0.41.0

### Minor Changes

- 93b8be9: Breaking: the way out of the gateway is required (policy § 9.5 (6), FUN-191). An installation without it no longer starts: `service-gateway` needs `gateway.wayOut` and `service-platform` needs `platform.wayOut.url`. The Helm charts and Compose already configure both; a hand-written `fundus.config.yaml` must add them.

  - `service-platform` connects to no URL a tenant entered. Webhook deliveries to tenant subscriptions always leave through the way out; only internal subscribers, which the operator configured, are posted directly. A subscription refuses only loopback, link-local and metadata IP addresses; a private address is the gateway's to allow or block (`gateway.wayOut.blockPrivateNetworks`).
  - The `jwks_uri` of a client is fetched through the way out too. Anyone may register a client, so the way out refuses all private networks for it unless the new `platform.oauth.jwksUri.allowPrivateNetworks` is `true`; registration refuses such IP literals the same way.
  - `platform.webhooks.allowedPrivateAddresses` and `platform.oauth.jwksUri.allowedPrivateAddresses` are gone; a configuration that still sets them stops the start with a message.
  - The way out takes `x-fundus-private-networks: refuse`, which refuses all private networks for that call and presents no client certificate of the tenant.

### Patch Changes

- Updated dependencies [50535b5]
- Updated dependencies [c863729]
- Updated dependencies [e23b77d]
  - @fundusstack/events-server@0.9.0
  - @fundusstack/secrets@0.9.0
  - @fundusstack/server@0.19.0

## 0.40.1

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- ba391ad: The shared OpenAPI components and the root `x-fundus-events` are kept in `openapi/components.json` and added to `/_openapi.json` by a middleware; the routes in `src/routes/_openapi/` that only carried them and answered `404` are gone (FUN-250). The document is unchanged.
- Updated dependencies [af86488]
- Updated dependencies [af86488]
  - @fundusstack/events-server@0.8.14
  - @fundusstack/server@0.18.3
  - @fundusstack/core@0.10.0
  - @fundusstack/secrets@0.8.7
  - @fundusstack/authz@0.9.3
  - @fundusstack/config@0.4.1
  - @fundusstack/manifest@0.9.3
  - @fundusstack/mtls@0.3.8

## 0.40.0

### Minor Changes

- 1dac9d5: The last operations follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

  - `/webhook/subscriptions` → `/webhook-subscriptions`, `/webhook/deliveries` → `/webhook-deliveries`; `rotateWebhookSecret` → `rotateSecretWebhookSubscription`, `redeliverWebhook` → `redeliverWebhookDelivery`.
  - `publishEvent` → `createEvent` (`POST /events`), `evaluate` → `createEvaluation` (`POST /authz/evaluations`).
  - `resendTenantOwnerInvitation` → `resendOwnerInvitationTenant`, `resetTenantOwnerAccess` → `resetOwnerAccessTenant`.
  - `GET /deletion-confirmations/{eventType}` → `/deletion-confirmations/{id}`; the id is the event type.
  - `POST /auth/invitations/accept` → `POST /auth/invitation-acceptances` (`createInvitationAcceptance`, was `acceptInvitation`).
  - The OpenAPI export lists no operation as not renamed any more.
  - `platform-sdk`: the webhook and deletion-confirmation resources call the new paths; the generated types follow.

### Patch Changes

- @fundusstack/events-server@0.8.13

## 0.39.0

### Minor Changes

- b078b43: The operations below `/api/platform/v1/organization/` follow policy 08 § 8.5 (1) and § 8.6 (1) and (4) (FUN-250). Breaking:

  - `/organization/users/{id}/sessions[/{sessionId}]` → `/organization/users/{userId}/sessions[/{id}]`; `revokeUserSessions` → `deleteUserSessions`, `revokeUserSession` → `deleteUserSession`.
  - `/organization/users/{id}/applications[/{applicationId}]` → `/organization/users/{userId}/authorized-applications[/{id}]`; `revokeUserApplication` → `deleteUserApplication`.
  - `/organization/users/{id}/mfa` → `/organization/users/{userId}/mfa-factors`; `/organization/users/{id}/mfa/{mfaId}/reset` → `/organization/users/{userId}/mfa-factors/{id}/reset`.
  - `/organization/service-accounts/{id}/credentials[/{credentialId}]` → `/organization/service-accounts/{serviceAccountId}/service-account-credentials[/{id}]`; `revokeServiceAccountCredential` → `deleteServiceAccountCredential`.
  - The `DELETE`s of relationships are `delete…`: `deleteUserRoles`, `deleteUserPermissions`, `deleteTeamMembers`, `deleteTeamPermissions`, `deleteTeamRoles`, `deleteServiceAccountRoles`, `deleteServiceAccountPermissions` (were `remove…`).
  - `platform-sdk`: the service account credentials resource calls the new paths; the generated types follow.

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0
  - @fundusstack/mtls@0.3.7
  - @fundusstack/server@0.18.2
  - @fundusstack/events-server@0.8.12

## 0.38.1

### Patch Changes

- e12ea96: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are arrays, Drizzle column maps and SQL fragments are functions, and objects are created where they are used. `service-gateway` has no application context any more: its configuration, transports, way-out guard, address book, caches and platform operations come from memoized `use<Name>` functions, created at start as before.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/authz@0.9.2
  - @fundusstack/config@0.3.7
  - @fundusstack/mtls@0.3.6
  - @fundusstack/secrets@0.8.6
  - @fundusstack/core@0.9.1
  - @fundusstack/events-server@0.8.11
  - @fundusstack/manifest@0.9.2
  - @fundusstack/server@0.18.1

## 0.38.0

### Minor Changes

- 9778138: The operations below `/api/platform/v1/auth/` follow policy 08 § 8.5 (1) (FUN-250). Breaking:

  - `POST /auth/authorizations/{id}/decision` moved to `/auth/authorizations/{id}/decide` (`decideAuthorization`).
  - `GET /auth/mfa-factors/{id}/codes` moved to `/auth/mfa-factors/{id}/recovery-codes` (`getUserMfaRecoveryCodes`). `POST …/codes` moved to `/auth/mfa-factors/{id}/regenerate-recovery-codes` and is `regenerateRecoveryCodesMfaFactor` (was `regenerateUserMfaRecoveryCodes`).
  - Renamed operation IDs: `enrollSignInMfa` → `enrollMfaSignIn`, `resendSignInCode` → `resendCodeSignIn`, `verifySignInEmailCode` → `verifyEmailCodeSignIn`, `verifySignInMfa` → `verifyMfaSignIn`, `revokeDelegation` → `deleteDelegation`.
  - `platform-sdk`: the generated types follow.

### Patch Changes

- @fundusstack/events-server@0.8.10

## 0.37.3

### Patch Changes

- f2594d7: The application context is gone. A request's functions get only the request context (request fields, tenant, principal); background work, outbox consumers and server commands get the logger and span of their work. Server commands no longer build the modules' consumer and operation lists and never create the telemetry.

## 0.37.2

### Patch Changes

- ed7bc71: The shared code and every module of the service read the configuration, the database pool, the outbox, the data keys, the registry, the caches and the other shared objects through their `use<Name>` functions instead of the application context. Helpers that only needed one of them no longer take a context.

## 0.37.1

### Patch Changes

- c468738: The objects the service creates once and shares (configuration, logger, telemetry, database pool, outbox, data keys, Valkey, stores, mail transport, internal fetch, realtime hub, product registry, caches) come from memoized `use<Name>` functions in `src/clients/` (07 Code style § 7.12). The plugin closes the connections on shutdown, now including the TLS file watch of the internal fetch. A configuration the service cannot run with still stops the start with the error logged.

## 0.37.0

### Minor Changes

- 2147adf: Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

  - `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
  - `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
  - `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
  - `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
  - `@fundusstack/platform-sdk`: the generated types name the new paths.

### Patch Changes

- Updated dependencies [280a6b6]
- Updated dependencies [2147adf]
- Updated dependencies [a6ef331]
  - @fundusstack/events-server@0.8.9
  - @fundusstack/server@0.18.0
  - @fundusstack/manifest@0.9.1

## 0.36.6

### Patch Changes

- Bundles the new versions of `@fundusstack/server`.
- Updated dependencies [58e9556]
  - @fundusstack/server@0.17.1

## 0.36.5

### Patch Changes

- 599cb71: Every function of the service that can fail returns a result instead of throwing (07 Code style § 7.10); only routes, middleware, the plugin and the server commands throw, and the lint check `fundus/no-throw` holds that. Statuses and error codes are unchanged. A refusal inside a transaction rolls it back, and failures that were dropped silently, such as a failed realtime publish, are logged once.
- Updated dependencies [24bcf6f]
- Updated dependencies [eaa9f25]
  - @fundusstack/mtls@0.3.5
  - @fundusstack/server@0.17.0
  - @fundusstack/events-server@0.8.8

## 0.36.4

### Patch Changes

- Bundles the new versions of `@fundusstack/secrets`.
- Updated dependencies [e6ae279]
  - @fundusstack/secrets@0.8.5

## 0.36.3

### Patch Changes

- Bundles the new versions of `@fundusstack/api-client`, `@fundusstack/authz`.
- Updated dependencies [31442a8]
  - @fundusstack/authz@0.9.1

## 0.36.2

### Patch Changes

- Bundles the new versions of `@fundusstack/config`.
- Updated dependencies [f4a0439]
  - @fundusstack/config@0.3.6

## 0.36.1

### Patch Changes

- 98c72a0: Replicas that start together no longer hold each other up while they bring the operators of SpiceDB in line. A replica that finds operator changes another replica queued and has not applied yet waits for them before it reads SpiceDB, so it does not queue them a second time. At the start, a replica waits for the relationship changes of the operators and of each tenant's products as long as the queue gets shorter, instead of giving up after two seconds and repeating the whole start step. Under load, two replicas without operators could take longer than 30 seconds to become ready.

## 0.36.0

### Minor Changes

- ee3ace6: Permissions a product's manifest marks `isPeopleOnly` are for people only (FUN-272): a role grants them only to the users among its assignees, giving one directly to a service account or team is `422` `people_only_permission`, and a service account that is an owner or a team member does not hold them either. The catalogue shows `isPeopleOnly`. When a permission becomes people-only, the platform deletes the grants to service accounts and teams before it writes the schema, and the stored direct assignments at the next start (`platform.permission.unassigned`).

### Patch Changes

- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
  - @fundusstack/authz@0.9.0
  - @fundusstack/core@0.9.0
  - @fundusstack/manifest@0.9.0
  - @fundusstack/config@0.3.5
  - @fundusstack/events-server@0.8.7
  - @fundusstack/mtls@0.3.4
  - @fundusstack/secrets@0.8.4
  - @fundusstack/server@0.16.2

## 0.35.0

### Minor Changes

- a1afc20: `service-platform` translates the resources of a customer service (`x-invoices/invoice:42`) in evaluations, lists and relationship reads, writes and deletes, so the service never sees the internal form. The account of a customer service writes, reads and deletes only below its own slug and in its own organization; the platform writes the `tenant` links of the objects itself (writing one is `400`, and deletes and lists leave them out). Object types in the authorisation API may now contain a hyphen. Deleting a customer service also deletes the relationships of its resources.

### Patch Changes

- Updated dependencies [c489658]
  - @fundusstack/authz@0.8.0

## 0.34.0

### Minor Changes

- 3431eba: A service of the installation registers gateway routes to targets outside the installation (FUN-213). It manages them with `/api/platform/v1/gateway-routes` (POST, GET, PATCH, DELETE), using its own credential only and always below its own slug. A route is off until switched on, is unique per target and tenant, and its events are `platform.gateway_route.*`. The token exchange accepts the audience `<slug>/<target>` of a route that is switched on, and the admission names the route's URL, tenant and authority. Both read the route for every call, and the final deletion of a product's data deletes its routes.

### Patch Changes

- @fundusstack/events-server@0.8.6

## 0.33.0

### Minor Changes

- e8f2978: The permissions a customer service declares in its manifest (`x-invoices.approve`) are data, not schema: the base schema of `composeSchema` has the definition `customer_permission`, whose object `<tenant>/<slug>/<name>` is held by the tenant's owners, by whoever was given it directly (`assignee`) and by the assignees of the roles that contain it (`role`). Registering a customer service never writes the SpiceDB schema.

  `service-platform` keeps the last valid manifest of each customer service (column `manifest`, migration 0036; fetching it follows with FUN-145). Its permissions appear in the permission catalogue of its own organization only, and roles, assignments (also to teams with or without subteams), the "no escalation" check and the evaluations of the authorisation API handle them like every other permission. Deleting a customer service removes its permissions from the organization's roles and assignments and deletes their relationships. Asking about a `customer_permission` object directly is `400`.

  `readRelationships` and `deleteRelationships` of `@fundusstack/authz` take `resourceIdPrefix`, the resources whose id starts with it.

### Patch Changes

- Updated dependencies [e8f2978]
  - @fundusstack/authz@0.7.0

## 0.32.0

No changes in this release.

## 0.31.0

### Minor Changes

- 15562cb: `service-gateway` serves the files of modules (`FUN-157`, part A): `/_modules/<slug>/<path>` comes from the module's
  server, for the user session of the tenant of the host, for every module of the tenant's module list, customer modules
  included (with the tenant's client certificate, behind the address guard of the way out). The gateway checks no
  permission, version or license. The entry and every other file without a content hash in its name are fetched every
  time, so a new build is live on the next page load; a file with one is kept in Valkey per tenant and module.
  `service-platform` no longer serves module files (`moduleAssetsMiddleware` and `serveModuleAsset` are removed), and its
  unused `durations.proxyTimeout` and `durations.proxyIdleTimeout` are gone.
- 9ab2592: **Breaking:** the platform answers `401` to a JWT issued for a product (`aud` the product) that the product sends on
  (policy § 9.7 (1), `FUN-190`). Services exchange the JWT they received (`token-exchange`) or use their own JWT
  (`client_credentials`) or one for a user (`jwt-bearer`), all with `aud: platform`. The description of the security
  scheme `productJwt` names the three.
- ace8786: `service-platform` no longer serves the host page (`FUN-157`, part C): `hostPageMiddleware` and the variable
  `FUNDUS_APP_PLATFORM_DIR` are gone, and its image and chart hold no build of `app-platform` (the chart's `hostPage`
  values are removed). `service-gateway` requires `appPlatformUrl` and is ready only while `app-platform` answers, so
  `app-platform` runs first. The charts set `appPlatformUrl` to the Service of `app-platform`; Compose runs
  `app-platform` on its own network with the gateway, before the gateway.

### Patch Changes

- Updated dependencies [758950a]
- Updated dependencies [4b1a73e]
  - @fundusstack/events-server@0.8.5
  - @fundusstack/core@0.8.0
  - @fundusstack/secrets@0.8.3
  - @fundusstack/authz@0.6.2
  - @fundusstack/config@0.3.4
  - @fundusstack/manifest@0.8.3
  - @fundusstack/mtls@0.3.3
  - @fundusstack/server@0.16.1

## 0.30.1

### Patch Changes

- 9d4eae2: The authorisation API refuses the relations internal to the SpiceDB schema for every caller (`400` `invalid_request`,
  `FUN-283`): `tenant` `assigned_<permission>` and every permission of `role` (`<permission>`, `grants_<permission>`).
  They held whether or not their product was enabled for the tenant, so asking for them could answer `true` for a product
  that is not enabled. `POST /authz/evaluations`, `POST /authz/subject-evaluations`, `GET /authz/resources` and
  `GET /authz/subject-resources` refuse them; ask for the permission on `tenant` instead.
  `platform-sdk`: the generated API types carry the new descriptions.

## 0.30.0

### Minor Changes

- 68c1efa: `service-platform` takes the tenant of every operation that takes only a platform JWT from that JWT, whatever the host
  (`FUN-168`, part B). A JWT without `tenantId` is an operator's. Only the public operations and those of the
  authorisation server, the host page and the module files take it from the stored address of the host. The admission of
  a product call and the lookups `modules` and `customer-services` take it from the JWT too. `servesServers`,
  `resolveHostTenant` and `hostTenantOf` are gone, and so is the `servers` input of `operationMiddleware`: which
  operations an address reaches is decided by `service-gateway`, from the `servers` of the API document.
  `service-gateway` refuses a bearer JWT whose `tenantId` does not belong to the address (`401`).

## 0.29.0

### Minor Changes

- 0257013: A `DELETE` that ends access accepts `If-Match` without requiring it (policy 08 § 8.10 (4), § 8.5 (7), `FUN-252` part
  B): sign-out, revoking a session, delegation, service account credential or authorized application, and removing an
  authenticator app. When sent, `If-Match` is compared with the `ETag` of the resource and a mismatch is `412`; the
  operations declare `x-fundus-ends-access: true`. New single-resource reads with `ETag`: `getDelegation`,
  `getUserMfaFactor`, `getServiceAccountCredential` and `getUserSession`. The OpenAPI export fails on a single-resource
  `PATCH` or `DELETE` without a required `If-Match` and `412` that does not declare `x-fundus-ends-access`.

  - `platform-sdk`: the generated types follow the API.

## 0.28.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [424fd3a]
  - @fundusstack/server@0.16.0
  - @fundusstack/events-server@0.8.4

## 0.27.0

### Minor Changes

- d67fd90: `service-gateway` resolves the tenant of every request by its stored address (`FUN-168`, part A). It asks
  `service-platform` with the new lookup `X-Fundus-Lookup: address` and keeps the answer for `durations.tenantCache`
  (5 s). A host that is no address answers `404` with the body of an unknown path. The address of a suspended tenant
  answers `403`: the new error code `tenant_suspended` below `/api/`, a page that asks people to contact us everywhere
  else. The operator address reaches only the operations for operators, and the address of a tenant none that only the
  operator address serves. A product or customer service that is not enabled now answers exactly like an unknown path
  (`No operation has the path …`).

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/events-server@0.8.3
  - @fundusstack/secrets@0.8.2
  - @fundusstack/authz@0.6.1
  - @fundusstack/config@0.3.3
  - @fundusstack/manifest@0.8.2
  - @fundusstack/mtls@0.3.2
  - @fundusstack/server@0.15.1

## 0.26.0

### Minor Changes

- ab1a757: The admission of a call to a product or customer service and the lookups of the gateway read no cookie and no opaque
  token any more (policy § 9.5 (3), `FUN-189`). `service-gateway` gets the receiver's JWT by token exchange, which now
  takes an OAuth access token too (only for the product of its grant) and a customer service of the tenant as
  `audience`, and sends the admission and the lookups that JWT alone. The admission verifies it, no longer mints a JWT,
  and limits per caller instead of per credential; a product the tenant has not enabled is still `404`.

## 0.25.0

### Minor Changes

- 7cf367a: Breaking: every operation of the platform that is neither public nor of the authorisation server accepts only a JWT of
  policy § 9.6 (`productJwt`), no session cookie, operator session or opaque token any more (§ 9.5 (3), (4), `FUN-189`);
  `openapi:export` refuses an operation that does. A client reaches them through `service-gateway`, which exchanges its
  cookie or token. The gateway now exchanges the session of an operator too: on the operator address the token endpoint
  issues the operator's JWT (no `tenantId`, the operator address as `iss`), which the platform accepts while the operator
  is listed in `platform.operators`. The gateway's own token exchange (its client certificate and `X-Fundus-Admission: 1`)
  is no longer counted against the client's rate limit; the request it serves is.
- 1deeb51: Delegations and the `jwt-bearer` grant (RFC 7523, policy § 9.7 (2), `FUN-218`). A user lets a service of the
  installation act for them outside a request with `POST /auth/delegations` (`service`, `receivers`, `expiresAt` at most
  90 days away; a recent session only, so no service can grant itself one), lists them with `GET /auth/delegations` and
  revokes one with `DELETE /auth/delegations/{id}`; events `platform.delegation.created` and `platform.delegation.revoked`.
  A delegation takes effect only as SpiceDB relationships, written before the answer, and its `delegate` expires with it.
  The token endpoint accepts `urn:ietf:params:oauth:grant-type:jwt-bearer` from a service that authenticates with
  `private_key_jwt` (with its secret it is `unauthorized_client`) and presents an assertion it signed for the user; it
  issues a JWT with the user as `sub` and the service in `act` only while SpiceDB holds the delegation for the requested
  receiver, else `invalid_grant`. Delegations end when the user is deactivated or deleted and when the organization
  disables the product of the service. The metadata lists the grant.

### Patch Changes

- Updated dependencies [b3c8393]
  - @fundusstack/authz@0.6.0
  - @fundusstack/events-server@0.8.2

## 0.24.0

### Minor Changes

- 496a215: Exactly the operations of the authorisation server declare `x-fundus-credential: forwarded` (policy § 9.5 (2),
  `FUN-189`): the OAuth and OpenID Connect endpoints, and the operations that issue, read, step up or end a session, an
  MFA factor or a consent, also those of a user (`users/{id}/sessions`, `users/{id}/mfa`, `users/{id}/applications`).
  `openapi:export` refuses the document when an operation declares it wrongly. The gateway forwards them unchanged,
  sends a public operation no session cookie and no `Authorization`, and gives the event stream a JWT instead of the
  cookie or token. It closes such a stream once its session or token is revoked, checked every
  `durations.revocationCheck` (new, `5s`); the platform keeps a stream opened with the gateway's JWT open.
- f3a18b0: The gateway gets the JWT it sends instead of a session cookie or a service account's access token by RFC 8693 token
  exchange at the token endpoint (policy § 9.2 (6), `FUN-189`). `POST /auth/oauth/token` accepts a session ID
  (`subject_token_type` `urn:fundus:params:oauth:token-type:session_id`) or an opaque access token as `subject_token`
  only from `client_id` `service-gateway`, authenticated by the gateway's client certificate of the internal authority
  alone (`tls_client_auth`, RFC 8705), and issues the JWT of the receiver in `audience` (the platform or a service the
  tenant enabled). The lookup `X-Fundus-Lookup: exchange` and the setting `platform.http.behindGateway` are gone: remove
  the setting from `fundus.config.yaml`; the chart no longer sets it. The exchange needs mutual TLS between the gateway and the platform (`gateway.tls`
  and `platform.http.tls`); without it the gateway answers `502` instead of passing the credential on. The Valkey cache
  and its deletion on revocation stay.

## 0.23.0

### Minor Changes

- c1e47ee: The administration of customer services (`FUN-206`). A customer service has a `name` for the administration
  (`POST`, the slug when left out, and `PATCH /organization/customer-services`; migration `0034` names the existing ones
  by their slug). The URL of a customer service or customer module whose host is a loopback, link-local or metadata IP
  address is refused at registration with `422`, as for webhook endpoints (`FUN-293`); the gateway still checks every
  address it dials. `GET /organization/certificate-authority` shows the members of an organization the certificate of
  its own authority, which the servers of its customer services and modules trust: the PEM, subject, SHA-256
  fingerprint and validity, never its private key.
- 6ae068b: **Breaking:** every deployable has a Helm chart of its own, `oci://ghcr.io/funduslabs/charts/service-platform`, `…/service-gateway` and `…/app-platform`, each at the version of its deployable. The platform chart `fundus-platform` includes all three. Its Ingress names only the gateway's Service, NetworkPolicies close `service-platform` and `app-platform`, each deployable runs two replicas with a PodDisruptionBudget and probes, and mutual TLS with cert-manager is on by default.

  - The platform's values move under `service-platform:` (`image`, `replicaCount`, `config`, `products`, `internalSubscribers`, `extraEnv`, …). A product chart registers its product as `fundus-platform.service-platform.products.<slug>`.
  - `secrets.existingSecret` is now `global.fundus.secretName`, and `mtls.*` is now `global.fundus.mtls.*`.
  - `global.fundus.clusterNetworks` is required: the networks the gateway's way out never reaches. The way out is always on, and the event stream idle limit is set (`service-gateway.durations.eventStreamIdleTimeout`, 75 s).
  - From outside, reach `<release>-service-gateway`, not `<release>-fundus-platform`.
  - `service-gateway` gets `config:check` for a rendered `fundus.config.yaml`.

- 615019f: **Breaking:** the image `service-platform` no longer contains the build of `app-platform`, so no image contains the build of another. `service-platform` still serves the host page until the gateway forwards it to `app-platform`, but only from the folder `FUNDUS_APP_PLATFORM_DIR` (`/app/app-platform`). Without a build there it serves no host page: the sign-in screens and the administration are gone, while the API keeps working.

  Every setup that runs the platform image alone, such as a product's Compose setup, chart, e2e setup or demo, must put the build there. Use the image `ghcr.io/funduslabs/app-platform` of the same release, for example `0.12.0` with `service-platform` `0.22.0`:

  - **Charts:** use the platform chart `fundus-platform`. Its `service-platform` chart copies the build from the app-platform image in an init container (`service-platform.hostPage.image`). A chart of your own does the same: an init container of the app-platform image runs `cp -R /srv/. /app/app-platform/` into an `emptyDir` that the platform container mounts read-only at `/app/app-platform`.
  - **Compose:** a one-shot service of the app-platform image, running as root, copies `/srv/.` into a named volume. The platform waits for it (`condition: service_completed_successfully`) and mounts the volume read-only at `/app/app-platform`, as the service `host-page` in `deploy/compose/compose.yaml` does.

### Patch Changes

- @fundusstack/events-server@0.8.1

## 0.22.0

### Minor Changes

- 1635d31: **Breaking:** every deployable is published as an image named after it, one tag per version: `ghcr.io/funduslabs/service-platform` (was `ghcr.io/funduslabs/fundus-platform`), `ghcr.io/funduslabs/service-gateway` and `ghcr.io/funduslabs/app-platform`, each with `<major>.<minor>` and `latest` aliases. New versions of the platform appear only under `service-platform`; the versions already published as `fundus-platform` stay as they are, and none is added there. A consumer that pins `fundus-platform` (Compose `FUNDUS_PLATFORM_IMAGE`, the chart's `image.repository`, CI) changes the name together with the version.

## 0.21.0

### Minor Changes

- 461f4f4: One trace follows a request over the outbox to the services of the installation (policy § 10.7, `FUN-138`). Every event
  carries the `traceparent` of the span that published it: the request's for the platform's own events, and for a
  service's event the new optional attribute `traceparent` of `POST /events`, else the span of that request. The outbox
  handles every message, the delivery worker makes every attempt and every background job runs every round in a span of
  its own; the span of an event continues its trace and links to it, and events emitted there carry that span. A delivery
  to an internal subscriber carries the event's `traceparent` in the body and the span of the attempt as `traceparent`
  header. Deliveries to tenant subscriptions and the realtime channel carry neither `traceparent` nor `tracestate`.

### Patch Changes

- Updated dependencies [70a6a04]
- Updated dependencies [ea43ffc]
- Updated dependencies [74bd8ed]
  - @fundusstack/core@0.6.0
  - @fundusstack/events-server@0.8.0
  - @fundusstack/server@0.15.0
  - @fundusstack/authz@0.5.1
  - @fundusstack/config@0.3.2
  - @fundusstack/manifest@0.8.1
  - @fundusstack/mtls@0.3.1
  - @fundusstack/secrets@0.8.1

## 0.20.0

### Minor Changes

- cb00137: Only `service-gateway` writes the access log (policy § 10.4 (1)): one entry for every request it forwards, with the
  method, the path template of the OpenAPI document of the service that serves it instead of the path of the request
  (§ 10.6 (2)), the status, the duration and the tenant once it is known, and never `sub`, `act`, the client's address,
  the query or the user agent. A path that no document has a template for is logged with a template in which every part
  the client chose is a parameter (`/api/<slug>/{path}`, `/api/x-{name}/{path}`, `/_modules/{path}`, `/{path}`).

  Breaking: `@fundusstack/server` no longer exports `logAccess`, and `service-platform` writes no access log, so a
  proxied call is logged once and no ID of a path reaches the log. A service drops its `logAccess` middleware with this
  version.

### Patch Changes

- Updated dependencies [cb00137]
  - @fundusstack/server@0.14.0

## 0.19.1

### Patch Changes

- bd28ba7: A permission change now applies to the next request, also while the outbox dispatcher is busy. Before, a dispatcher
  that had claimed the change's relationship messages in a batch could hold them past the request's two-second wait, so
  for example accepting an invitation answered `201` and the new user's next request got `403`, and a role taken away
  still worked for a while. Every request that writes relationships and applies them before it answers now reserves them
  in its transaction and writes them itself: accepting an invitation, users, teams and their members, roles,
  assignments of roles and permissions, service accounts, customer services and enabling or disabling a product, as
  well as the operator and product syncs at start.

## 0.19.0

### Minor Changes

- d3f20d7: Events about the work of operators reach only the internal subscribers of the installation: no tenant subscription,
  whatever its event types (also `*` or `platform.*`), no event stream and no notification. They are the events of the
  operators' own sign-ins, sessions and authenticator apps, which internal subscribers now receive, every event an
  operator caused (also one a product publishes) and the platform's events of tenants (`platform.tenant.*`). The one
  exception is `platform.tenant.owner_access_reset`, which the tenant receives as well. Events an operator causes now carry
  `actor.type` `operator` instead of `user`. Deliveries to internal subscribers are claimed whatever the state of their
  tenant, so the services learn of a suspension at once.

## 0.18.1

### Patch Changes

- 8f81362: A new tenant is served at its address as soon as `POST /tenants` answers `201`, also while the outbox dispatcher is
  busy. Before, a dispatcher that had claimed the tenant's relationship changes in a batch could hold them past the
  request's two-second wait, so the tenant was still `setting_up` and its address answered `404` until the outbox caught
  up. The request now reserves those changes and writes them itself; the same applies to the tenant of `platform.setup`.
- Updated dependencies [c464901]
  - @fundusstack/events-server@0.7.0

## 0.18.0

### Minor Changes

- 1a3641a: `PATCH /auth/me` (`updateMe`, `x-fundus-permission: self`) lets the signed-in user set their own `locale` (`en`,
  `de`) and the new `theme` (`system`, `light`, `dark`) with `If-Match`. The user is selected by the session alone: a
  `data.id` that is not the caller's own is `422`, and any other attribute or value is `400`. A change emits
  `platform.user.updated` with the changed names. `users` resources now carry `theme` once the user chose one.

### Patch Changes

- @fundusstack/events-server@0.6.4

## 0.17.0

### Minor Changes

- 4656e15: Two server commands give a locked-out owner or operator their access back, with server access only:
  `reset-owner-access <email> [<tenant slug>]` deletes the authenticator apps and recovery codes of the owner and ends
  their sessions, or invites the address as a new owner when no user has it (the tenant of `setup` without a slug), and
  emits `platform.tenant.owner_access_reset`; `reset-operator-access <email>` does the same for an operator of
  `operators` and emits the new event type `platform.operator.access_reset`. Both refuse an address that is no owner or
  no configured operator, print no secret and can run again. Resetting the owner of an address that has an open owner
  invitation, also through `POST /tenants/{id}/reset-owner-access`, now sends that invitation again with a new link
  instead of creating a second one.

## 0.16.0

### Minor Changes

- c2f3317: A notification links to the page it is about. The platform fills the `link` of the manifest's template from the event's
  `data`, each value percent-encoded as one segment, and returns it as the read-only attribute `link`
  (`/notes/notebooks/one`) of `GET /auth/notifications`. A notification has no `link` when its template names none or
  the event lacks one of its fields.

### Patch Changes

- Updated dependencies [a32b274]
  - @fundusstack/manifest@0.8.0
  - @fundusstack/events-server@0.6.3

## 0.15.3

### Patch Changes

- 70097e4: The webhook delivery worker reads a subscription's status again right before every post, after the signing secrets, with a share lock that waits for a disable in progress. A delivery of a disabled subscription is `dead` without an attempt, also one that was claimed before the disable. The guarantee: no post starts once the check sees the disable; a request already connecting when the disable commits can still arrive. A disable never waits.

## 0.15.2

### Patch Changes

- c492b8e: A deleted user counts as missing for roles, permissions and team members: giving or taking away roles and
  permissions, or listing them, answers `404`, and adding the user to a team is `422`, as for an unknown user.
- 7b7d44b: Every issuer takes the scheme of `platform.publicScheme` instead of the scheme of the request, so the tenant issuers, their metadata and the `iss` of tokens stay `https` behind an Ingress or proxy that ends TLS, and no forwarded header can change them. The operator address and the JWTs of the way out use the same scheme.

  `publicScheme` defaults to `https`. Operators who serve their tenants over plain HTTP (a setup on a developer's machine, such as `http://localhost:3000`) set `platform.publicScheme: http` (Helm: `config.platform.publicScheme`); otherwise the issuers are `https://` and sign-in at the http address fails. The Compose setup, the local `fundus.config.yaml` and the chart's evaluation values already set it.

## 0.15.1

### Patch Changes

- Updated dependencies [3524bd3]
  - @fundusstack/core@0.5.1

## 0.15.0

### Patch Changes

- Updated dependencies [d932dd4]
  - @fundusstack/server@0.13.0

## 0.14.0

### Minor Changes

- b120574: The data of a disabled product can be deleted for good. No sooner than 30 days after a product was disabled for a
  tenant, an operator starts it (`PATCH /tenants/{tenantId}/products/{id}` with `dataStatus: "being_deleted"`): the
  platform delivers `platform.product.purge_due`, waits for the product's confirmation
  (`POST /deletion-confirmations`) and then removes the tenant's permissions and relationships of the product. Enabling
  the product before cancels. `GET /deletion-confirmations/{eventType}` tells a service whether a deletion still waits
  for it, and the operators get a mail once a week while something waits to be deleted.

  Products must handle the event (`handleDeletionEvent` of `@fundusstack/platform-sdk`): until a product has confirmed,
  it cannot be enabled again for that tenant. Products disabled before this version keep their data until they are
  enabled and disabled once more.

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

- 865eb11: Services call the platform at its internal address instead of a tenant's public address (note "Tenancy", section
  Addressing). `platform.internalAddress` (`host:port`, only with `platform.http.tls`) names that address; there the
  platform takes the tenant from the verified JWT, never from `Host`: the JWT's `tenantId` must name an active tenant and
  its `iss` must be that tenant's issuer, else `401`, as for a JWT without `tenantId` and for every other credential. A
  public operation of the operator address (the token endpoint) answers there without a tenant; every other operation is
  `404`. `platform.publicScheme` (`https` by default) is the scheme of the tenants' issuers on that address.

  `createServiceCredentials` and `createPlatformClient` of `platform-sdk` take `internalUrl`: the token requests and every
  call go to that `https` origin, with a `fetch` that presents the service's client certificate; a credential is still
  sent only when its issuer is a tenant of `platformUrl`.

  The chart sets `internalAddress` to `<fullname>:<service.port>` with `mtls.enabled`. The Compose setup sets
  `internalAddress: platform:3000` and `publicScheme: http`.

- 17a6c7f: With `platform.wayOut.url`, deliveries to tenant webhooks leave through the way out of `service-gateway`, and
  subscriptions may name private addresses. The token endpoint issues JWTs for `audience=gateway`, so the product slug
  `gateway` is now reserved. Without the setting deliveries go as before.

### Patch Changes

- Updated dependencies [9eddadd]
- Updated dependencies [5173baa]
- Updated dependencies [564bb71]
  - @fundusstack/mtls@0.3.0
  - @fundusstack/secrets@0.8.0
  - @fundusstack/server@0.12.0
  - @fundusstack/events-server@0.6.2

## 0.13.0

### Minor Changes

- da09422: A product's manifest with `version`, `module`, `navigation`, `slots` or `events` makes the product `incompatible`. The
  `products` and `tenant-products` resources no longer have a `version`, since the manifest no longer has one.
- 31a9765: Every tenant gets a certificate authority of its own, created when the tenant is set up (or at the first use), its key
  encrypted with the data key of the tenant. With `platform.http.tls` the platform signs the gateway's client certificate
  requests of a tenant (`POST /_internal/client-certificates`, only for the gateway's certificate of the internal
  authority) for `durations.tenantClientCertificate` (`1d`). The admission of `/api/x-<name>/…` names the customer
  service of the tenant, its tenant and the authority of its server, or answers `404` like a product that does not exist.

### Patch Changes

- 6b1c9e1: The OpenAPI document lists every event type the platform publishes in its root `x-fundus-events`, and `pnpm
  openapi:export` fails when that list lacks a type an operation publishes or `x-fundus-consumes` or `x-fundus-mcp-tools`
  sit on the wrong operation (policy 08 § 8.5).
- Updated dependencies [b54ae5d]
- Updated dependencies [a0d2546]
- Updated dependencies [5a19113]
  - @fundusstack/manifest@0.7.0
  - @fundusstack/mtls@0.2.0
  - @fundusstack/secrets@0.7.0
  - @fundusstack/events-server@0.6.1

## 0.12.0

### Minor Changes

- 882b681: Mutual TLS inside the installation. With `platform.http.tls` the platform serves only HTTPS, answers no request without a
  client certificate of the internal authority (`403` `forbidden`) except `GET` and `HEAD` of `/health/live` and
  `/health/ready`, and reads the manifests and module files of the products over mutual TLS, refusing `http:` origins. It
  reads renewed certificates without a restart. The image's health check also probes over HTTPS. The compose setup runs
  with mutual TLS: `./generate-env.sh` now also creates the internal authority and the certificates
  (`./generate-certificates.sh`; run it once in an existing setup). The Helm chart gets `mtls.enabled` (cert-manager), off
  by default until the chart includes the gateway.

### Patch Changes

- Updated dependencies [18e892a]
- Updated dependencies [a59678d]
- Updated dependencies [61dba08]
  - @fundusstack/mtls@0.1.0
  - @fundusstack/secrets@0.6.0
  - @fundusstack/server@0.11.0

## 0.11.0

### Patch Changes

- Updated dependencies [2c4b0a6]
  - @fundusstack/events-server@0.6.0

## 0.10.1

### Patch Changes

- 02aa69d: The outbox consumer of `platform.tenant.created` writes the relationships of a new tenant itself when the dispatcher
  delivers the event before them, instead of failing the attempt and repeating the event with backoff.

## 0.10.0

### Minor Changes

- 15ca47c: **Breaking:** the authorisation API and `POST /events` decide by the permissions of the caller in SpiceDB, not by the
  kind of its credential.

  - `POST /authz/relationship-updates`, `DELETE /authz/relationships` and `POST /events` are only for services, with the
    service's own JWT (`client_credentials`). A person's JWT gets `403` `permission_missing`, whether a service forwards
    or exchanges it, so a product that writes relationships or delivers events with the JWT of a request must use its own.
  - `GET /authz/relationships` needs `platform.view_access` or the service's own JWT.
  - `POST /authz/evaluations` and `GET /authz/resources` answer about the caller only: a `subject` in a check or
    `filter[subject]` is `400`. Ask about a subject, also about yourself by name, with `POST /authz/subject-evaluations`
    or `GET /authz/subject-resources`. They need `platform.view_access` or a service that the tenant has enabled, so a
    disabled product can no longer ask.
  - `POST /events` refuses a caller that may not deliver events with the code `permission_missing` instead of
    `forbidden`.
  - The platform stores the permissions of services as relationships: `tenant#service@service_account:<slug>` for every
    installed product in every tenant, also in existing ones at its next start, and
    `product_namespace:<namespace>#writer@service_account:<slug>`, the namespace a service writes.
  - `@fundusstack/platform-sdk`: `authz.check`, `checkMany` and `listResources` call the new operations when a subject
    is given.
  - `@fundusstack/authz`: the base schema of `composeSchema` has `tenant#service`, the definition `product_namespace` and
    the permissions of services, and refers to `platform.view_access`, which the catalogue must contain.
  - `@fundusstack/testing`: the fake platform behaves the same way.

  `fundus-mcp-gateway`, which consumes this API as a released package, must follow these changes when it updates.

- d4d03ec: **Breaking:** `POST /api/platform/v1/events` takes the events of service accounts, customer services included, and no
  longer lets the sender choose the event's id.

  - The request has no `id`; one is refused (`400`). The platform assigns a UUIDv7 and answers with it.
  - `Idempotency-Key` is required (1 to 255 characters), unique per tenant and producing service. The same content
    again is `200`, other content `409`.
  - The caller needs `platform.publish_events`, which the platform gives the service account of every configured service
    and the one a customer service names. Every other principal is `403 permission_missing`.
  - A customer service publishes only types that start with its own slug (`x-…`). No product slug may start with `x-`.
  - Customer services have an optional `serviceAccount` relationship, the account that delivers their events, and their
    events reach webhook subscriptions.

  `platform-sdk`: `events.publish(event, { idempotencyKey? })` sends the key (default: `event.id`) instead of the id and
  returns `{ status, id }` with the id the platform assigned. `CustomerService` has `serviceAccountId`, and the create
  and update inputs take it.

  `events-server`: `platformEventTarget` sends the outbox message id as `Idempotency-Key`.

  `testing`: the fake platform behaves like the platform, and `ReceivedPlatformEvent` has `idempotencyKey`.

  Services that consume `platform-sdk` or `events-server` as released packages (`fundus-mcp-gateway`) have to upgrade
  with the platform: earlier versions send an `id` and no `Idempotency-Key`, which this platform refuses (`400`).

- 4296ecd: The registry reads a product's manifest only at `<origin>/.well-known/fundus-manifest`; the earlier
  `<origin>/fundus-manifest.json` is no longer asked. A manifest with a member of the earlier format, such as
  `eventPrefix` or `apiRoutes`, makes the product `incompatible`, and event prefixes are no longer claimed.
  `GET /organization/products` no longer returns `module`, `navigation`, `commands` and `slotFills`: the host loads the
  module configuration from `GET /modules`.
- 8217e41: Operators delete a tenant in two steps (FUN-173). `PATCH /tenants/{id}` with `status: deletion_due` marks it: the
  tenant is shut like a suspended one, nothing is deleted, and `status: suspended` cancels. No sooner than 30 days later,
  `status: being_deleted` starts the final deletion, which cannot be cancelled. The platform emits
  `platform.tenant.purge_due`, and only once every entry of `platform.products` has confirmed with `POST
  /deletion-confirmations` that it deleted its data, the platform deletes the SpiceDB relationships, the data keys and
  every row of the tenant. There is no way around a missing confirmation; `unconfirmedServices` of the tenant shows
  which ones are missing.

  The tenant status has the two new values `deletion_due` and `being_deleted`, and the tenant resource the attributes
  `markedForDeletionAt`, `finalDeletionAllowedAt` and `unconfirmedServices`. The new setting
  `platform.durations.tenantDeletionPoll` (1 minute) is how often the platform looks for tenants it can delete. The
  database gets a migration.

  Before a tenant can be deleted, every product needs a credential (`secret` or `jwks`) and an internal subscription to
  `platform.tenant.purge_due`.

### Patch Changes

- 910cba7: The migrations from `0026` on were dated before `0025`, so a database that already ran `0025` skipped them. They are
  dated in order again, and `0026` and `0027` may run twice.
- Updated dependencies [15ca47c]
- Updated dependencies [cb1fdad]
- Updated dependencies [d4d03ec]
- Updated dependencies [5a4c903]
- Updated dependencies [c10adf6]
- Updated dependencies [c93043a]
  - @fundusstack/authz@0.5.0
  - @fundusstack/core@0.5.0
  - @fundusstack/events-server@0.5.0
  - @fundusstack/manifest@0.6.0
  - @fundusstack/server@0.10.0
  - @fundusstack/secrets@0.5.2
  - @fundusstack/config@0.3.1

## 0.9.1

### Patch Changes

- Updated dependencies [06dcac1]
- Updated dependencies [b55722d]
- Updated dependencies [f970adb]
  - @fundusstack/authz@0.4.0
  - @fundusstack/config@0.3.0
  - @fundusstack/core@0.4.0
  - @fundusstack/server@0.9.1
  - @fundusstack/events-server@0.4.2
  - @fundusstack/manifest@0.5.1
  - @fundusstack/secrets@0.5.1

## 0.9.0

### Minor Changes

- 11d7d84: The gateway exchanges the session cookie or the service account's access token for a platform JWT on the operations of
  `service-platform` that are not part of its authorisation server, and forwards neither the cookie nor the token there
  (policy § 9.5 (2)). Operations that need the session itself (the sessions of a user, the event stream), the authorisation
  server and the operations for operators get the request unchanged; the OpenAPI document marks the first with
  `x-fundus-credential: forwarded`. The gateway checks the `Origin` of writes with a session cookie itself.

  The JWTs are cached in Valkey for less than the 60 seconds they are valid, and revoking a session or token deletes them,
  so it is refused with the next request. Set the new `gateway.valkey.url` to the platform's Valkey (the compose setup
  does); without it the gateway asks the platform on every request.

  Set `platform.http.behindGateway: true` when the gateway is the only way to reach the platform (the compose setup does).
  It is off by default: the platform then exchanges nothing and the gateway forwards the credential as before. The gateway
  now also removes `X-Fundus-Lookup` from the requests of clients.

- c447f54: Module files are served at `/_modules/<slug>/<path>` from the address of the module in the configuration of the
  installation (`module.url`), for every module of the installation in the tenant's module list, until the module
  proxy of the gateway takes this over. The version in the path, the version check of the manifest and the check of
  `<slug>.use` are gone: every user of the tenant loads every module's configuration, whose `isEnabled` decides.
  Customer modules are served only by the module proxy.
- 6bba77e: The first start creates the tenant of a self-hosted installation from a new section `platform.setup`.

  - `platform.setup` (`address`, `organisation`, `ownerEmail`): the first start creates the one tenant with its built-in roles and invites its owner by mail, enables every installed product for it, and needs no operator and no API call. Migration 0027 marks that tenant (`tenancy_tenant.from_setup`); later starts change only this one.
  - `address` is applied at every start. A new address ends the tenant's sessions (reason `tenant_address_changed`), service account access tokens and OAuth grants; `platform.tenant.updated` reports `changed: ["host"]`. `organisation` and `ownerEmail` are ignored after the first start.
  - New server command in the image: `node .output/commands/index.mjs send-owner-invitation` sends the owner invitation again.
  - The Helm chart takes `config.platform.setup` and serves its address on the Ingress; the evaluation install and the Compose setup use it instead of an operator.

### Patch Changes

- 9e49067: The image `fundus-platform` runs on Node.js 24.24.0 on Alpine 3.25, which fixes the HIGH findings in BusyBox and OpenSSL of the previous base image.
- Updated dependencies [928a411]
- Updated dependencies [e1b9ff6]
  - @fundusstack/events-server@0.4.1
  - @fundusstack/server@0.9.0

## 0.8.0

No changes in this release.

## 0.7.0

### Minor Changes

- a3ce32a: Register and manage customer services in `service-platform`. A user with `platform.manage_services` registers a service
  with a slug that starts with `x-` and is unique in the organisation, its `https` URL and the PEM of the certificate
  authority of its server certificate: `GET`/`POST /organization/customer-services` and
  `GET`/`PATCH`/`DELETE /organization/customer-services/{id}` (table `registry_customer_service` with row-level security;
  registration, change and removal are `platform.customer_service.created`, `.updated` and `.deleted`). A slug taken in the
  organisation is `409` `customer_service_slug_taken`, which `core` adds to its error codes. `service-gateway` looks up the
  services of a tenant with `X-Fundus-Lookup: customer-services`. The platform SDK gets `customerServices` and the hooks
  `useCustomerServices` and `useCustomerService`.
- 9b318f9: In-app notifications. An event of a product whose manifest declares its type in `notifications`, with an `audience`,
  notifies every user of that audience: `service-platform` keeps one notification per user with the manifest's `title`
  and `body` in English and German, and announces it on the realtime channel as `platform.notification.created`.

  A signed-in user lists their own with `GET /auth/notifications` (in their language, `filter[read]`), reads one with
  `GET /auth/notifications/{id}` and marks it read or unread with `PATCH`. No operation creates one. Notifications of a
  deleted user are removed, and all are deleted after `platform.durations.notificationRetention` (90 days). The generated
  OpenAPI types of `@fundusstack/platform-sdk` include the three operations.

- e0b4d86: Internal webhook subscribers are configuration of the installation, and one implementation delivers all webhooks.

  - New section `platform.internalSubscribers` (`name`, `url`, `eventTypes`, `secret`): any service of the installation, a product or not (the MCP gateway, `service-operator`), receives the events of every tenant by event type alone. `platform.products[].webhooks` is gone and fails the start with a message. The Helm chart has the values `internalSubscribers` (by name, with `secretRef`) instead of `products.<slug>.webhooks`.
  - A delivery to an internal subscriber no longer depends on enablement: the platform events `platform.product.*` and the events of products that are not enabled for a tenant reach every subscriber whose types match. Tenant subscriptions still get no events of a product that is not enabled for their tenant.
  - One table `webhooks_delivery` is the delivery log of tenant subscriptions and internal subscribers (`subscription_id` or `subscriber`, migration 0024 moves the rows of `webhooks_product_delivery` and drops it), one claim, one record and one worker (`startWebhookDeliveryWorker`). Every claim has a token, so a replica whose lease ran out records nothing, also for tenant subscriptions. The delivery operations of tenants list deliveries to subscriptions only.
  - `@fundusstack/events-server` no longer exports `webhookEventTarget` and `WebhookTargetInput`: only the platform delivers webhooks.

- f1aff68: **Breaking:** log entries follow policy 10 Observability: fixed messages, the required fields and no error text.

  - `createLogger` requires `service: { name, version }`, writes them as `service.name` and `service.version` (the
    field `service` is gone) and writes every level to stdout. A caught error goes into the field `error`; of it only
    `name`, `code`, the stack trace without the message and the same of its causes are written.
  - `@fundusstack/server`: request log entries carry `spanId` and, once the caller is known, `sub`, `tenantId` and `act`
    (`RequestFields.identifyCaller`; `createProductAuthenticationMiddleware` calls it). A server error is logged once, as
    `request failed`; a refused JWT is not logged. `handOverErrors` marks every error handled, so h3 no longer prints
    unexpected errors with their message. `PlatformJwtVerification` of status `unavailable` carries the caught error in
    `cause` instead of `reason`.
  - `@fundusstack/events-server`: `startPollingWorker` takes `name` instead of `failureMessage` and logs
    `background round failed` with the field `worker`. The failure of an outbox message's last attempt is an `error`
    (`OutboxHandling.maxAttempts`).
  - Operators: `msg` values changed (`start step done` and `start step failed; retrying` with the field `step`), error
    texts (`reason`, `cause`) are now the field `error`, refused client assertions, refused JWTs and accepted invitations
    are not logged, and a dead internal webhook delivery is an `error`.

- e1d70d0: Register modules per tenant in `service-platform` and return them in one ordered list. A user with
  `platform.manage_modules` registers a customer module with a name, a description, an `https` URL and a slug that starts
  with `x-` and is unique in the organisation: `GET`/`POST /organization/customer-modules` and
  `GET`/`PATCH`/`DELETE /organization/customer-modules/{id}` (table `registry_customer_module` with row-level security;
  registration, change and removal are `platform.customer_module.created`, `.updated` and `.deleted`). A slug taken in the
  organisation is `409` `customer_module_slug_taken`, which `core` adds to its error codes together with
  `local_module_slug_taken`. `GET /organization/modules` returns all modules of the organisation in one list: first the
  modules of the installation that are enabled for it, in the order of the configuration, then the active customer modules
  in the order of registration. The address of a product's module is now `platform.products[].module.url` in the
  configuration of the installation, not the service manifest. A user with `platform.develop_modules` keeps local modules
  (a slug and a `localhost` or `127.0.0.1` address with a port) that only they see: `GET`/`POST /auth/local-modules` and
  `PATCH`/`DELETE /auth/local-modules/{id}`. `service-gateway` looks up the module addresses and the active local modules
  of the calling user with `X-Fundus-Lookup: modules`. The platform SDK gets `customerModules`, `localModules` and
  `modules` and the hooks `useCustomerModules`, `useCustomerModule`, `useLocalModules` and `useModules`.
- cca5348: **Breaking:** every operation of the platform API declares one valid
  `x-fundus-permission`, and a missing permission is `403` `permission_missing`.

  - The five operations that were open to every `member` need
    `platform.view_directory`, which the built-in role `member` holds:
    `GET /organization`, `/organization/products`, `/organization/products/{id}`,
    `/organization/permissions` and `/organization/permissions/{id}`.
  - A request whose principal lacks the permission of an operation on the
    organization or a collection is answered with `403` instead of `404` or an
    empty list. A resource that does not exist, or one of another tenant, is
    still `404`.
  - A user's own authenticator apps moved from `/organization/users/{id}/mfa…`
    to `/auth/mfa-factors…` (list, create, delete, verify and the recovery
    codes), without a user ID and with the session cookie only. The admin's
    `GET /organization/users/{id}/mfa` and `POST …/{mfaId}/reset` stay, need
    `platform.manage_users` and also accept only the session cookie.
  - `pnpm openapi:export` fails on any other value of `x-fundus-permission`.

- 8d201c2: Check the permission `operator` in SpiceDB and erase the credentials of removed operators.

  - `@fundusstack/authz`: `composeSchema` adds the definitions `operator` and `installation`. An `operator` is a `member` of the one object `installation:installation`, which gives it the permission `operator`.
  - The nine operations with `x-fundus-permission: operator` (`/tenants`, `/tenants/{id}`, the products of a tenant, `resend-owner-invitation`, `reset-owner-access`) now check that permission for the operator of the session and answer `403` (`permission_missing`) without it. Their documentation lists `403`; the check no longer depends on the kind of credential.
  - At every start the platform brings SpiceDB in line with `platform.operators`, under an advisory lock so replicas that start together do it one after the other: it writes the relationship of every configured address that is new and deletes the others, through the outbox of the operator partition. `/health/ready` means that it is applied. The id of an operator is derived from its address, so SpiceDB holds no address.
  - An address that was removed from `platform.operators` loses its sessions (`platform.session.revoked` with the reason `operator_removed`), its authenticator apps and its recovery codes at the next start. When the address is added again, the operator enrols a new app.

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

- fc8d3eb: Add `service-gateway`, the single entry point of an installation, and move the proxy to the products out of `service-platform`. The gateway forwards `/api/<slug>/…` of a product, `/api/platform/…`, `/.well-known/…` and everything else, streamed in both directions, with the image `fundus-gateway`, `/health/live`, `/health/ready` and `/version`. For a call to a product it asks `service-platform` for an admission (tenant, credential, enabled product, rate limits, product JWT) with the header `X-Fundus-Admission: 1`; `service-platform` no longer forwards anything and checks neither `<slug>.use` nor the permission of a route rule: the product does. The `compose` setup puts the gateway between the proxy and the platform replicas.
- 8ac8d3b: **Breaking:** every service of the installation is a service account of its own, and the token endpoint accepts
  `urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693).

  - `client_credentials` gives a service a JWT for itself with `sub` and `client_id` the slug of the service, not
    `product:<slug>`. `ProductPrincipal`, `ProductCredential` and the subject `product:<slug>` are gone; the service is
    the SpiceDB subject `service_account:<slug>`, a member of every tenant that has its product enabled.
  - A new parameter `audience` (default `platform`) names the receiver of `client_credentials`: the platform or another
    service that the tenant has enabled. A product that is not enabled still gets a JWT for the platform, so that it can
    delete its data.
  - `token-exchange` takes the JWT a service received (`aud` is that service) as `subject_token` and returns a JWT of
    another service or of the platform. It keeps `sub` and `tenantId`, names the calling service in `act` and
    `client_id`, and is valid 60 seconds. A `subject_token` issued to another service, an expired one, an unknown
    receiver and an application are refused.
  - `platform.products[]` takes `jwks`, the public keys of the service for `private_key_jwt`, next to `secret`.
  - `grant_types_supported` lists `urn:ietf:params:oauth:grant-type:token-exchange`.
  - `@fundusstack/testing`: the fake platform issues `sub: <slug>` instead of `product:<slug>`.

- b6efda1: Complete the tenant states and the operator endpoints of the platform.

  - A new tenant is `setting_up` (`TenantsAttributes.status` has a new value) until its
    relationships are written; the platform then emits `platform.tenant.ready` and the tenant
    becomes `active`. Suspending a `setting_up` tenant is `409`.
  - Suspending a tenant ends its sessions, tokens and OAuth authorisations
    (`platform.session.revoked` and `platform.token.revoked` with the reason `tenant_suspended`).
    Webhook deliveries of a tenant that is not active wait until it is active again.
  - New operator operations: `GET /tenants/{tenantId}/products`, `GET` and `PATCH`
    `/tenants/{tenantId}/products/{id}` (enable or disable a product, with `If-Match`) and
    `POST /tenants/{id}/resend-owner-invitation`. New events: `platform.tenant.ready`,
    `platform.tenant.owner_invitation_resent`, `platform.product.disabled`.
  - `syncEnabledProducts` writes SpiceDB only through the outbox under a per-tenant lock and
    deletes the relationships of a product that has no row, so a disabled product stays disabled.

### Patch Changes

- 6451ca1: Deny the permissions on a product's own resources while the product is not enabled for the tenant.

  - `POST /authz/evaluations` answers `false` for every check on a resource type `<namespace>/…` of a product that is not enabled for the tenant, and `GET /authz/resources` lists none, also when another service asks. Until now only the tenant-wide permissions of the product were denied, unless the product's schema fragment passed through one of them.
  - The relationships are kept: enabling the product again restores the earlier answers.
  - `@fundusstack/platform-sdk`: the descriptions of the two operations say so.

- Updated dependencies [a3ce32a]
- Updated dependencies [e0b4d86]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [8d201c2]
- Updated dependencies [bef1074]
- Updated dependencies [85893e3]
- Updated dependencies [1ae137e]
- Updated dependencies [907cf12]
- Updated dependencies [849f115]
- Updated dependencies [349f597]
- Updated dependencies [2e4763c]
- Updated dependencies [6138bcb]
- Updated dependencies [08d1fc5]
- Updated dependencies [228a1db]
- Updated dependencies [c0d1198]
- Updated dependencies [94a696b]
- Updated dependencies [fcb6c67]
  - @fundusstack/core@0.3.0
  - @fundusstack/events-server@0.4.0
  - @fundusstack/authz@0.3.0
  - @fundusstack/config@0.2.0
  - @fundusstack/manifest@0.5.0
  - @fundusstack/secrets@0.5.0
  - @fundusstack/server@0.8.0

## 0.5.0

### Minor Changes

- f668fa6: **Breaking:** the authorisation API and the acceptance of invitations speak
  JSON:API (`application/vnd.api+json`), errors included.

  - `POST /authz/evaluations` reads and returns one `evaluations` resource, with
    `attributes.checks` and `attributes.results`.
  - `PATCH /authz/relationships` is now `POST /authz/relationship-updates`
    (`createRelationshipUpdate`): one `relationship-updates` resource with
    `attributes.updates`, answered `201` with `Fundus-ZedToken`.
  - `GET /authz/relationships` and `GET /authz/resources` answer resources with
    the full cursor pagination profile; `page[size]` defaults to 50 and is at
    most 200.
  - `POST /auth/invitations/accept` reads an `invitation-acceptances` document
    and accepts `Idempotency-Key`; a retry with the same key is `409`.

  The methods of `@funduslabs/platform-sdk` keep their signatures; `pageSize` of
  `authz.listResources` and `authz.listRelationships` is at most 200. The fake
  platform of `@funduslabs/testing` serves the same API.

- a94faa9: **Breaking:** stored secrets are envelope encrypted with a data key per
  tenant. `platform.mfa.encryptionKeys`, `platform.webhooks.encryptionKeys` and
  `platform.signingKeys.encryptionKeys` are replaced by `platform.keyManagement`
  (a master key file, or OpenBao or HashiCorp Vault transit); the chart's Secret
  holds `master-key` instead of the three keys, and the compose setup
  `PLATFORM_MASTER_KEY`. Secrets written before are not read: recreate the
  database.
- 6396f65: **Breaking:** the session cookies are named `__Host-fundus_session` and
  `__Host-fundus_operator_session`, and the operator cookie is `SameSite=Lax`
  like the user cookie. Cookies under the old names are not read: users and
  operators sign in again.
- c20c39f: The platform publishes its OpenAPI document at
  `GET /.well-known/fundus-openapi/v1`, and every operation that implements a
  protocol instead of JSON:API declares it in `x-fundus-protocol`.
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

- 2512fa7: The service manifest is served at `/.well-known/fundus-manifest` and takes the reduced format: `slug`,
  `requiredPlatformVersion`, `name`, `description`, `permissions` with `title` and `description`, `schema`,
  `notifications` with templates and `oauthResources`. A product whose manifest cannot be fetched stays in use
  with the last valid one, and the owner and the admins read why a product is off as `statusReason`.

  Breaking:

  - The contract suite of `@funduslabs/testing` requires the manifest at `/.well-known/fundus-manifest`.
  - In the types of `@funduslabs/manifest`, `id` is now `slug` and a permission's `label` is `title`;
    `manifestVersion`, `version`, `eventPrefix` and `module` are optional.

  The platform still accepts the earlier names, the earlier members and `/fundus-manifest.json`.

### Patch Changes

- 37572e9: The host app is renamed from `module-platform` to `app-platform` and has its own
  image, which serves its build as static files. The image `fundus-platform` still
  serves the host page; the variable naming its directory is now
  `FUNDUS_APP_PLATFORM_DIR` (before `FUNDUS_MODULE_PLATFORM_DIR`).
- 593e629: The purge of expired sessions and sign-ins deletes them for all tenants in one transaction instead of one per tenant, so it takes no longer with more tenants. New row-level security policies on `identity_session` and `identity_sign_in` let it read and delete them.
- Updated dependencies [f668fa6]
- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/events-server@0.3.0
  - @funduslabs/core@0.2.0
  - @funduslabs/manifest@0.4.0
  - @funduslabs/secrets@0.4.0
  - @funduslabs/server@0.7.1
  - @funduslabs/authz@0.2.1
  - @funduslabs/config@0.1.2

## 0.4.0

### Minor Changes

- f53eebc: **Breaking.** The platform no longer accepts `client_secret` in the request body. The generated types drop
  `client_secret` from the token and revocation requests and add `client_assertion_type` and `client_assertion`.
  Applications register `client_secret_basic` or `private_key_jwt` (with `jwks` or `jwks_uri`) instead of
  `client_secret_post`.
- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

- 5128b5d: **Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

  - The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
  - A product credential is valid 60 seconds instead of 300.
  - `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
  - The application of an OAuth access token is `client_id` and no longer `act`.
  - `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.

- 6b5a0f0: Writes with a session cookie are refused with `403` `forbidden` unless their `Origin` header names the requested host, over HTTPS, or over HTTP on a loopback name. Clients that send a session cookie from outside a browser must send `Origin`. `pnpm dev` of the host names the platform's origin on its proxied writes.

### Patch Changes

- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/authz@0.2.0
  - @funduslabs/manifest@0.3.1
  - @funduslabs/server@0.7.0
  - @funduslabs/events-server@0.2.4

## 0.3.0

### Minor Changes

- abf8a66: Organizations no longer manage their own licenses: only operators give, change and end them (`/tenants/{id}/licenses`). `POST /organization/licenses` and `PATCH /organization/licenses/{id}` are gone, and so is the permission `platform.manage_licenses`; a migration removes it from every role, and the platform deletes its SpiceDB relationships before it writes the new schema. License events go to the holders of `platform.manage_organization`. The platform SDK's OpenAPI types lose the two operations. In the console, "Products and licenses" is read-only and shown to those who manage the organization: no acquiring, plan changes, cancelling or renewing.
- ac6d715: New optional `licensing.salesEmail` in `fundus.config.yaml`: where organizations ask for a license. `GET /organization/products` returns it as `meta.salesEmail` when set.
- f92a536: `GET /organization/products` gives each product the caller may use the `commands` of its manifest whose permission the caller holds, with paths below `/<slug>`, in the same SpiceDB bulk check as navigation and slot fills (new OpenAPI component `ProductCommand`).
- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

### Patch Changes

- Updated dependencies [859bd0d]
- Updated dependencies [29e4a1d]
  - @funduslabs/manifest@0.3.0
  - @funduslabs/server@0.6.0
  - @funduslabs/events-server@0.2.3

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
