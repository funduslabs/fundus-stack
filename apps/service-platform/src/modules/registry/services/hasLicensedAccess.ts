import type { DatabaseContext } from "../../../shared/database/index.ts";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { readTenantLicense } from "./readTenantLicense.ts";

/**
 * Whether a tenant's license of a product gives access now (`trial`,
 * `active`, or `cancelled` before its end).
 */
export async function hasLicensedAccess(
  context: DatabaseContext,
  input: TenantProductInput,
): Promise<boolean> {
  const license = await readTenantLicense(context, input);
  return license !== undefined && licenseGivesAccess(licenseStatusOf(license, new Date()));
}
