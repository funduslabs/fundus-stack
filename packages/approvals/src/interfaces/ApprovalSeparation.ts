/**
 * Whether the requester may decide their own request.
 *
 * - `four_eyes`: every approver and rejecter must be a different principal
 *   than the requester.
 * - `none`: the requester may decide too; the decision records it with
 *   `byRequester: true`.
 */
export type ApprovalSeparation = "four_eyes" | "none";
