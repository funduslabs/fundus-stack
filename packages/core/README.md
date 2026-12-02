# @funduslabs/core

The foundation every Fundus package and product builds on. Framework-agnostic,
runs in Node and the browser.

- `FundusError`: one error type with stable codes and HTTP status mapping
- `Result`, `ok`, `err`: explicit handling of expected failures
- `createId(prefix)`: prefixed, time-sortable IDs (`evt_01jh...`)
- `loadConfig(schema)`: validates environment config with zod, fails fast
- `createLogger()`: structured JSON logging with child loggers
- `createEvent()` / `FundusEvent`: the shared event envelope that products use to integrate;
  `Actor.pseudonymous` marks a pseudonymised person ([ADR 0013](../../docs/decisions/0013-pseudonymization-and-the-pseudonymous-actor.md))
