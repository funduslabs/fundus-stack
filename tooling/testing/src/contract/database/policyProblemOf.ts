import type { TablePolicy } from "./interfaces/TablePolicy.ts";

/** An expression that depends on a setting of the transaction, such as `app.tenant_id`. */
const SETTING_PATTERN = /current_setting\(/u;

/**
 * Why a permissive policy lets rows through that no transaction setting
 * chose, or `undefined` when its reads and writes both depend on one
 * (`tenant_id = current_setting('app.tenant_id', true)`, or a worker's
 * own setting). A policy without `WITH CHECK` checks writes with `USING`.
 */
export function policyProblemOf(policy: TablePolicy): string | undefined {
  const reads = ["ALL", "SELECT", "UPDATE", "DELETE"].includes(policy.command);
  const writes = ["ALL", "INSERT", "UPDATE"].includes(policy.command);
  if (reads && !SETTING_PATTERN.test(policy.using ?? "")) {
    return `${policy.table}.${policy.name} reads rows without a transaction setting (USING ${policy.using})`;
  }
  const check = policy.withCheck ?? policy.using;
  if (writes && !SETTING_PATTERN.test(check ?? "")) {
    return `${policy.table}.${policy.name} writes rows without a transaction setting (WITH CHECK ${check})`;
  }
  return undefined;
}
