---
"@fundusstack/service-platform": patch
---

A webhook subscription disabled while one of its deliveries was claimed or on its way to the post no longer gets that delivery: the worker reads the subscription's status again right before the post, after the signing secrets, and waits for a disable in progress. The delivery is `dead` without an attempt.
