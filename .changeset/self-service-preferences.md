---
"@fundusstack/service-platform": minor
---

`PATCH /auth/me` (`updateMe`, `x-fundus-permission: self`) lets the signed-in user set their own `locale` (`en`,
`de`) and the new `theme` (`system`, `light`, `dark`) with `If-Match`. The user is selected by the session alone: a
`data.id` that is not the caller's own is `422`, and any other attribute or value is `400`. A change emits
`platform.user.updated` with the changed names. `users` resources now carry `theme` once the user chose one.
