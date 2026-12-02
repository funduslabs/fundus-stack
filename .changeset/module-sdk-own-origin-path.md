---
"@funduslabs/module-sdk": minor
---

`isOwnOriginPath` is exported for hosts: whether a path stays on the page's own origin. `module-platform` checks the return target of its sign-in screen with it.

`createPlatformFetch` no longer needs a secure context: its default `x-request-id` is a random UUID from `crypto.getRandomValues` instead of `crypto.randomUUID`, which browsers offer on HTTPS and `localhost` only.
