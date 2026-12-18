/**
 * When a decision must carry a reason.
 *
 * - `always`: approvals and rejections.
 * - `rejection`: rejections only.
 * - `optional`: never required, kept when given.
 */
export type IApprovalReasonRule = "always" | "rejection" | "optional";
