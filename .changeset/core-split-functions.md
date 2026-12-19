---
"@fundusstack/core": patch
---

The logger and `describeError` read their values without type assertions (07 Code style § 7.7 (5)). Behaviour does not change.
