---
"@fundusstack/service-platform": patch
---

The webhook delivery worker reads a subscription's status again right before every post, after the signing secrets, with a share lock that waits for a disable in progress. A delivery of a disabled subscription is `dead` without an attempt, also one that was claimed before the disable. The guarantee: no post starts once the check sees the disable; a request already connecting when the disable commits can still arrive. A disable never waits.
