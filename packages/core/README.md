# @fundusstack/core

The foundation every Fundus package and product builds on. Framework-agnostic,
runs in Node and the browser.

- `IResult<TValue, TError>`, `ok(value)`, `err(error)`: how a function reports
  a failure; `{ isOk: true, value }` or `{ isOk: false, error }`
- `ERROR_CODES`, `IErrorCode`, `isErrorCode(value)`: the error code registry,
  every `code` of an API error with its HTTP status and title
- `IError`, `IErrorSource`: an error value (`code`, `detail`, `source`,
  `cause`). The HTTP layer answers it with `ERROR_CODES[code].status` and
  `title`; `cause` is only logged
- `memoize(create)`, `IMemoized`: runs a function without parameters once;
  `reset()` forgets the value in tests
- `FundusError`, `isFundusError`, `FundusErrorCode`, `FundusErrorOptions`:
  **deprecated**, the thrown error of code that does not return an `IResult`
  yet
- `createUuidV7(now?)`, `isUuid(text)`: the UUIDv7 id of a resource, and whether a text is written like a UUID
- `loadConfig(schema)`: validates environment config with zod, fails fast
- `createLogger()`: structured JSON logging with child loggers (`Logger`,
  `LoggerOptions`, `LogLevel`, `LogFields`, `LogEntry`)
- `EventEnvelope`, `EventAudience`, `Actor` (`IdentifiedActor`, `SystemActor`,
  `ActorDelegate`), `eventEnvelopeSchema`, `actorSchema`: the event every
  service sends and every webhook receives. `data` and `actor` carry ids,
  never names; a pseudonymised person is a `user` whose `id` is a pseudonym
  (`psn_…`)

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/core`, as its consumers do.
