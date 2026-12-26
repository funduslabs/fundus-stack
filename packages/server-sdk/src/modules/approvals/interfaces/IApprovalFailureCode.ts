/**
 * Why an approval function refused.
 *
 * - `invalid_request`: the input is incomplete or inconsistent, e.g. a blank reason, an
 *   unknown policy value or an invalid `now`.
 * - `tenant_mismatch`: the acting principal belongs to another tenant than the request.
 * - `request_closed`: the request is no longer pending.
 * - `request_expired`: the request is pending but past `expiresAt`; expire it instead.
 * - `not_expired`: the request cannot be expired yet.
 * - `approver_is_requester`: four eyes, but the requester tried to decide.
 * - `already_decided`: this principal has already decided the request.
 * - `reason_required`: the policy requires a reason for this decision.
 */
export type IApprovalFailureCode =
  | "invalid_request"
  | "tenant_mismatch"
  | "request_closed"
  | "request_expired"
  | "not_expired"
  | "approver_is_requester"
  | "already_decided"
  | "reason_required";
