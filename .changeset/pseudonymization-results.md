---
"@fundusstack/pseudonymization": minor
---

Breaking: `createPseudonymizer`, `createSqlPseudonymKeys`, `createSqlErasureJournal`, `pseudonymMigrationSql`,
`pseudonymTenantKeyMigrationSql`, `erasureJournalMigrationSql` and `pseudonymousActor` return an `IResult`, and every
method of `Pseudonymizer`, `PseudonymKeys` (except `versionsOf`) and `ErasureJournal` returns a `Promise` of one
instead of rejecting with a `FundusError`. An own `PseudonymKeys` or `ErasureJournal`, and the `lookupOf` given to
`ErasureJournal.contains`, must return results too. A failed result, not a thrown error, now means: roll the tenant
transaction back.
