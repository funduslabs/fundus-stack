# @fundusstack/approvals

Approval requests with configurable four-eyes decisions, as pure domain
rules. The product stores requests in its own tables (there is
no shared database package), owns the transaction and emits the
`IEventEnvelope`. Who may approve is the product's SpiceDB permission check,
made before it calls this package.

| Export                    | Purpose                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `createApprovalRequest`   | New `pending` request for a subject, with requester, reason, policy and optional expiry; change `requested`             |
| `approveApprovalRequest`  | Records an approval; change `approved` once `requiredApprovals` different principals approved, else `approval_recorded` |
| `rejectApprovalRequest`   | Records a rejection; one rejection closes the request as `rejected`                                                     |
| `withdrawApprovalRequest` | Closes a pending request as `withdrawn`, with an optional reason                                                        |
| `expireApprovalRequest`   | Closes a pending request past `expiresAt` as `expired` (for the product's worker)                                       |
| `approvalStatusAt`        | Status to show at a time: a pending request past its expiry shows as `expired`                                          |
| Types                     | `IApprovalRequest`, `IApprovalPolicy`, `IApprovalDecision`, `IApprovalChange`, `IApprovalFailure`, inputs and unions    |

Every state-changing function takes one input object, never changes the
request it is given and returns an `IResult` from `@fundusstack/platform-sdk/core`: an `IApprovalChange`
(the new record to save, the change `kind`, `actor`, `occurredAt` and the
`decision`), or an `IApprovalFailure` with a stable `code`. Actors are copied
into the record, so later changes to the caller's objects do not change it.
`approvalStatusAt(request, now?)` is a query and returns the status as an `IResult` too.

## Policy

Each request stores the `IApprovalPolicy` it was created with:

| Field               | Values                            | Meaning                                                                           |
| ------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| `requiredApprovals` | integer 1–100                     | Different principals that must approve                                            |
| `separation`        | `four_eyes`, `none`               | `four_eyes`: the requester may not decide; `none`: allowed, `isByRequester: true` |
| `decisionReason`    | `always`, `rejection`, `optional` | When a decision needs a reason                                                    |

## Rules and failures

| Code                    | When                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_request`       | Blank tenant, subject or reason; unknown policy value or bad `requiredApprovals` (also on a stored request); past `expiresAt`; invalid `now` |
| `tenant_mismatch`       | The acting principal's (or expiry worker's) `tenantId` is not the request's                                                                  |
| `request_closed`        | The request is no longer `pending`                                                                                                           |
| `request_expired`       | The request is pending but at or past `expiresAt`; expire it instead                                                                         |
| `not_expired`           | `expireApprovalRequest` before `expiresAt`, or for a request without one                                                                     |
| `approver_is_requester` | `four_eyes` and the requester approves or rejects                                                                                            |
| `already_decided`       | The principal has already approved or rejected this request                                                                                  |
| `reason_required`       | The policy requires a reason for this decision                                                                                               |

The requester is an `IActor`: a principal, or `{ type: "system" }` for a
request the product raises itself. A system request has no requester id;
under `four_eyes` any principal of the tenant may decide it, and no
decision on it counts as `isByRequester`.

Principals are compared by `IActor.type` and `IActor.id`. Pass the
`tenantId` from the verified request JWT; the package refuses principals of
another tenant as a second line of defence behind the product's
repository filter.

Policy values this package does not know (from configuration, or stored by
a newer version) fail closed with `invalid_request`, both when creating a
request and when deciding a stored one. Each principal counts once towards
`requiredApprovals`. A stored `expiresAt` that is not a canonical ISO 8601
UTC time counts as expired. `approvalStatusAt` fails with `invalid_request` for an
invalid `now`.

## Usage

Load the request **with a row lock** (`SELECT … FOR UPDATE`, or an
optimistic version check with reload and retry), apply the change, and save
it with its outbox event in the same transaction. Without the lock, two
concurrent decisions on the same snapshot can lose a vote or emit both an
approval and a rejection.

```ts
import { createEvent } from "@fundusstack/platform-sdk/core";
import { approveApprovalRequest } from "@fundusstack/approvals";

await db.transaction(async (tx) => {
  // The repository filters by the JWT's tenant and locks the row.
  const request = await approvals.findForUpdate(tx, { tenantId, id });
  if (!request) throw notFound();
  const result = approveApprovalRequest({ request, approver: actor, tenantId, reason });
  // tenant_mismatch → 404, input errors → 400, everything else → 409.
  if (!result.isOk) throw toHttpError(result.error);
  const change = result.value;
  await approvals.save(tx, change.request);
  await outbox.emitEvent(tx, {
    type: change.kind === "approved" ? "mcp-gateway.server.approved" : "mcp-gateway.server.approval_recorded",
    actor: change.actor,
    data: { approvalId: change.request.id, decision: change.decision },
  });
});
```

Not part of this package yet: approval channels (Teams, Slack, ServiceNow)
and blocking runtime approvals of tool calls (they need an extension point).

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/approvals`, as its consumers do.
