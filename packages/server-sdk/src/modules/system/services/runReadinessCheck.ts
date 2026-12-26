import { attempt, type ILogger } from "@fundusstack/platform-sdk/core";
import type { IReadinessCheck } from "../../http/interfaces/IReadinessCheck.ts";
import type { ICheckOutcome } from "../interfaces/ICheckOutcome.ts";

/**
 * Runs one readiness check and reports `pass`, or `fail` with the reason:
 * the `detail` of a failed result, or for a rejection that the check
 * failed. A failure is logged at `warn` with the check's name, a rejection
 * with its error (policy § 10.4 (3)); the error's message is shown nowhere.
 *
 * @param readinessCheck - The check to run, with its name.
 * @param logger - The logger a failure is written to.
 * @returns `pass`, or `fail` with the reason that may be shown to the caller.
 */
export async function runReadinessCheck(
  readinessCheck: IReadinessCheck,
  logger: ILogger,
): Promise<ICheckOutcome> {
  const checked = await attempt(() => readinessCheck.check());
  if (checked.isOk) {
    const result = checked.value;
    if (result === undefined || result.isOk) return { status: "pass" };
    logger.warn("readiness check failed", { check: readinessCheck.name });
    return { status: "fail", output: result.error.detail };
  }
  logger.warn("readiness check failed", { check: readinessCheck.name, error: checked.error });
  return { status: "fail", output: `The readiness check ${readinessCheck.name} failed.` };
}
