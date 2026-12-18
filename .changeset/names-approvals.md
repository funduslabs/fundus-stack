---
"@fundusstack/approvals": minor
"@fundusstack/pseudonymization": patch
---

Breaking for `@fundusstack/approvals`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IApprovalRequest`, `IApprovalPolicy`, …), the arguments of each function are `I<Function>Args` (`ICreateApprovalRequestArgs`, …), the arguments shared by `approveApprovalRequest` and `rejectApprovalRequest` are `IApprovalRequestDecision`, and `ApprovalDecision.byRequester` is `isByRequester`. `pseudonymization` follows the renames.
