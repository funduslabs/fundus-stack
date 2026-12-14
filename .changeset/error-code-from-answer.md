---
"@funduslabs/api-client": patch
"@funduslabs/module-sdk": patch
"@funduslabs/platform-sdk": patch
---

A `code` of an error answer that is not in the error code registry is replaced
by the code of its HTTP status (`internal` for a `FundusError` of another copy
of `core`); the sent code stays in `details.errors` or the `cause`.
