---
"@fundusstack/testing": patch
---

`startValkey` now also waits until the mapped port accepts connections, so a client that connects right after it no longer gets `ECONNREFUSED`.
