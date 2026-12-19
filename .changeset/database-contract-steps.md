---
"@fundusstack/testing": minor
---

The contract features that read the database directly, `dataIsolation` and `deletion`, are database tests now (policy 06 § 6.6). `defineContractSteps` no longer registers their steps; register them with the new `defineDatabaseContractSteps(options)` in the Cucumber configuration of the service's `test:database`, and list the two features there instead of in the service tests.
