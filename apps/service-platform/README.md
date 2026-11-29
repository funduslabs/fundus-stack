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

## Running the service

```bash
pnpm build             # Nitro build into .output/
pnpm start             # node .output/server/index.mjs; PORT (default 3000), FUNDUS_CONFIG (default ./fundus.config.yaml)
```

The `platform` section of `fundus.config.yaml` is validated at start
(`src/config/platformConfigSchema.ts`); an invalid file stops the process.
`fundus.config.yaml` in this folder is for local runs.

| Endpoint                               | Answer                                                   |
| -------------------------------------- | -------------------------------------------------------- |
| `GET /health/live`                     | `200 {"status":"pass"}` while the process runs           |
| `GET /health/ready`                    | `200` when every readiness check passes, `503` otherwise |
| `GET /version`                         | name, version and API versions                           |
| `/api/platform/v1/…`, `/.well-known/…` | the operations of `openapi/v1.yaml`                      |

## Structure

Nitro is used thinly (ADR G-0013 §2): `nitro.config.ts` registers one
catch-all handler (`src/server.ts`) and one plugin (`src/plugin.ts`) that
creates the application context. Everything else is the service's own code.

| Path                        | Contents                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/http/handleRequest.ts` | Request context, then middlewares in order, then the dispatcher                                   |
| `src/http/middlewares/`     | Request id and trace context, access log, errors, `Idempotency-Key`                               |
| `src/http/dispatcher/`      | Route matching, validation with the generated schemas (406, 404, 400, 428, 415), response writing |
| `src/http/jsonApi/`         | Documents, cursor pagination, `sort`/`filter`/`include`/`fields`, ETag, error documents           |
| `src/http/system/`          | Health and version                                                                                |
| `src/operationHandlers.ts`  | The handler of every `operationId`; operations not built yet are `notImplemented` (501)           |
| `src/config/`               | Schema and loading of the `platform` section                                                      |
| `src/shared/`               | Application and request context, stores                                                           |
