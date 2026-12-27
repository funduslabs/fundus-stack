import { writeSync } from "node:fs";
import { createLogger, type IResult } from "@fundusstack/platform-sdk/core";
import { serviceBuild } from "./serviceBuild.ts";

/**
 * The value of a result that the process cannot run without, such as the
 * configuration. On a failure it logs the error and ends the process with
 * exit code 1; the line is written synchronously, so it is not lost when
 * the process ends.
 *
 * @param result - What creating a client returned.
 * @returns The value of the result.
 */
export function valueOrExit<TValue>(
  result: IResult<TValue, { readonly code: string; readonly detail: string }>,
): TValue {
  if (result.isOk) return result.value;
  const logger = createLogger({
    service: serviceBuild(),
    sink: (entry) => writeSync(1, `${JSON.stringify(entry)}\n`),
  });
  logger.error("service not started", { code: result.error.code, detail: result.error.detail });
  return process.exit(1);
}
