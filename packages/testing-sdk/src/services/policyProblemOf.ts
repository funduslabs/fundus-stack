import type { ITablePolicy } from "../interfaces/ITablePolicy.ts";

/**
 * The row's tenant compared with the transaction's, for a `uuid` column
 * `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.
 */
const TENANT_BINDING_PATTERN = /\btenant_id\s*=\s*\(*(?:nullif\(\s*)?current_setting\(/iu;

/** A worker's own switch: `current_setting('app.outbox_dispatcher', true) = 'on'`. */
const WORKER_SWITCH_PATTERN = /^\(*current_setting\('[a-z_.]+'(?:::text)?, true\) = '[^']+'(?:::text)?\)*$/u;

/** Whether an expression binds rows to the transaction's tenant, or is a worker's own switch. */
const isBound = (expression: string | null): boolean =>
  expression !== null &&
  (TENANT_BINDING_PATTERN.test(expression) || WORKER_SWITCH_PATTERN.test(expression.trim()));

/**
 * Why a permissive policy lets rows through that are not bound to the
 * transaction's tenant, or `undefined` when its reads and its writes each
 * compare the row's `tenant_id` with a transaction setting, or are a
 * worker's own switch (a setting compared with a literal, as the outbox
 * dispatcher's policy is). A policy without `WITH CHECK` checks writes
 * with `USING`.
 *
 * @param policy - The row-level security policy of a table, with its command and expressions.
 * @returns The problem as one sentence naming table and policy, or `undefined`.
 */
export function policyProblemOf(policy: ITablePolicy): string | undefined {
  const canRead = ["ALL", "SELECT", "UPDATE", "DELETE"].includes(policy.command);
  const canWrite = ["ALL", "INSERT", "UPDATE"].includes(policy.command);
  if (canRead && !isBound(policy.using)) {
    return `${policy.table}.${policy.name} reads rows not bound to the tenant (USING ${policy.using})`;
  }
  const check = policy.withCheck ?? policy.using;
  if (canWrite && !isBound(check)) {
    return `${policy.table}.${policy.name} writes rows not bound to the tenant (WITH CHECK ${check})`;
  }
  return undefined;
}
