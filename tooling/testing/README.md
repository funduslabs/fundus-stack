# @fundusstack/testing

The black-box test setup of a Fundus service
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §3).
A development package: services use it in `test/`, never in `src/`.

| Export                                                 | Purpose                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `startSpiceDb`, `startValkey`, `startMailpit`          | Containers with `GenericContainer`; images pinned in `containerImages`                      |
| `startServiceProcess`, `stopProcess`                   | The service from its build output, with V8 coverage and source maps, live on `/health/live` |
| `findFreePort`                                         | A free port on 127.0.0.1                                                                    |
| `sendHttpRequest`                                      | A request to 127.0.0.1 with an explicit `Host` (tenant hosts without DNS)                   |
| `interpolate`, `readJsonPointer`, `waitUntil`          | `{name}` values, JSON pointers, waiting for asynchronous effects                            |
| `requireLastExchange`, `listedIdsOf`, `formatExchange` | Reading a scenario's exchanges                                                              |
| `searchMails`, `readMail`, `waitForMail`, `deleteMail` | Mailpit                                                                                     |
| `defineResponseSteps`                                  | Registers the generic `Then` steps on responses; the world extends `ExchangeWorld`          |
| `saveOpenApiDocument`                                  | Saves the running service's `/_openapi.json` to `coverage/openapi.json` for the gate        |
| `createApiCallRecorder`                                | Records every response as operation and status for the gate                                 |
| `checkApiCoverage`, `resetCoverage`                    | The API coverage gate: every documented status of every operation, or the run fails         |

`@cucumber/cucumber` is a peer dependency, so the steps register with the
service's Cucumber.

## API coverage gate

The gate (ADR G-0013 §3.4) reads the contract from the service under test,
never from its `src/`:

1. Once the service runs, before the first request, the run calls
   `saveOpenApiDocument({ port, coverageDirectory })`: it fetches
   `/_openapi.json` and keeps it as `openapi.json` in the coverage folder.
2. The step layer passes every response to the recorder of
   `createApiCallRecorder({ coverageDirectory })`. It maps the request to an
   operation of that document (same method, path matching the template;
   `{name}` is one segment, a trailing `{…Path}` the rest of the path) and
   appends operation and status to `api/calls-<pid>.ndjson`.
3. After Cucumber, `checkApiCoverage({ coverageDirectory })` compares the
   recorded statuses with the documented responses, prints the report,
   writes `api-coverage.json` and returns `false` when a documented status
   was not hit or the run saved no document.

Paths starting with `/_` (Nitro's own and component carriers) are not
operations; every other path is, and one without `operationId` fails.
`$ref` responses are
resolved, and a reference the document cannot resolve fails. `default` and
ranges such as `4XX` are not counted. `resetCoverage` removes the calls,
the saved document and the V8 coverage of earlier runs.

The exchange of a matched request carries its `ApiOperation`, whose
`responses` hold each body's JSON Schema made self-contained
(`#/components/schemas/X` becomes `#/$defs/X`, a reference into a shared
schema such as `X/properties/actor` gets a definition of its own) and
`oneOf` checked as `anyOf`, like the service's `z.union`. The step `the response
matches the documented schema` turns it into a zod schema
(`z.fromJSONSchema`) for the response's media type and validates the body.
