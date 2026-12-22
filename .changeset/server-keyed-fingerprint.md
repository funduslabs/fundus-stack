---
"@fundusstack/server": minor
---

`runIdempotentRequest` takes `fingerprintKeyOf`, a secret key that makes the stored fingerprint of a request an HMAC. Use it for bodies that carry a secret, whose plain hash could be guessed.
