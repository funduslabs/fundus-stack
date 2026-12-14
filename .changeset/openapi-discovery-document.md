---
"@funduslabs/service-platform": minor
"@funduslabs/platform-sdk": minor
---

The platform publishes its OpenAPI document at
`GET /.well-known/fundus-openapi/v1`, and every operation that implements a
protocol instead of JSON:API declares it in `x-fundus-protocol`.
