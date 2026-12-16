---
"@fundusstack/platform-sdk": minor
---

`createPlatformClient` has `notifications`, the in-app notifications of the signed-in user: `list` and `page` (sorted by
`createdAt`, `filter: { read }`), `get(id)` with its `etag` and `update(id, { etag, read })`. The operations accept a
session only, so they work with the `moduleFetch` transport. New types: `Notification`, `VersionedNotification`,
`NotificationFilter`, `UpdateNotificationInput` and `NotificationsResource`.
