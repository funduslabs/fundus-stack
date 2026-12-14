# @funduslabs/core

The foundation every Fundus package and product builds on. Framework-agnostic,
runs in Node and the browser.

- `FundusError`, `isFundusError`: one error type with stable codes
  (`FundusErrorCode`, `FundusErrorOptions`) and HTTP status mapping
- `Result`, `Ok`, `Err`, `ok`, `err`: explicit handling of expected failures
- `createId(prefix)`, `idPrefix(id)`: prefixed, time-sortable IDs (`evt_01jh...`) and their prefix
- `loadConfig(schema)`: validates environment config with zod, fails fast
- `createLogger()`: structured JSON logging with child loggers (`Logger`,
  `LoggerOptions`, `LogLevel`, `LogFields`, `LogEntry`)
- `EventEnvelope`, `EventAudience`, `Actor` (`IdentifiedActor`, `SystemActor`,
  `ActorDelegate`), `eventEnvelopeSchema`, `actorSchema`: the event every
  service sends and every webhook receives. `data` and `actor` carry ids,
  never names; a pseudonymised person is a `user` whose `id` is a pseudonym
  (`psn_…`, ADR 0013)
