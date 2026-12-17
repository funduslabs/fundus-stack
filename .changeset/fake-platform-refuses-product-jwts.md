---
"@fundusstack/testing": minor
---

**Breaking:** the fake platform answers `401` to the JWT a product received and sends on, as the platform does
(`FUN-190`). Exchange it first (`token-exchange`, which the fake platform offers).
