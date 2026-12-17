---
"@fundusstack/api-client": patch
---

A coded error that the `fetch` of a transport throws, such as the `FundusError` of the platform's `fetch` in the
browser, keeps its error objects (with the `source.pointer` of a refused member) and its `retryAfter`. Before, a
module in the browser could not tell which field the platform refused, and lost `Retry-After`.
