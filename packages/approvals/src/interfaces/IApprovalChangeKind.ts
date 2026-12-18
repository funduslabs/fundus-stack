/**
 * What changed, for the `EventEnvelope` the product emits. The product maps it
 * to its own event type, e.g. `approved` → `mcp-gateway.server.approved`.
 *
 * - `requested`: the request was created.
 * - `approval_recorded`: one approval was recorded, more are needed.
 * - `approved`, `rejected`, `withdrawn`, `expired`: the request reached that final status.
 */
export type IApprovalChangeKind =
  | "requested"
  | "approval_recorded"
  | "approved"
  | "rejected"
  | "withdrawn"
  | "expired";
