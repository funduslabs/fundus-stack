---
"@fundusstack/pseudonymization": patch
---

The erasure journal, journal replay, assignment, re-identification, key rotation, the approval check and `createPseudonymizer` are split into smaller functions, `lockSubject` takes one argument object, and the type assertion in the journal is gone (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.
