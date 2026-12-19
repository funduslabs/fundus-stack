---
"@fundusstack/module-sdk": patch
---

Split the long and complex functions of the event stream, the event bus, the plugin registry, the test platform, the dev host and the module checks, and replace the type assertions with type guards and `Reflect.get`. No change to behaviour or the public API.
