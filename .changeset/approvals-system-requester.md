---
"@fundusstack/approvals": minor
---

An approval request can have the system as requester: `requester` of `IApprovalRequest` and
`ICreateApprovalRequestArgs` is now an `IActor` instead of an `IIdentifiedActor`, so a product can pass
`{ type: "system" }` for a request it raises itself. Any principal of the tenant may decide such a request, also
under `four_eyes`, and no decision counts as `isByRequester`.

Breaking for code that reads the requester: `request.requester.id` is now `string | undefined`. Handle the
`system` requester, which has no id, before using the id.
