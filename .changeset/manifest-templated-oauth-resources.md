---
"@funduslabs/manifest": minor
---

`oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment (the platform matches a value of unreserved characters without a leading dot). `{` and `}` are only allowed as a whole `{parameter}` segment; every other path stays valid.
