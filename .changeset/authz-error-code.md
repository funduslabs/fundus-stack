---
"@fundusstack/authz": minor
---

`ISpiceDbError` has a `code` when SpiceDB says why it refused a call, e.g. `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`. It holds no ids, so it may be logged, and `describeError` includes it.
