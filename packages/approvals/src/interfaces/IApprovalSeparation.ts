/**
 * Whether the requester may decide their own request.
 *
 * - `four_eyes`: every approver and rejecter must be a different principal
 *   than the requester.
 * - `none`: the requester may decide too; the decision records it with
 *   `isByRequester: true`.
 */
export type IApprovalSeparation = "four_eyes" | "none";
