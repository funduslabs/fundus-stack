---
"@fundusstack/pseudonymization": minor
---

Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPseudonymizer`, `IErasureJournal`, …); the arguments of a function are `I<Function>Args` (`PseudonymizerInput` → `ICreatePseudonymizerArgs`, `SqlErasureJournalInput` → `ICreateSqlErasureJournalArgs`, `RotateKeysInput` → `IRotateKeysArgs`, `StartKeyRotationInput` → `IStartKeyRotationArgs`, `ReidentifyInput` → `IReidentifyPseudonymArgs`); what several functions share has a name of its own (`SqlPseudonymKeysInput` → `IPseudonymKeyStore`, `PseudonymMigrationInput` → `IPseudonymMigration`). Results: `Erasure.deleted` is `isDeleted`, `KeyRotationProgress.done` is `isDone`. Constants are in UPPER_SNAKE_CASE, and interface properties are `readonly`.
