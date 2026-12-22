---
"@fundusstack/service-platform": patch
---

The OpenAPI document no longer gives `sourcePath` of a new secret folder a default: the platform takes it only together with a source, and clients that sent the default were refused.
