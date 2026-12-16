---
"@fundusstack/service-platform": patch
---

The migrations from `0026` on were dated before `0025`, so a database that already ran `0025` skipped them. They are
dated in order again, and `0026` and `0027` may run twice.
