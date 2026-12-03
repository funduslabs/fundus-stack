---
"@funduslabs/testing": minor
---

The fake platform refuses what the platform refuses: a wildcard (`user:*`) as a relationship's or check's `resource` or `subject`, or in `filter[subject]`, is `400` `invalid_request` with the `source` at fault. Its authorisation API also refuses undeclared query parameters, counts a repeated parameter with its last value, checks `filter[resourceType]`, `filter[type]`, `filter[permission]` and `expiresAt` against the platform's patterns, answers `415` for a body that is not `application/json`, and sends its errors as `application/json`. Its request errors use the platform's code `invalid_request` instead of `bad_request` and the HTTP reason phrase as `title`. The step `the relationship … exists` may still seed a wildcard.
