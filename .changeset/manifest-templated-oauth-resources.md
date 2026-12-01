---
"@funduslabs/manifest": minor
---

`oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment (unreserved characters without a leading dot). Empty, `.` and `..` segments and `{` or `}` outside a whole-segment parameter are rejected; other literal paths stay valid.
