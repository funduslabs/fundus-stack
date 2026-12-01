# 0013: Pseudonymization and the pseudonymous actor

- Status: accepted
- Date: 2026-12-01
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §8, §10, [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §8, §9
- Changes: `Actor` in `@funduslabs/core` (additive, minor version)

## Context

Products that record what people do, such as the MCP gateway logging every
tool call, must do it so that a works council can agree to it. Under the
German Works Constitution Act (§87(1) No. 6) any technical system able to
monitor the behaviour or performance of employees needs co-determination.
The usual agreement is: usage is recorded under a pseudonym, and a person
is re-identified only for a stated reason, after a second person approved
it. GDPR Art. 4(5) and Art. 32 point the same way.

Every product that stores usage of people needs this, so it becomes the
shared module `@funduslabs/pseudonymization` (planned). Before it is built
and before products define their event schemas, three things need deciding:
the scheme, what the event envelope carries, and how erasure and key
rotation work.

Constraints:

- `FundusEvent` leaves the product: the platform forwards it to tenant
  webhooks (for example a SIEM) and Fundus Cloud may keep an audit trail
  (G-0011 §8). Whatever is in `actor` and `data` reaches all of them.
- `Actor.type` is `user | service | service_account | product | operator |
  system` with an `id`. Consumers switch on `type`; a new type would break
  exhaustive switches in every consumer.
- Deleting a user in the platform pseudonymises them there and emits
  `user.deleted`; products must handle it (G-0012 §8).
- Secrets are referenced, never stored in configuration (G-0011 §10); the
  key store is `@funduslabs/secrets` (planned: Vault, Azure Key Vault).

## Decision

### 1. Scheme: a random pseudonym and an encrypted mapping

1. A **subject** is a user of a tenant. Each subject gets a **random
   pseudonym** the first time a product records pseudonymised usage of it:
   `psn_` followed by 26 characters of Crockford base32 from a
   cryptographically secure random source (130 bits). It is not
   `createId`: a time-sortable id would reveal when the person was first
   seen. The pseudonym is not derived from the user id: whoever sees events
   or records cannot compute it, with or without a key; only the mapping
   links it to a person.
2. The product keeps a **mapping** table in its own database, tenant
   scoped with row-level security like every tenant table (G-0011 §7):

   | Column        | Content                                                                                              |
   | ------------- | ---------------------------------------------------------------------------------------------------- |
   | `tenant_id`   | The tenant                                                                                           |
   | `pseudonym`   | `psn_…`, primary key with `tenant_id`                                                                |
   | `subject`     | The user id, encrypted with AES-256-GCM under the tenant key (format below)                          |
   | `lookup`      | HMAC-SHA-256 of the user id under a lookup key derived (HKDF) from the tenant key; unique per tenant |
   | `key_version` | Version of the tenant key that encrypted `subject` and computed `lookup`                             |
   | `created_at`  | When the pseudonym was assigned                                                                      |

   `subject` is `v1.<nonce>.<ciphertext and tag>` (base64url): a fresh
   random 96-bit nonce per encryption, the 128-bit tag, and as AAD the
   length-prefixed fields `fundus-psn-v1`, `tenant_id`, `pseudonym` and
   `key_version`, so a row cannot be moved to another tenant or pseudonym.
   A random nonce stays far below the GCM limit of 2^32 encryptions per
   key: a tenant has at most one row per user, rewritten once per rotation.

   `lookup` is a blind index: it lets the product find the existing
   pseudonym of a user when it records the next tool call, and the row to
   delete on erasure. It never leaves the mapping table, is not an
   identifier anywhere else and is deleted with the row. Assigning a
   pseudonym inserts with a conflict on `(tenant_id, lookup)`, so
   concurrent first uses end with one pseudonym (see section 6 for how
   this holds while keys rotate).

   Holding the tenant key and the mapping table is enough to re-identify
   (decrypt `subject`, or recompute `lookup` for a candidate). So only the
   product's service reads the key and the table; the four-eyes approval
   below is enforced there, and the key never leaves the key store and the
   service process.

3. **Re-identification** is a lookup `pseudonym → subject` and nothing
   else. It runs only after a four-eyes approval (`@funduslabs/approvals`,
   planned): a requester with the product's re-identification permission
   states a reason; a second person with the approval permission, never the
   requester, approves. The result is shown to the requester once and is
   not written into any event, log or audit record. The reason and the
   pseudonym stay in the approval record, which only the product's
   re-identification and approval permissions can read. The
   re-identification emits `<event_prefix>.pseudonym_reidentified` with the
   real requester as `actor` and only the approval id in `data`: neither
   the pseudonym nor the reason (which may name a person), so the event
   cannot pair a person with a pseudonym, not even when the requester is
   the subject. Events of the approval itself follow the same rule.
   Permission names follow the conventions
   (`<namespace>.<verb>_<noun>`); each product declares them in its
   manifest.

### 2. Stability: stable, per tenant and per product

A subject keeps its pseudonym for as long as the mapping row exists, so
"the same person did A and B" stays analysable within one product. Each
product has its own mapping and draws its own random pseudonyms, so the
same person has different pseudonyms in different products and different
tenants. Joining usage across products needs a re-identification in each
of them. There is no platform API for pseudonyms.

Rotating pseudonyms (a new pseudonym per period) is not offered now. It
may become a tenant setting later, as a new mapping generation; it needs no
change to the envelope.

### 3. What is pseudonymised

- **Usage by people** is pseudonymised: in the gateway, tool calls,
  denials and connections. Each product lists in its event catalogue which
  of its event types are pseudonymised.
- **Administrative actions** keep the real actor: approving, blocking,
  granting, the kill switch, re-identification itself. Whoever exercises
  control over others is accountable by name.
- **Non-people** are never pseudonymised: service accounts, products,
  operators, the system.

The product's own records of pseudonymised usage (audit records, usage
tables) store the pseudonym as well, never the user id. In a pseudonymised
event the pseudonym replaces the subject's user id everywhere, not only in
`actor`:

