/**
 * The status of a license (ADR G-0012 §12.4). `trial`, `active` and
 * `cancelled` give access.
 */
export type FakeLicenseStatus = "pending" | "trial" | "active" | "cancelled" | "expired" | "suspended";
