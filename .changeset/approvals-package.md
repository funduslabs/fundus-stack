---
"@funduslabs/approvals": minor
---

Add `@funduslabs/approvals`: approval requests with configurable four-eyes decisions (`createApprovalRequest`, `approveApprovalRequest`, `rejectApprovalRequest`, `withdrawApprovalRequest`, `expireApprovalRequest`, `approvalStatusAt`). Policies set the number of required approvals, whether the requester may decide, and when a decision needs a reason; functions return a `Result` with typed failures and the change the product emits as a `FundusEvent`.
