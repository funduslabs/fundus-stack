---
"@funduslabs/platform-sdk": patch
---

`moduleFetch(usePlatform().fetch)`: a `FundusError` thrown by the module's `fetch` (an error answer, as `@funduslabs/module-sdk` throws it) keeps its code, status and details instead of becoming `unavailable`, also when it comes from the host's copy of `@funduslabs/core` in a federated remote.
