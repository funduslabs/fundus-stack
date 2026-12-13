---
"@funduslabs/testing": patch
---

The fake platform's proxy opens a new connection to the product for every call. A kept-alive connection that the product closed while the proxy reused it failed the call with `502 bad_gateway`.
