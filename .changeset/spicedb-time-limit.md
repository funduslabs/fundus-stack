---
"@fundusstack/authz": minor
---

Every call to SpiceDB has a time limit: 5 seconds, and 30 seconds for `writeSchema` and `deleteRelationships`. A SpiceDB that takes the connection and hangs fails the call instead of holding up the caller for good.
