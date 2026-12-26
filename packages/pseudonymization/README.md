# @fundusstack/pseudonymization

Pseudonyms for people in the records and events of a Fundus product.
Usage by people is recorded under a random pseudonym; who is behind it is
only visible after a four-eyes approval, and deleting a user makes their
usage unlinkable. A works council can agree to that (German Works
Constitution Act §87(1) No. 6).

The product keeps the mapping in its own database; this package gives it
the tables, the scheme and every operation on them, so products do not
build it.

Every function and every method that can fail returns an `IResult` of
`@fundusstack/platform-sdk/core` (a `Promise` of one when it is asynchronous) and never
throws. A `IPseudonymKeys` or `IErasureJournal` of the product's own returns
results too, except `versionsOf`.

| Export                           | Purpose                                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createPseudonymizer`            | `assign`, `reidentify`, `forget`, `keyVersions`, `startKeyRotation`, `rotateKeys`, `replayErasureJournal`, `purgeTenant`, `finishTenantPurge`              |
| `createSqlPseudonymKeys`         | The `IPseudonymKeys` in the product database: a key per tenant, generated on first use, encrypted with the tenant's data key; `importKey`, `reEncryptKeys` |
| `pseudonymMigrationSql`          | SQL of the mapping, key versions and used approvals tables, with forced row-level security                                                                 |
| `pseudonymTenantKeyMigrationSql` | SQL of the table of the encrypted tenant keys, with forced row-level security                                                                              |
| `erasureJournalMigrationSql`     | SQL of the erasure journal, for a database outside the product database's backups                                                                          |
| `createSqlErasureJournal`        | The `IErasureJournal` in that database                                                                                                                     |
| `createPseudonym`                | A new random `psn_…` (26 lowercase Crockford base32 characters, 130 bits)                                                                                  |
| `isPseudonym`                    | Whether a value has the form of a pseudonym                                                                                                                |
| `pseudonymousActor`              | `{ type: "user", id: "psn_…" }` for a pseudonymised event; refuses a user id                                                                               |
| `reidentificationSubjectType`    | `"pseudonym"`: the `subject.type` of a re-identification approval request                                                                                  |
| Types                            | `IPseudonymizer`, `IPseudonymSql`, `IPseudonymKeys`, `ISqlPseudonymKeys`, `IErasureJournal`, inputs and results                                            |

## Scheme

- **Pseudonym.** Random, not derived from the user id and not
  time-sortable; one per user, tenant and product, stable while the
  mapping row exists.
- **Mapping row** `(tenant_id, pseudonym, subject, lookup, key_version, created_at)`:
  `subject` is the user id under AES-256-GCM, `v1.<nonce>.<ciphertext and tag>`,
  with a row key derived (HKDF-SHA-256) from the tenant key version and the
  pseudonym, and tenant, pseudonym and key version as associated data.
  `lookup` is a blind index (HMAC-SHA-256 under a lookup key derived from
  the tenant key), unique per tenant. It is no identifier anywhere else;
  only the erasure journal keeps a copy of an erased subject's `lookup`.
- **Subject lock.** Assignment, erasure and the rotation job take a
  transaction-scoped advisory lock derived from the subject's `lookup`
  under the current key version, after reading the active key versions
  `FOR SHARE`. None of them interleave for one subject.

## Setting up

```ts
import { createDataKeys, createKeyManagement } from "@fundusstack/secrets";
import {
  createPseudonymizer,
  createSqlErasureJournal,
  createSqlPseudonymKeys,
} from "@fundusstack/pseudonymization";

const tables = { schema: "mcp_gateway", prefix: "audit_pseudonym" };
// The data keys the service encrypts its other secrets of a tenant with.
const keyManagement = createKeyManagement(config.keyManagement);
if (!keyManagement.isOk) return keyManagement;
const dataKeys = createDataKeys({
  keyManagement: keyManagement.value,
  store: dataKeyStore, // a DataKeyStore over a table of the service's own schema
  cacheTtlMs: 60_000,
});

