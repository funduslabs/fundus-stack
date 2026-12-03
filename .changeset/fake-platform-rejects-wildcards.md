---
"@funduslabs/testing": minor
---

The fake platform refuses what the platform refuses: a wildcard (`user:*`) as a resource or subject of a relationship write, a check or a filter is `400` `invalid_request` with the `source` at fault. Its request errors use the platform's code `invalid_request` instead of `bad_request` and the HTTP reason phrase as `title`. The step `the relationship … exists` may still seed a wildcard.
