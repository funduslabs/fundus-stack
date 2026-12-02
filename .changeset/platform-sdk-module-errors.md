---
"@funduslabs/platform-sdk": patch
---

`moduleFetch(usePlatform().fetch)`: a `FundusError` thrown by the module's `fetch` (an error answer, as `@funduslabs/module-sdk` throws it) passes through unchanged instead of becoming `unavailable`.
