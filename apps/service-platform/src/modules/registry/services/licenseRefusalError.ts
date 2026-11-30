import { FundusError } from "@fundusstack/core";
import type { LicenseUpdate } from "../interfaces/LicenseUpdate.ts";
import { notFoundError } from "../../../shared/authorization/index.ts";

/**
 * The error of a license update that did not happen.
 */
export function licenseRefusalError(update: Exclude<LicenseUpdate, { kind: "done" }>): FundusError {
  if (update.kind === "not_found") return notFoundError("The license");
  return new FundusError(update.code, update.detail, {
    status: update.status,
    ...(update.pointer === undefined ? {} : { details: { source: { pointer: update.pointer } } }),
  });
}
