---
"@fundusstack/config": minor
---

Breaking: `loadFundusConfig(input)` returns an `IResult` instead of throwing a `FundusError`. Its error is an `IError`
with the code `invalid_config` whose `detail` lists every problem; the error of the file system or the YAML parser is
its `cause`. A file that is no valid YAML is now reported this way too.
