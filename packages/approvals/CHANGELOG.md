# @funduslabs/approvals

## 0.1.0

### Minor Changes

- 0d96f5e: Add `@funduslabs/approvals`: approval requests with configurable four-eyes decisions (`createApprovalRequest`, `approveApprovalRequest`, `rejectApprovalRequest`, `withdrawApprovalRequest`, `expireApprovalRequest`, `approvalStatusAt`). Policies set the number of required approvals, whether the requester may decide, and when a decision needs a reason; functions return a `Result` with typed failures and the change the product emits as a `FundusEvent`.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