- Each product's event catalogue lists the `data` fields of every
  pseudonymised event type (an allowlist). `data` carries no user id, email
  address or name of the subject, and no id of a resource that resolves to
  the subject elsewhere (a personal connection, an object the subject owns);
  such ids are left out or replaced by the pseudonym.
- `audience` has no `{ kind: "user" }` entry for the subject, and no
  `permission` entry whose resource is the subject or one of the subject's
  own objects (use `tenant`, `team` or a permission on a shared resource).
- Request and trace ids of the subject's requests are not put into the
  event; logs written while handling pseudonymised usage name the pseudonym
  instead of the principal id and are kept no longer than the product's
  log retention.

### 4. Event envelope: the pseudonym in `actor.id` and a marker

`Actor` gains one optional field:

```ts
interface Actor {
  type: "user" | "service" | "service_account" | "product" | "operator" | "system";
  id: string;
  displayName?: string;
  /** `true`: `id` is a pseudonym (`psn_…`), not a user id. */
  pseudonymous?: boolean;
}
```

A pseudonymised event has `actor: { type: "user", id: "psn_…", pseudonymous: true }`
and no `displayName`. The marker always refers to `actor.id`, and only a
`user` actor carries it. When a user works through an OAuth application
(the product JWT has `sub` = the user, `act.sub` = the application,
G-0012 §7), the actor is the user under the pseudonym; the application id
(the platform envelope's `act`) is no person and may stay. Service accounts
are never marked; their owner's id is not put into a pseudonymised event.

Consumers that do not know the field keep working: they see a `user` actor
with an id they cannot resolve. Consumers that know it can show
"pseudonymous user" and must not try to resolve the id as a user.

The change is additive: an optional field consumers may ignore. Contract
changes are major by default (`docs/conventions.md`); this one is released
as a minor version of `@funduslabs/core` because nothing existing changes
meaning. The platform's event intake (`POST /api/platform/v1/events`)
accepts the field, rejects a marked actor that is not a `user` with a
`psn_…` id (`400`), and forwards it unchanged to tenant webhooks. It cannot
check that the pseudonym exists; that stays the product's duty.

### 5. Erasure: delete the mapping row

1. **Signal.** The product subscribes to the platform's `user.deleted` and
   `license.data_purge_due` in `fundus.config.yaml` (G-0011 §8.3). It
   verifies the Standard Webhooks signature with the configured secret and
   `source: fundus-platform`, scopes the work by the event's `tenantId`,
   takes the user from `data.userId`, and acts on `license.data_purge_due`
   only when `data.productId` is its own. Delivery is at least once;
   erasure is idempotent.
2. **Delete.** On `user.deleted` the product deletes the subject's mapping
   row (by `lookup` under every active key version). Recorded usage and
   past events keep the pseudonym and need no rewrite. The product deletes
   again once the longest lifetime of a product JWT has passed, so that a
   request already in flight when the user was deleted cannot leave a
   fresh mapping behind (the platform revokes the user's sessions and
   tokens at once, G-0012 §8).
3. **Backups.** The live link is gone at once. A backup taken before the
   erasure still holds the row, and with the tenant key it can link again
   until it expires; the product's backup retention bounds that and is
   documented with the product. The product keeps an erasure journal (the
   `lookup` values of erased subjects with their key version, no user id,
   no pseudonym) for that retention period; after a restore it replays the
   newest copy of the journal before it serves any request.
4. **Tenant purge.** On `license.data_purge_due` (G-0012 §12) the product
   deletes the whole mapping and journal and destroys the tenant key.

So "permanently unlinkable" holds for the live system at once and for
backups once they age out.

### 6. Keys: one per tenant, through `@funduslabs/secrets`

- Each product has one key per tenant, referenced through
  `@funduslabs/secrets` (Vault, Azure Key Vault); the product configuration
  holds only the reference. The encryption key and the lookup key are
  derived from it with HKDF and distinct labels.
- **Rotation** adds a new key version. The product records the active
  versions per tenant in one row (`current`, and `previous` while a
  rotation runs). Starting a rotation updates that row; assignment and
  erasure read it with `FOR SHARE` in their transaction, so no writer works
  with an outdated view of the versions. Assignment computes `lookup` under
  every active version, reuses a row found under any of them, and else
  inserts under `current`, where the unique `(tenant_id, lookup)` stops a
  second pseudonym. The rotation job re-encrypts `subject` and recomputes
  `lookup` row by row (each row atomically), then clears `previous` and
  retires the old version. Pseudonyms do not change. The journal of
  section 5 is migrated the same way. `@funduslabs/pseudonymization`
  tests mixed-version writers and erasure during a rotation.
- Losing the key makes the mapping unreadable: every pseudonym of the
  tenant becomes unlinkable. Key backup is the key store's job.

## Consequences

- Webhooks, SIEMs and Cloud audit receive pseudonyms for usage and real ids
  for administration. A SIEM correlating a tool call with a person needs the
  product's re-identification, with its approval trail.
- The works council gets a simple story: who did what is only visible after
  two people agreed, every re-identification is an event, and deleting a
  user makes their usage unlinkable, for good once backups age out.
- Each product carries a mapping table and a key reference per tenant;
  `@funduslabs/pseudonymization` provides the table definition, `assign`,
  `reidentify`, `forget` and the rotation job, so products do not build it.
- Products must keep user ids out of `data` and `audience` of
  pseudonymised events. A user cannot get realtime updates about their own
  pseudonymised usage through a `user` audience.
- Losing a tenant key or deleting a mapping row is irreversible by design.

## Alternatives considered

- **Keyed hash (HMAC of the user id with a tenant key):** no mapping to
  store, and erasure by destroying a per-user key. Rejected: anyone with
  the key re-identifies by recomputing pseudonyms for candidate ids,
  without approval, and erasure needs per-user keys anyway.
- **Rotating pseudonyms:** limit profiling over time but break "same
  person" analysis, which the products need (anomalies, quotas). Possible
  later as a tenant setting.
- **One pseudonym per tenant across products (platform API):** allows
  cross-product correlation without approval and adds a platform API every
  product depends on. Rejected.
- **A new `Actor.type` `pseudonym`:** explicit, but a breaking change for
  every consumer switching on `type`, and the actor is still a user.
  Rejected in favour of the additive marker.
- **Crypto-shredding with a key per user:** equivalent to deleting the
  mapping row here, with more keys to manage. Rejected.
