---
"@fundusstack/testing": minor
---

The contract steps take the option `requestHeaders`: headers every contract request carries besides its own, computed
for each request, e.g. an `X-Forwarded-For` of its own behind a gateway that limits requests per client address.
