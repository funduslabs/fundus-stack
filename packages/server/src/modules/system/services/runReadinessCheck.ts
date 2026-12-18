import { attempt } from "@fundusstack/core";
import type { ReadinessCheck } from "../../../interfaces/ReadinessCheck.ts";
import type { CheckOutcome } from "../interfaces/CheckOutcome.ts";

/**
 * Runs one readiness check and reports `pass`, or `fail` with the reason:
 * the `detail` of a failed result or the message of a rejection.
 */
export async function runReadinessCheck(readinessCheck: ReadinessCheck): Promise<CheckOutcome> {
  const checked = await attempt(() => readinessCheck.check());
  if (checked.isOk) {
    const result = checked.value;
    if (result === undefined || result.isOk) return { status: "pass" };
    return { status: "fail", output: result.error.detail };
  }
  const { error } = checked;
  return { status: "fail", output: error instanceof Error ? error.message : String(error) };
}
