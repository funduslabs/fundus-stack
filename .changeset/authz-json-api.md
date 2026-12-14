---
"@funduslabs/service-platform": minor
"@funduslabs/platform-sdk": minor
"@funduslabs/events-server": minor
"@funduslabs/testing": minor
---

**Breaking:** the authorisation API and the acceptance of invitations speak
JSON:API (`application/vnd.api+json`), errors included.

- `POST /authz/evaluations` reads and returns one `evaluations` resource, with
  `attributes.checks` and `attributes.results`.
- `PATCH /authz/relationships` is now `POST /authz/relationship-updates`
  (`createRelationshipUpdate`): one `relationship-updates` resource with
  `attributes.updates`, answered `201` with `Fundus-ZedToken`.
- `GET /authz/relationships` and `GET /authz/resources` answer resources with
  the full cursor pagination profile; `page[size]` defaults to 50 and is at
  most 200.
- `POST /auth/invitations/accept` reads an `invitation-acceptances` document
  and accepts `Idempotency-Key`; a retry with the same key is `409`.

The methods of `@funduslabs/platform-sdk` keep their signatures; `pageSize` of
`authz.listResources` and `authz.listRelationships` is at most 200. The fake
platform of `@funduslabs/testing` serves the same API.
