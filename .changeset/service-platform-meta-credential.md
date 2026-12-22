---
"@fundusstack/service-platform": minor
---

Breaking: a credential the platform issues is in `meta.credential`, no longer in `meta.secret`: the client secret of a service account, the secret of a webhook subscription, the `otpauth://` URI of an authenticator app and, as an array, its recovery codes. `meta.secret` holds only values of the secret store.
