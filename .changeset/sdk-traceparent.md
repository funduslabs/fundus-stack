---
"@fundusstack/platform-sdk": minor
---

`createPlatformClient({ traceparent })` sends the caller's `traceparent` with every request of a server transport
(policy § 10.7 (2)), and `events.publish` sends the event's `traceparent` as the attribute of the same name.
