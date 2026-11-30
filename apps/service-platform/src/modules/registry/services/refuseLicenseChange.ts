import type { LicenseTransition } from "../interfaces/LicenseTransition.ts";

/**
 * A refused license change with the attribute it concerns, if any.
 */
export function refuseLicenseChange(
  status: 403 | 409 | 422,
  code: string,
  detail: string,
  attribute?: string,
): Extract<LicenseTransition, { kind: "refused" }> {
  return {
    kind: "refused",
    status,
    code,
    detail,
    ...(attribute === undefined ? {} : { pointer: `/data/attributes/${attribute}` }),
  };
}
