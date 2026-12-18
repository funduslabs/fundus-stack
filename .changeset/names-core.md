---
"@fundusstack/core": minor
---

Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>`: `Actor`, `ActorDelegate`, `EventAudience`, `EventEnvelope`, `IdentifiedActor`, `SystemActor`, `LogEntry`, `LogFields`, `LoggedError`, `Logger`, `LogLevel` gain the prefix; `LoggerOptions` is `ICreateLoggerArgs` and `FundusErrorOptions` is `IFundusErrorArgs`. The deprecated `FundusErrorCode` is gone: use `IErrorCode`. Interface properties are `readonly`.
