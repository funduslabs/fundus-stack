---
"@funduslabs/core": minor
"@funduslabs/approvals": minor
"@funduslabs/manifest": minor
"@funduslabs/module-sdk": minor
---

Breaking: `Result`, `Ok` and `Err` are replaced by `IResult<TValue, TError>`, and
the flag `ok` of a result is now `isOk`. The error codes of `FundusError` are
those of the new registry `ERROR_CODES`; another code no longer compiles.

`core` also exports the error value `IError`, `isErrorCode` and `memoize`.
`FundusError` is deprecated.
