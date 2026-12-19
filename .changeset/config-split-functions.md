---
"@fundusstack/config": patch
---

`loadFundusConfig` checks that the YAML document is a mapping with a type guard instead of a type assertion (07 Code style § 7.7 (5)). Behaviour does not change.
