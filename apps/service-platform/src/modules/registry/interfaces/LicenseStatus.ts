/**
 * Lifecycle of a license (ADR G-0012 §12.4). `trial`, `active` and
 * `cancelled` give access; `pending` is reserved and never produced in v1.
 */
export type LicenseStatus = "pending" | "trial" | "active" | "cancelled" | "expired" | "suspended";
