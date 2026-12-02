import type { DatabaseContext } from "../../../shared/database/index.ts";
import type { TenantProductAtInput } from "../interfaces/TenantProductAtInput.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { readTenantLicense } from "./readTenantLicense.ts";

/**
 * Whether, at a moment, a tenant held a license of a product whose data
 * the product may still keep: one that gave access then, or one that had
 * expired or was suspended and whose `license.data_purge_due` came only
 * later (or not yet). Such a product still has to hear of, for example,
 * `user.deleted` to pseudonymise the user, also when the event is worked
 * off after the purge became due. A tenant that never held the license,
 * or acquired it only after the moment, gets `false`. Only the current
 * expiry is kept, so an event from between a purge and a later renewal,
 * worked off after the renewal, still counts as licensed.
 */
export async function keepsLicensedData(
  context: DatabaseContext,
  input: TenantProductAtInput,
): Promise<boolean> {
  const license = await readTenantLicense(context, { tenantId: input.tenantId, product: input.product });
  if (license === undefined || license.createdAt > input.at) return false;
  if (licenseGivesAccess(licenseStatusOf(license, input.at))) return true;
  return license.dataPurgeDueAt === null || license.dataPurgeDueAt > input.at;
}
