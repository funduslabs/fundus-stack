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
- `createEvent()` / `FundusEvent`, `CreateEventInput`, `EventAudience`, `Actor`: the shared event envelope that products use to integrate;
  `Actor.pseudonymous` marks a pseudonymised person ([ADR 0013](../../docs/decisions/0013-pseudonymization-and-the-pseudonymous-actor.md))
