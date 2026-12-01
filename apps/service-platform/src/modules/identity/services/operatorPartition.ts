/**
 * The `tenant_id` of operator sign-ins, sessions and authenticator apps.
 * Operators belong to no tenant (ADR G-0012 §1.4); their rows live in this
 * partition, which row-level security keeps apart from every tenant. It is
 * never a tenant id (`ten_…`).
 */
export const operatorPartition = "operators";
