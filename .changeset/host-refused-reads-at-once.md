---
"@fundusstack/app-platform": patch
---

A read the platform refuses as unknown or hidden (`403`, `404`) is no longer retried: the page says so at once instead of after about 7 seconds. Other failed reads are still retried three times.
