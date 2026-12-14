---
"@funduslabs/core": minor
"@funduslabs/service-platform": minor
"@funduslabs/platform-sdk": minor
"@funduslabs/events-server": minor
"@funduslabs/approvals": minor
"@funduslabs/pseudonymization": patch
"@funduslabs/server": patch
"@funduslabs/authz": patch
"@funduslabs/testing": minor
"@funduslabs/app-platform": patch
---

**Breaking:** every resource id is a UUIDv7 instead of a prefixed id such as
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
