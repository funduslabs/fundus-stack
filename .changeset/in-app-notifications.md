---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": patch
---

In-app notifications. An event of a product whose manifest declares its type in `notifications`, with an `audience`,
notifies every user of that audience: `service-platform` keeps one notification per user with the manifest's `title`
and `body` in English and German, and announces it on the realtime channel as `platform.notification.created`.

A signed-in user lists their own with `GET /auth/notifications` (in their language, `filter[read]`), reads one with
`GET /auth/notifications/{id}` and marks it read or unread with `PATCH`. No operation creates one. Notifications of a
deleted user are removed, and all are deleted after `platform.durations.notificationRetention` (90 days). The generated
OpenAPI types of `@fundusstack/platform-sdk` include the three operations.