const keys = createSqlPseudonymKeys({ tables, dataKeys });
if (!keys.isOk) return keys;
const journal = createSqlErasureJournal({
  tables: { schema: "mcp_gateway_journal" },
  inTenantTransaction: (tenantId, work) => withJournalTenantTransaction(tenantId, work),
});
if (!journal.isOk) return journal;
const created = createPseudonymizer({
  tables,
  keys: keys.value,
  journal: journal.value,
  slug: "mcp-gateway",
});
if (!created.isOk) return created;
const pseudonymizer = created.value;
```

- **Tables.** Put `pseudonymMigrationSql({ schema, prefix, applicationRole })`
  and `pseudonymTenantKeyMigrationSql` with the same values into custom
  migrations of the product database (`drizzle-kit generate --custom`), and
  `erasureJournalMigrationSql` into one of the journal's database.
- **The journal lives outside the product database's backups** (its own
  database, given by reference in the product configuration), kept as long
  as the longest backup retention plus a margin (`prune`).
- **`sql`** is the product's tenant transaction: READ COMMITTED (the
  default), `app.tenant_id` set to the tenant, adapted to `IPseudonymSql`,
  e.g. for postgres.js `{ query: (text, parameters) => transaction.unsafe(text, [...parameters]) }`.
  Every call checks that `app.tenant_id` is the call's tenant. A failed
  result means: roll the transaction back.
- **One subject per transaction.** `assign`, `forget` and `reidentify` hold
  the subject lock until commit; two transactions that each lock two
  subjects in opposite order deadlock. Assign once per request.

## Tenant keys

- **One key per tenant and version**, 32 random bytes that
  `createSqlPseudonymKeys` generates when the tenant is first used and on
  every rotation. No configuration names a tenant or a key.
- **Envelope encrypted.** `<prefix>_tenant_key` holds each key encrypted with
  the data key of the tenant (`@fundusstack/secrets`), bound to the tenant and
  the version; the master key of the key management protects the data keys. A
  key is written in the product's transaction, together with what it protects,
  and backed up and restored with it.
- **Connections.** `dataKeys.keyRingOf` is called inside the product's
  transaction, so the `IDataKeyStore` needs a connection of its own: with the
  same pool, busy transactions can wait for each other.
- **A missing key is never replaced** for a tenant that has mappings: the call
  fails with `pseudonym_key_missing`, because a new key would not fit them.
  Losing the keys or the data keys makes every pseudonym of the tenant
  unlinkable.
- **Data key rotation.** After `dataKeys.rotate(tenantId)`, once the new data
  key is active (twice `cacheTtlMs`), run
  `keys.reEncryptKeys({ sql, tenantId })`; the keys and pseudonyms stay.

## Recording usage

```ts
const pseudonym = await pseudonymizer.assign({ sql, tenantId, userId: jwt.sub });
if (!pseudonym.isOk) return pseudonym; // roll the transaction back
const actor = pseudonymousActor(pseudonym.value);
if (!actor.isOk) return actor;
await auditRecords.insert(sql, { tenantId, pseudonym: pseudonym.value, tool, outcome });
await outbox.emitEvent(transaction, { type: "mcp-gateway.tool.called", actor: actor.value, data });
```

Store the pseudonym, never the user id, in records of pseudonymised usage.
In a pseudonymised event, `data` carries no user id, email address, name or
id of an object that resolves to the person, `audience` has no `user` entry
for them, and the event has no `act`. Request and trace ids of their
requests stay out of the event; logs name the pseudonym.
`pseudonym_subject_erased` (403): the user was deleted; refuse the request.

## Re-identification

The product creates the approval request with `@fundusstack/approvals`:
subject `{ type: reidentificationSubjectType, id: pseudonym }`, policy
`separation: "four_eyes"`, a reason, and the requester holding the
product's re-identification permission; someone else with the approval
permission approves. Requester and counted approvers must be people
(`user` actors, not pseudonyms); service accounts never count. An
approval is usable once, for 24 hours after it was approved
(`approvalMaxAgeMs`). Then, as the requester:

```ts
const approval = await approvals.find(sql, { tenantId, id }); // the product's table, tenant-filtered
const reidentified = await pseudonymizer.reidentify({
  sql,
  tenantId,
  pseudonym,
  approval,
  requester: actor,
});
if (!reidentified.isOk) return reidentified; // roll the transaction back
const { userId, event } = reidentified.value;
await outbox.add(sql, event);
return { userId }; // shown to the requester once; never logged or stored
```

| Code                            | Status | When                                                                                                                                                                                                                                                   |
| ------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `reidentification_not_approved` | 409    | Another tenant or pseudonym, not `approved`, not `four_eyes`, too few approvals by people other than the requester, the caller is not the requester or no person, or the approval is older than `approvalMaxAgeMs` or from before `approvalsValidFrom` |
| `approval_already_used`         | 409    | The approval was used before: each approval re-identifies once                                                                                                                                                                                         |
| `pseudonym_not_found`           | 404    | No mapping row, or the erasure journal lists the subject; the approval stays unused                                                                                                                                                                    |

The event `<slug>.pseudonym.reidentified` has the requester as
`actor` and only `{ approvalId }` as `data`: neither the pseudonym nor the
reason, so it cannot pair a person with a pseudonym.

## Erasure and tenant purge

```ts
// Each call returns a result; the transaction rolls back when it failed and the event is retried.
// On platform.user.deleted (signature verified, tenant from the event):
await pseudonymizer.forget({ sql, tenantId: event.tenantId, userId: event.data.userId });

