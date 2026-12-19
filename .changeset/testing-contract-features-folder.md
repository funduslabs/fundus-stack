---
"@fundusstack/testing": patch
---

The contract features moved from `contract/` to `features/contract/` in the package, the folder that policy 02 § 2.5 allows for a published Cucumber suite. The export `@fundusstack/testing/contract/<feature>.feature` is unchanged, so services that resolve the features through it need no change.
