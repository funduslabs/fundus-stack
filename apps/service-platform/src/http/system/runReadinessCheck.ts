import type { ReadinessCheck } from "../../shared/interfaces/ReadinessCheck.ts";
import type { CheckOutcome } from "./interfaces/CheckOutcome.ts";

/**
 * Runs one readiness check and reports `pass`, or `fail` with the reason.
 */
export async function runReadinessCheck(readinessCheck: ReadinessCheck): Promise<CheckOutcome> {
  try {
    await readinessCheck.check();
    return { status: "pass" };
  } catch (error) {
    return { status: "fail", output: error instanceof Error ? error.message : String(error) };
  }
}
