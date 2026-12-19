---
"@fundusstack/platform-sdk": patch
---

Split the long and complex functions of the resources, the service credentials and the transport, and replace the type assertions with type guards and `Reflect.get`. No change to behaviour or the public API.
