---
"@fundusstack/service-platform": minor
---

The token endpoint no longer issues a JWT for the audience `secret-provider`: the secret provider is replaced by secret sources, which only the platform calls. `secret-provider` is refused with `invalid_target` like any unknown receiver, and is no longer a reserved slug of a product or an operator service.
