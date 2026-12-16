---
"@fundusstack/core": patch
---

The default sink of `createLogger` writes each JSON line with `process.stdout.write` instead of
`console.log` (policy § 7.14 (3)). The output does not change.
