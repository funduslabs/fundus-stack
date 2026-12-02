# @funduslabs/testing

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/testing`, the black-box test setup extracted from service-platform: containers, the service process, HTTP exchanges with an explicit `Host`, Mailpit, `defineResponseSteps` and the strict API coverage gate. The gate reads the contract from the running service: `saveOpenApiDocument({ port, coverageDirectory })` fetches `/_openapi.json` once the service runs and keeps it as `coverage/openapi.json`; `createApiCallRecorder` and `checkApiCoverage` take `{ coverageDirectory }` and map calls with the document's path templates (paths starting with `/_` left out, `$ref` responses resolved), and `resetCoverage` removes the recorded calls, the saved document and the V8 coverage. `HttpExchange.operation` is an `ApiOperation` (`operationId`, `method`, `path`, `responses` with self-contained JSON Schemas per media type), and the step "the response matches the documented schema" validates against the document's schema (through zod's `fromJSONSchema`).
- 4f336f1: Add the PostgreSQL helpers moved from service-platform: `startPostgres` with the service's database, owner role and application role without `BYPASSRLS`, `createServiceDatabase` for further services, `queryAsTenant`, `useDatabase` and `postgresUrl`.
