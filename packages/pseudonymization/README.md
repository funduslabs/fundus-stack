# @funduslabs/pseudonymization

Pseudonyms for people in the records and events of a Fundus product
([ADR 0013](../../docs/decisions/0013-pseudonymization-and-the-pseudonymous-actor.md)).
Usage by people is recorded under a random pseudonym; who is behind it is
only visible after a four-eyes approval, and deleting a user makes their
usage unlinkable. A works council can agree to that (German Works
Constitution Act §87(1) No. 6).

The product keeps the mapping in its own database; this package gives it
the tables, the scheme and every operation on them, so products do not
build it.

| Export                        | Purpose                                                                                                                                       |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `createPseudonymizer`         | `assign`, `reidentify`, `forget`, `keyVersions`, `startKeyRotation`, `rotateKeys`, `replayErasureJournal`, `purgeTenant`, `finishTenantPurge` |
| `pseudonymMigrationSql`       | SQL of the mapping, key versions and used approvals tables, with forced row-level security                                                    |
| `erasureJournalMigrationSql`  | SQL of the erasure journal, for a database outside the product database's backups                                                             |
| `createSqlErasureJournal`     | The `ErasureJournal` in that database                                                                                                         |
| `createSecretPseudonymKeys`   | Tenant keys from Vault or Azure Key Vault through a `SecretResolver` of `@funduslabs/secrets`                                                 |
| `createPseudonym`             | A new random `psn_…` (26 lowercase Crockford base32 characters, 130 bits)                                                                     |
| `isPseudonym`                 | Whether a value has the form of a pseudonym                                                                                                   |
| `pseudonymousActor`           | `{ type: "user", id: "psn_…", pseudonymous: true }` for a pseudonymised event; refuses a user id                                              |
| `reidentificationSubjectType` | `"pseudonym"`: the `subject.type` of a re-identification approval request                                                                     |
| Types                         | `Pseudonymizer`, `PseudonymSql`, `PseudonymKeys`, `ErasureJournal`, inputs and results                                                        |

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
import { createSecretResolver } from "@funduslabs/secrets";
import {
  createPseudonymizer,
  createSecretPseudonymKeys,
  createSqlErasureJournal,
} from "@funduslabs/pseudonymization";

const pseudonymizer = createPseudonymizer({
  tables: { schema: "mcp_gateway", prefix: "audit_pseudonym" },
  keys: createSecretPseudonymKeys({
    resolver: createSecretResolver([vaultProvider]),
    // From fundus.config.yaml; the configuration holds references, never keys.
    referenceOf: ({ tenantId, version }) =>
      `vault://secret/mcp-gateway/pseudonym-keys/${tenantId}#v${version}`,
  }),
  journal: createSqlErasureJournal({
    tables: { schema: "mcp_gateway_journal" },
    inTenantTransaction: (tenantId, work) => withJournalTenantTransaction(tenantId, work),
  }),
  eventPrefix: "mcp_gateway",
  source: "fundus-mcp-gateway",
});
```

- **Tables.** Put `pseudonymMigrationSql({ schema, prefix, applicationRole })`
  into a custom migration of the product database (`drizzle-kit generate --custom`)
  and `erasureJournalMigrationSql` into one of the journal's database.
- **The journal lives outside the product database's backups** (its own
  database, given by reference in the product configuration), kept as long
  as the longest backup retention plus a margin (`prune`).
- **Keys.** One key per tenant and version: base64 of 32 random bytes
  (`generateDataKey` of `@funduslabs/secrets`). Version 1 is used when a
  tenant has none recorded (`initialKeyVersion`). Losing a key makes every
  pseudonym of the tenant unlinkable; backing keys up is the key store's job.
- **`sql`** is the product's tenant transaction: READ COMMITTED (the
  default), `app.tenant_id` set to the tenant, adapted to `PseudonymSql`,
  e.g. for postgres.js `{ query: (text, parameters) => transaction.unsafe(text, [...parameters]) }`.
  Every call checks that `app.tenant_id` is the call's tenant. A thrown
  error means: roll the transaction back.
- **One subject per transaction.** `assign`, `forget` and `reidentify` hold
  the subject lock until commit; two transactions that each lock two
  subjects in opposite order deadlock. Assign once per request.

## Recording usage

```ts
const pseudonym = await pseudonymizer.assign({ sql, tenantId, userId: jwt.sub });
await auditRecords.insert(sql, { tenantId, pseudonym, tool, outcome });
await outbox.add(
  sql,
  createEvent({
    type: "mcp_gateway.tool_called",
    source,
    tenantId,
    actor: pseudonymousActor(pseudonym),
    data,
  }),
);
```

Store the pseudonym, never the user id, in records of pseudonymised usage.
In a pseudonymised event, `data` carries no user id, email address, name or
id of an object that resolves to the person, `audience` has no `user` entry
for them, and the event has no `act`. Request and trace ids of their
requests stay out of the event; logs name the pseudonym.
`pseudonym_subject_erased` (403): the user was deleted; refuse the request.

## Re-identification

The product creates the approval request with `@funduslabs/approvals`:
subject `{ type: reidentificationSubjectType, id: pseudonym }`, policy
`separation: "four_eyes"`, a reason, and the requester holding the
product's re-identification permission; someone else with the approval
permission approves. Requester and counted approvers must be people
(`user` actors, not pseudonymous); service accounts never count. An
approval is usable once, for 24 hours after it was approved
(`approvalMaxAgeMs`). Then, as the requester:

```ts
const approval = await approvals.find(sql, { tenantId, id }); // the product's table, tenant-filtered
const { userId, event } = await pseudonymizer.reidentify({
  sql,
  tenantId,
  pseudonym,
  approval,
  requester: actor,
});
await outbox.add(sql, event);
return { userId }; // shown to the requester once; never logged or stored
```

| Code                            | Status | When                                                                                                                                                                                                                                                   |
| ------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `reidentification_not_approved` | 403    | Another tenant or pseudonym, not `approved`, not `four_eyes`, too few approvals by people other than the requester, the caller is not the requester or no person, or the approval is older than `approvalMaxAgeMs` or from before `approvalsValidFrom` |
| `approval_already_used`         | 409    | The approval was used before: each approval re-identifies once                                                                                                                                                                                         |
| `pseudonym_not_found`           | 404    | No mapping row, or the erasure journal lists the subject; the approval stays unused                                                                                                                                                                    |

The event `<event_prefix>.pseudonym_reidentified` has the requester as
`actor` and only `{ approvalId }` as `data`: neither the pseudonym nor the
reason, so it cannot pair a person with a pseudonym.

## Erasure and tenant purge

```ts
// On user.deleted (signature verified, tenant from the event):
await pseudonymizer.forget({ sql, tenantId: event.tenantId, userId: event.data.userId });

