---
"@fundusstack/authz": minor
---

`lookupResources` takes an optional `limit` and returns at most that many ids. SpiceDB takes at most 1000 per request (`optionalLimit`), so a larger limit is read in several requests along SpiceDB's cursor. Asking for one more than needed tells whether more follow.
