# @fundusstack/core

The foundation every Fundus package and product builds on. Framework-agnostic,
runs in Node and the browser.

- `IResult<TValue, TError>`, `ok(value)`, `err(error)`: how a function reports
  a failure; `{ isOk: true, value }` or `{ isOk: false, error }`
- `attempt(work)`, `attemptSync(work)`: run work that may throw or reject (a library call,
  `JSON.parse`) and return its value or what it threw as an `IResult`
- `ERROR_CODES`, `IErrorCode`, `isErrorCode(value)`: the error code registry,
  every `code` of an API error with its HTTP status and title
- `IError`, `IErrorSource`: an error value (`code`, `detail`, `source`,
  `cause`). The HTTP layer answers it with `ERROR_CODES[code].status` and
  `title`; `cause` is only logged
- `memoize(create)`, `IMemoized`: runs a function without parameters once;
  `reset()` forgets the value in tests
- `FundusError`, `isFundusError`, `IErrorCode`, `IFundusErrorArgs`:
  **deprecated**, the thrown error of code that does not return an `IResult`
  yet
- `createUuidV7(now?)`, `isUuid(text)`: the UUIDv7 id of a resource, and whether a text is written like a UUID
- `loadConfig(schema)`: validates environment config with zod, fails fast
- `createLogger({ service, level?, fields?, sink? })`: structured JSON logging with child loggers (`ILogger`,
  `ICreateLoggerArgs`, `ILogLevel`, `ILogFields`, `ILogEntry`). Every entry is one JSON line on stdout with `time`, `level`,
  `msg`, `service.name` and `service.version` (`service` is the `name` and `version` of the service). A caught error
  goes into the field `error` (`logger.warn("mail failed", { error })`): only its `name`, `code`, stack trace without
  the message and the same of its causes are written, and of every other field that holds an `Error` too. `msg` is a
  string literal; every variable value is a field of its own
- `IEventEnvelope`, `IEventAudience`, `IActor` (`IIdentifiedActor`, `ISystemActor`,
  `IActorDelegate`), `eventEnvelopeSchema`, `actorSchema`: the event every
  service sends and every webhook receives. `data` and `actor` carry ids,
  never names; a pseudonymised person is a `user` whose `id` is a pseudonym
  (`psn_…`). `traceparent` names the span that published the event; it
  travels only between the services of the installation

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/core`, as its consumers do.