// On license.data_purge_due of this product, after checking the current license:
const { keyVersions } = await pseudonymizer.purgeTenant({ sql, tenantId }); // commit this transaction
await destroyKeys(tenantId, keyVersions); // each version the key store holds
await pseudonymizer.finishTenantPurge({ sql, tenantId }); // in a new transaction: purges the journal
```

`purgeTenant` marks the tenant purged in the same transaction: from then
on its operations fail with `tenant_purged` (409) and `forget` answers
`deleted: false`, even for a first use that was in flight. It names every
key version from 1 to the highest the tenant used, since retired versions
may still decrypt backups, and a retry names the same versions, so a crash
before the keys are destroyed loses nothing: run `purgeTenant` again and
continue. `finishTenantPurge` purges the journal last and lifts the mark.

`forget` journals the subject first and then deletes its mapping row, under
the subject lock; it is idempotent and fences the user from getting a new
pseudonym, even one never seen before. Recorded usage keeps the pseudonym.
A backup taken before still holds the row until it ages out.
`reidentify` also takes the subject lock and checks the journal, so even a
row left by an erasure whose transaction rolled back is not disclosed.

**After a restore**, before serving any request: set
`approvalsValidFrom` to the time of the restore (the record that an approval
was used may not be in the backup, and approved requests cannot be
withdrawn), and call `replayErasureJournal` for every tenant.

## Rotating a tenant key

1. Store the new version in the key store (`…#v2`).
2. `startKeyRotation({ sql, tenantId, version: 2 })`: new rows use it;
   `rotation_running` (409) while a rotation is not finished.
3. Run `rotateKeys({ sql, tenantId })` in a job, one transaction per call,
   until it returns `done: true`. Pseudonyms do not change.
4. Keep the old version in the key store until no backup within retention
   and no journal entry (`journal.entries`) needs it; then destroy it.

## Decisions

- Assignment, erasure and rotation emit no event of their own: they are
  bookkeeping of the mapping; the usage and the platform's `user.deleted`
  are the events. Re-identification emits one.
- One approval re-identifies once (`<prefix>_reidentification`), so an
  approval cannot be replayed.
- The journal is appended before the mapping row is deleted: if the
  product's transaction rolls back afterwards, the user stays fenced and a
  retry of `forget` deletes the row.
