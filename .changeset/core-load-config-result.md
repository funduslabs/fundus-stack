---
"@fundusstack/core": minor
---

Breaking: `loadConfig(schema, source?)` returns an `IResult` instead of throwing. Its error is an `IError` with the code
`invalid_config` whose `detail` lists every problem; `details.problems` of the former `FundusError` is gone.
`createUuidV7(now?)` no longer throws a `TypeError`: a time outside the 48 bits of a UUIDv7 is clamped to them and a
fraction of a millisecond is cut off.
