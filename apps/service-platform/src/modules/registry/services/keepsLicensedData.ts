import type { DatabaseContext } from "../../../shared/database/index.ts";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { readTenantLicense } from "./readTenantLicense.ts";

/**
 * Whether a tenant holds a license of a product whose data the product
 * may still keep: one that gives access now, or one that expired or was
 * suspended and has not reached `license.data_purge_due`. Such a product
 * still has to hear of, for example, `user.deleted` to pseudonymise the
 * user. A tenant that never held the license gets `false`.
 */
export async function keepsLicensedData(
  context: DatabaseContext,
  input: TenantProductInput,
): Promise<boolean> {
  const license = await readTenantLicense(context, input);
  if (license === undefined) return false;
  return licenseGivesAccess(licenseStatusOf(license, new Date())) || license.dataPurgeDueAt === null;
}