// On platform.tenant.purge_due, and on platform.product.purge_due for this product:
await inTenantTransaction(tenantId, (sql) => pseudonymizer.purgeTenant({ sql, tenantId })); // committed
await inTenantTransaction(tenantId, (sql) => pseudonymizer.finishTenantPurge({ sql, tenantId }));
await dataKeys.remove(tenantId); // last, once no secret of the tenant is left in this service
// Then confirm the deletion to the platform.
```

Both events mean the same for the pseudonymization: the product deletes
everything it holds of the tenant, for `platform.tenant.purge_due` because the
tenant is deleted, for `platform.product.purge_due` because the product was
disabled for the tenant.

`purgeTenant` marks the tenant purged and deletes its mapping, its used
approvals and its tenant keys in one transaction: from then on its operations
fail with `tenant_purged` (409) and `forget` answers `deleted: false`, even
for a first use that was in flight. `finishTenantPurge`, in a new
transaction, purges the journal last and lifts the mark; it is `bad_request`
without a mark. The whole sequence can be repeated, so a redelivered event or
a crash in between loses nothing. If the product is enabled again later, the
tenant starts with a new key. Backups of the product database still hold the
rows, the encrypted keys and the data keys until they age out.

`forget` journals the subject first, under every stored key version, and then
deletes its mapping row, under the subject lock; it is idempotent and fences
the user from getting a new pseudonym, even one never seen before. Recorded
usage keeps the pseudonym.
A backup taken before still holds the row until it ages out.
`reidentify` also takes the subject lock and checks the journal, so even a
row left by an erasure whose transaction rolled back is not disclosed.

**After a restore**, before serving any request: set
`approvalsValidFrom` to the time of the restore (the record that an approval
was used may not be in the backup, and approved requests cannot be
withdrawn), and call `replayErasureJournal` for every tenant. A restore may
bring back older keys than the journal names; the replay recognises each
subject under the versions the backup holds.

## Rotating a tenant key

1. `startKeyRotation({ sql, tenantId, version: 2 })` generates the new key and
   new rows use it; `rotation_running` (409) while a rotation is not finished.
2. Run `rotateKeys({ sql, tenantId })` in a job, one transaction per call,
   until it returns `done: true`. Pseudonyms do not change.

Old versions stay stored until the tenant purge: restored backups and journal
entries may need them.

## Moving existing keys

A service that held the tenant keys itself, such as the MCP gateway with
`audit.pseudonymKeys`, moves them with `importKey`. Pseudonyms, mapping rows
and journal entries stay as they are.

1. Add the table of `pseudonymTenantKeyMigrationSql` in a migration, and set up
   the data keys and the key management.
2. Before the service serves, for every tenant that has a row in
   `<prefix>_key` or journal entries, import every version up to the current
   one that was held, in that tenant's transaction:
   `keys.importKey({ sql, tenantId, version, key })`. A key that several tenants
   shared is imported once for each. Importing again changes nothing; another
   key for a stored version is `conflict`.
3. A service that cannot list its tenants, and never rotated a key, imports on
   demand instead: wrap `keyOf` so that a version that is not stored is
   imported from the old place.
4. Keep the old keys until no backup from before the move is in retention: a
   restored one holds no stored keys, so import them again. Then delete them
   from the old place.

A tenant with mappings whose key was not imported fails with
`pseudonym_key_missing`; it never gets a new key instead.

## Decisions

- Assignment, erasure and rotation emit no event of their own: they are
  bookkeeping of the mapping; the usage and the platform's `platform.user.deleted`
  are the events. Re-identification emits one.
- One approval re-identifies once (`<prefix>_reidentification`), so an
  approval cannot be replayed.
- The journal is appended before the mapping row is deleted: if the
  product's transaction rolls back afterwards, the user stays fenced and a
  retry of `forget` deletes the row.

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/pseudonymization`, as its consumers do.
