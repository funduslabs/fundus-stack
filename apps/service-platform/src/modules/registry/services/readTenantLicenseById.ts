import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { License } from "../interfaces/License.ts";
import type { TenantLicenseInput } from "../interfaces/TenantLicenseInput.ts";
import { findLicenseById } from "../repositories/findLicenseById.ts";

/**
 * Reads one license of a tenant for operators; a license of another
 * tenant, or of none, is `404`.
 */
export async function readTenantLicenseById(
  context: RequestContext,
  input: TenantLicenseInput,
): Promise<License> {
  const license = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findLicenseById(transaction, input),
  });
  if (license === undefined) throw notFoundError("The license");
  return license;
}
