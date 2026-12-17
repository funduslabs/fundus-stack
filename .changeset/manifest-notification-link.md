---
"@fundusstack/manifest": minor
---

A notification template takes an optional `link`: the page the notification is about, a path below the product's own
pages in the console whose whole `{field}` segments are filled from the event's `data`.

```ts
notifications: [{ event: "notes.notebook.shared", title, body, link: "/notebooks/{notebook}" }];
```
