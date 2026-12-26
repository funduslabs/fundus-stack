import type { FundusError } from "@fundusstack/platform-sdk/core";
import { isRecord } from "./isRecord.ts";

/**
 * Whether a `422` is about the entered code (a wrong code), not about the request.
 *
 * @param error The platform's error.
 * @returns Whether one of its errors points to the code or the recovery code.
 */
export function pointsToCode(error: FundusError): boolean {
  const errors: unknown = error.details?.["errors"];
  if (!Array.isArray(errors)) return false;
  return errors.some((entry: unknown) => {
    const source = isRecord(entry) ? entry["source"] : undefined;
    const pointer = isRecord(source) ? source["pointer"] : undefined;
    return typeof pointer === "string" && /\/(code|recoveryCode)$/u.test(pointer);
  });
}
