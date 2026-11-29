# @fundusstack/service-platform

The platform monolith: identity, tenants, the authorisation API, the registry,
webhooks and realtime events. Its API is the hand-written OpenAPI document
[`openapi/v1.yaml`](./openapi/v1.yaml) (ADR 0010); the service is built from
it, spec first ([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md)).

## Generated contract

`scripts/generateContract.ts` reads the document and writes `src/generated/`:

| Path            | Contents                                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `schemas/`      | One zod schema per component schema, parameter set (path, query, header) and inline body or response      |
| `interfaces/`   | One `z.infer` type per schema, plus the types of the route table (`OperationDefinition`, `OperationId`)   |
| `operations.ts` | The route table: per `operationId` method, path, servers, permission, events, security, schemas, statuses |

```bash
pnpm generate          # regenerate after changing openapi/v1.yaml
pnpm generate:check    # regenerate and fail if src/generated differs from what is committed (runs in CI)
```

The generated files are committed and never edited by hand. The generator
supports only the OpenAPI and JSON Schema constructs the document uses and
fails with the location of anything else; extend it when the document needs
more.
