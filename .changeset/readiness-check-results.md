---
"@fundusstack/server": minor
---

A `ReadinessCheck` may return a result: `ok` passes and `err` fails with the error's `detail` as the output of `/health/ready`. A check that resolves without a result or rejects works as before.
