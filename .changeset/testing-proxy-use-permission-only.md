---
"@fundusstack/testing": minor
---

The proxy of the fake platform checks only `<slug>.use`. It no longer reads the manifest's `apiRoutes`, which the
manifest refuses now: a product checks any finer permission of a route itself.
