---
"@funduslabs/module-sdk": patch
---

`usePlatform().fetch` keeps `Retry-After` of an error answer: its seconds are in `details.retryAfter` of the `FundusError`, as `@funduslabs/platform-sdk` reports them.
