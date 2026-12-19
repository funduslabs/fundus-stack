---
"@fundusstack/server": minor
---

Add `filterListRows`, a `readRows` for `readListPage` that keeps only the rows a check lets through (e.g. a tenant-filtered page plus a bulk permission check). It reads chunks along the keyset cursor, each after the last row read, doubling from the page size up to `maxChunkSize` (1000), until the page is full, so the pages stay complete and stable. `readListPage`'s `readRows` may now return a result, whose error fails the page.
