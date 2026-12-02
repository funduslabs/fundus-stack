# 0020: The contract test suite in @funduslabs/testing

- Status: accepted
- Date: 2026-12-02
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §7.4, §8, §12, §13; [G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §3.4, §3.6, §3.8

## Context

A product is ready for a bundle only when it passes the contract tests
(G-0011 §12–13). G-0013 makes them reusable Cucumber features and steps in
`@funduslabs/testing` that every service runs; checks the API cannot show
inspect the database schema or the source from `Then` steps. Most checks
need nothing but the running service, its `/_openapi.json` and its
database. Two do not fit a generic feature: the two-tenant test needs
resources that only the service knows how to create, and "every state
change writes a `FundusEvent`" needs to know which operations change state
and which events they write.

## Decision

1. **Features in the package, options in the service.** The package ships
   one feature per contract in `contract/` (manifest and schema fragment,
   authentication, data isolation, events, webhooks, system, localization,
   module boundaries). A service adds those that apply to its Cucumber
   paths and registers `defineContractSteps` with options that describe it
   (port and hosts, database schema and global tables, outbox table,
   webhook endpoint, message catalogs, modules folder). The operations come
   from the `/_openapi.json` the run saved, never from `src/`.
2. **The two-tenant test is a gate over the service's own probes.** The
   service's isolation features create two tenants and send the requests;
   they end each probe with a package step (`the resource of the other
   organization is not found`, `the response lists nothing of the other
   organization`) that asserts `404` or an empty collection and records
   the operation. `checkContractCoverage`, run after Cucumber like the API
   coverage gate, fails when an operation that addresses a tenant's
   resource by path was never probed. By default these are the operations
   with a path parameter that require credentials; a service may narrow
   them with a predicate (the platform leaves out the permission and
   product catalogues, whose ids every tenant shares).
3. **`x-fundus-events` is required on every operation that changes
   state** (any method but `GET`, `HEAD`, `OPTIONS`); `[]` states that the
   operation changes no state of a tenant. It lists every event the
   operation may write. With the `outbox` option a hook reads, after each
   step, the event types the outbox received while the step ran, and
   credits them only to the operations that step called, whatever their
   status; the gate fails when an operation that declares events answered
   `2xx` (in the outbox checks or in the calls recorded for the API
   coverage gate) but no step that called it saw a declared event. "May
   write" is checked per run, not per call, because some operations write
   an event only in some cases (the token endpoint writes `token.revoked`
   only when it refuses a reused refresh token). That the event is
   written in the transaction of the change is not observable from outside
   and stays with the outbox of `@funduslabs/events-server` and review.
4. **Authentication without credentials is checked on every secured
   operation,** before any resource is read: no credentials, a malformed
   bearer token and a JWT signed by a key the service never trusted (with
   the claims of a valid token when the service offers one) all answer
   `401`. Path parameters are ids no tenant has.
5. **Where a check needs a choice, the stricter one.** Keys of tenant
   tables are composite and start with `tenant_id`; every permissive policy
   of a tenant table reads and writes only through a transaction setting
   (`app.tenant_id` or a worker's own); neither the application role nor a
   role granted to it is a superuser, has `BYPASSRLS` or owns a table;
   credentials count as required only when no `security` alternative is
   empty; foreign keys between tenant tables join
   on it; every table that is not declared global is a tenant table, and a
   declared global table must exist; a refused webhook delivery is `401`.

## Consequences

- A new operation of any service needs its `x-fundus-events`, and one that
  addresses a tenant's resource needs a two-tenant probe, or CI fails.
- The platform declares `[]` on operations that change no tenant state
  (sign-in start, code resend, evaluations, relationship writes, event
  intake, redelivery) and the operator variants of its sign-in events.
- Products run the manifest, webhook and localization features; the
  platform has no manifest, receives no Standard Webhooks and has no
  message catalogs yet, so it runs the others.
- Webhook signing on the sending side stays covered by each service's
  delivery features (the platform verifies every product and tenant
  delivery with `verifyWebhookSignature`); the contract feature checks the
  receiving side.
- OpenTelemetry export is checked where it is configured, by the service's
  own features; the contract checks that every response continues the
  caller's W3C trace context.

## Alternatives considered

- **A fully generic two-tenant feature** that creates resources from the
  OpenAPI request schemas: fragile (valid bodies, ordering, dependent
  resources) and still blind to resources created as a side effect.
- **One hook per operation in the options** that creates a resource of a
  tenant: as much code as the probes, but hidden from the features.
- **Checking every `2xx` call for an event:** wrong for operations that
  write an event only in some cases, and for idempotent repeats.
