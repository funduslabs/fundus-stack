---
"@funduslabs/core": minor
"@funduslabs/events-server": minor
"@funduslabs/platform-sdk": minor
"@funduslabs/module-sdk": minor
"@funduslabs/approvals": minor
"@funduslabs/pseudonymization": minor
"@funduslabs/testing": minor
"@funduslabs/service-platform": minor
"@funduslabs/module-platform": minor
---

Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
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
