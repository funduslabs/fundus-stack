import { attempt } from "@fundusstack/core";
import type { ReadinessCheck } from "../interfaces/ReadinessCheck.ts";
import type { CheckOutcome } from "./interfaces/CheckOutcome.ts";

/**
 * Runs one readiness check and reports `pass`, or `fail` with the reason.
 */
export async function runReadinessCheck(readinessCheck: ReadinessCheck): Promise<CheckOutcome> {
  const checked = await attempt(() => readinessCheck.check());
  if (checked.isOk) return { status: "pass" };
  const { error } = checked;
  return { status: "fail", output: error instanceof Error ? error.message : String(error) };
}
