import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { License } from "../interfaces/License.ts";
import type { LicenseIdInput } from "../interfaces/LicenseIdInput.ts";
import { findLicenseById } from "../repositories/findLicenseById.ts";
import { licenseReaderOf } from "./licenseReaderOf.ts";

/**
 * Reads one license of the organization: members read every license, a
 * product principal those of its own product; a missing or hidden
 * license is `404`.
 */
export async function readLicense(context: RequestContext, input: LicenseIdInput): Promise<License> {
  const tenantId = requestTenantOf(context).id;
  const license = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findLicenseById(transaction, input),
  });
  const reader = license === undefined ? { kind: "none" as const } : await licenseReaderOf(context);
  const visible =
    license !== undefined &&
    (reader.kind === "all" || (reader.kind === "product" && reader.product === license.product));
  if (!visible) throw notFoundError("The license");
  return license;
}
