# @fundusstack/events-server

## 0.3.0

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

### Patch Changes

- Updated dependencies [f668fa6]
- Updated dependencies [1681358]
- Updated dependencies [008d53c]
- Updated dependencies [1681358]
- Updated dependencies [c20c39f]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/platform-sdk@0.6.0
  - @funduslabs/core@0.2.0

## 0.2.4

### Patch Changes

- Updated dependencies [f53eebc]
- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/platform-sdk@0.5.0

## 0.2.3

### Patch Changes

- Updated dependencies [abf8a66]
- Updated dependencies [f92a536]
- Updated dependencies [ac6d715]
- Updated dependencies [29e4a1d]
  - @funduslabs/platform-sdk@0.4.0

## 0.2.2

### Patch Changes

- Updated dependencies [c0b0d2d]
- Updated dependencies [c13e459]
- Updated dependencies [97d2a97]
- Updated dependencies [1c1efb5]
  - @funduslabs/platform-sdk@0.3.0

## 0.2.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [d272382]
- Updated dependencies [3538908]
  - @funduslabs/platform-sdk@0.2.1
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 510c25a: `postWebhook` takes `configuredByOperator: true` for endpoints from `fundus.config.yaml` (such as the platform's deliveries to a product's origin), which may resolve to private addresses. Every delivery opens its own connection, so no pooled connection skips the address check. The README shows how a product receives and verifies webhooks, idempotent by `webhook-id`.
- ec4be31: Add the transactional outbox, extracted from service-platform, for products on their own table: `defineOutbox` (`emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete` inside the caller's transaction, one message per event target), `createOutboxDispatcher` (lease and `FOR UPDATE SKIP LOCKED`, the lease confirmed before each delivery and outcomes fenced, exponential backoff, `dead` after `maxAttempts`, retention of processed messages, relationship changes of a tenant in queue order with queuing serialised per tenant, `applyQueuedRelationships` reporting whether the caller's messages were applied) and `outboxTableSql`, the table products copy into their migrations. Delivery targets (credentials checked against the message's tenant): `platformEventTarget` (`POST /events` with the product credential of the event's tenant), `platformRelationshipTarget` (`PATCH`/`DELETE /authz/relationships`, the ZedToken handed to `onZedToken`) and `webhookEventTarget` (Standard Webhooks). `isForbiddenAddress` also refuses the local-use translation prefix `64:ff9b:1::/48` (RFC 8215).

### Patch Changes

- Updated dependencies [4613f4f]
  - @funduslabs/platform-sdk@0.2.0

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/events-server`, extracted from service-platform: `dispatchOutboxMessage`, `startPollingWorker`, `exponentialBackoff` and Standard Webhooks (`createWebhookSecret`, `signWebhook`, `verifyWebhookSignature`, `postWebhook`, `isForbiddenAddress`).

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
