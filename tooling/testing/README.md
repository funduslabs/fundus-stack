# @fundusstack/testing

The black-box test setup of a spec-first Fundus service
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md) §3).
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
| `createApiCallRecorder`                                | Records every response as operation and status for the gate                                 |
| `checkApiCoverage`, `resetCoverage`                    | The API coverage gate: every documented status of every operation, or the run fails         |

`@cucumber/cucumber` is a peer dependency, so the steps register with the
service's Cucumber.
