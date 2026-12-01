/**
 * Why an approval function refused.
 *
 * - `invalid_request`: the input to create a request is incomplete or inconsistent.
 * - `tenant_mismatch`: the acting principal belongs to another tenant than the request.
 * - `request_closed`: the request is no longer pending.
 * - `request_expired`: the request is pending but past `expiresAt`; expire it instead.
 * - `not_expired`: the request cannot be expired yet.
 * - `approver_is_requester`: four eyes, but the requester tried to decide.
 * - `already_decided`: this principal has already decided the request.
 * - `reason_required`: the policy requires a reason for this decision.
 */
export type ApprovalFailureCode =
  | "invalid_request"
  | "tenant_mismatch"
  | "request_closed"
  | "request_expired"
  | "not_expired"
  | "approver_is_requester"
  | "already_decided"
  | "reason_required";
