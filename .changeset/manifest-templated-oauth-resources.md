---
"@funduslabs/manifest": minor
---

`oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment. Every segment must now consist of unreserved characters (RFC 3986 §2.3) without a leading dot; empty, `.`/`..` and percent-encoded segments are rejected.
