/**
 * Where an approval request stands. Only `pending` requests can still be
 * decided, withdrawn or expired; every other status is final.
 */
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired" | "withdrawn";
