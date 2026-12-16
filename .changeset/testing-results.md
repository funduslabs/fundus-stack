---
"@fundusstack/testing": patch
---

The fixtures keep their signatures and still fail by throwing. Inside the package, the fake platform's request
handling, the OpenAPI and catalog readers and the contract helpers return an `IResult`. One answer of the fake platform
changes: SpiceDB refusing a request (an unknown definition or permission) is now `400` `invalid_request` on every
operation, as on the platform, also where it was `500` before.
