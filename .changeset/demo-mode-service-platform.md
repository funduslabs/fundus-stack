---
"@fundusstack/service-platform": minor
---

`GET /organization/demo-mode` says whether features are off because the tenant is a demo, which ones (from the
`demoFeatures` of the manifests) and where to ask about them (`platform.demos.contactUrl`). It is active for a demo once
its filling has ended, and never for any other tenant.
