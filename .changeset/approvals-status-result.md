---
"@fundusstack/approvals": minor
---

Breaking: `approvalStatusAt(request, now?)` returns an `IResult<ApprovalStatus, ApprovalFailure>` instead of throwing a
`RangeError`; an invalid `now` fails with `invalid_request`, like the other functions of the package.
