---
"@fundusstack/authz": minor
---

Breaking: every function that calls SpiceDB (`checkPermission`, `checkBulkPermissions`, `lookupResources`,
`lookupSubjects`, `readRelationships`, `writeRelationships`, `deleteRelationships`, `readSchema`, `writeSchema`)
returns a `Promise` of an `IResult` instead of rejecting. Its error is a `SpiceDbError`, which is now a plain value
(`spiceDbStatus`, `detail`, `cause`) instead of an `Error`: `spiceDbStatus` is SpiceDB's HTTP status, or `undefined`
when SpiceDB could not be reached or its answer could not be read. `isSpiceDbInvalidArgument` takes such a value.
